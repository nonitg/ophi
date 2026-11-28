"""Prints the rendered /privacy page as plain text, as a clinic reader would see it."""
import re, sys, urllib.request, html
raw = urllib.request.urlopen("http://localhost:3111/privacy").read().decode()
body = re.search(r"<main.*?</main>", raw, re.S).group(0)
body = re.sub(r"<script.*?</script>", "", body, flags=re.S)
body = re.sub(r"</(h1|h2|h3|p|li|article|section)>", "\n", body)
text = html.unescape(re.sub(r"<[^>]+>", "", body))
print(re.sub(r"\n\s*\n+", "\n\n", text).strip())
