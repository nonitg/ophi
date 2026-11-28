import { beforeEach, describe, expect, it, vi } from "vitest";

const create = vi.fn();
const get = vi.fn();
const update = vi.fn();
const send = vi.fn();

vi.mock("resend", () => ({
  Resend: class {
    contacts = { create, get, update };
    emails = { send };
  },
}));

// Run post-response work inline so the test can see the send.
vi.mock("next/server", () => ({ after: (task: () => Promise<void>) => void task() }));

// A fresh address per call keeps the per-connection rate limit out of unrelated tests.
let ip = 0;
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": `203.0.113.${++ip}` }),
}));

import { subscribe } from "./actions";

function form(fields: Record<string, string>) {
  const f = new FormData();
  f.set("marketing", "yes");
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

describe("subscribe", () => {
  beforeEach(() => {
    create.mockReset();
    update.mockReset().mockResolvedValue({ data: { id: "c_5" }, error: null });
    get.mockReset().mockResolvedValue({ data: null, error: { name: "not_found", message: "Contact not found" } });
    send.mockReset().mockResolvedValue({ data: { id: "e_1" }, error: null });
    process.env.RESEND_API_KEY = "re_test_key";
  });

  it("stores a valid signup as a Resend contact with the PMS answer", async () => {
    create.mockResolvedValue({ data: { id: "c_1" }, error: null });
    const state = await subscribe({ status: "idle" }, form({ email: "Desk@Clinic.ca", pms: "ClearDent" }));
    expect(state).toEqual({ status: "ok" });
    expect(create).toHaveBeenCalledWith({
      email: "desk@clinic.ca",
      unsubscribed: false,
      properties: { pms: "ClearDent" },
    });
  });

  it("keeps the signup when Resend rejects the PMS property", async () => {
    create
      .mockResolvedValueOnce({ data: null, error: { message: "Property pms not found" } })
      .mockResolvedValueOnce({ data: { id: "c_2" }, error: null });
    const state = await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca", pms: "Tracker" }));
    expect(state).toEqual({ status: "ok" });
    expect(create).toHaveBeenLastCalledWith({ email: "desk@clinic.ca", unsubscribed: false });
  });

  it("sends the welcome note to a new signup, keyed so a double submit sends once", async () => {
    create.mockResolvedValue({ data: { id: "c_3" }, error: null });
    await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }));
    expect(send).toHaveBeenCalledTimes(2);
    const [email, options] = send.mock.calls[1];
    expect(email).toMatchObject({ to: "desk@clinic.ca", replyTo: "hello@ophi.app" });
    expect(options.idempotencyKey).toMatch(/^welcome\/[0-9a-f]{64}$/);
  });

  it("does not send the welcome note again to an address already on the list", async () => {
    get.mockResolvedValue({ data: { id: "c_4", email: "desk@clinic.ca" }, error: null });
    create.mockResolvedValue({ data: null, error: { message: "Contact already exists" } });
    const state = await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }));
    expect(state).toEqual({ status: "ok" });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("sends nothing when the lookup fails for any reason but not found", async () => {
    get.mockResolvedValue({ data: null, error: { name: "rate_limit_exceeded", message: "Too many requests" } });
    create.mockResolvedValue({ data: { id: "c_6" }, error: null });
    const state = await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }));
    expect(state).toEqual({ status: "ok" });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("does not reactivate an unsubscribed address", async () => {
    get.mockResolvedValue({ data: { id: "c_5", email: "desk@clinic.ca", unsubscribed: true }, error: null });
    const state = await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }));
    expect(state).toEqual({ status: "ok" });
    expect(update).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("accepts an access request without subscribing or sending marketing", async () => {
    const f = form({ email: "desk@clinic.ca" });
    f.delete("marketing");
    expect(await subscribe({ status: "idle" }, f)).toEqual({ status: "ok" });
    expect(create).not.toHaveBeenCalled();
    expect(get).not.toHaveBeenCalled();
    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0][0].text).toContain("Marketing opt-in: no");
  });

  it("records versioned consent before creating a marketing contact", async () => {
    create.mockResolvedValue({ data: { id: "c_1" }, error: null });
    await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }));
    expect(send.mock.calls[0][0].text).toContain("website-marketing-v1");
    expect(send.mock.invocationCallOrder[0]).toBeLessThan(create.mock.invocationCallOrder[0]);
  });

  it("does not subscribe if the consent record fails", async () => {
    send.mockResolvedValue({ error: { message: "failed" } });
    expect((await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }))).status).toBe("error");
    expect(create).not.toHaveBeenCalled();
  });

  it("does not log provider error details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockResolvedValue({ error: { message: "failed for desk@clinic.ca" } });
    await subscribe({ status: "idle" }, form({ email: "desk@clinic.ca" }));
    expect(log).toHaveBeenCalledWith("[subscribe] resend error");
    expect(JSON.stringify(log.mock.calls)).not.toContain("desk@clinic.ca");
    log.mockRestore();
  });

  it("gives a bot the success screen without calling Resend", async () => {
    const state = await subscribe({ status: "idle" }, form({ email: "bot@x.ca", hp_ref: "filled" }));
    expect(state).toEqual({ status: "ok" });
    expect(create).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });
});
