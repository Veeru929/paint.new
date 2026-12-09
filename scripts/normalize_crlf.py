#!/usr/bin/env python3
import io

path = r"D:/projects-backups/PAINT-NEW/workspace-01a251b7-0fc9-71bb-adcf-386a73cf62fd/src/App.tsx"
with io.open(path, "rb") as f:
    raw = f.read()

text = raw.replace(b"\r\n", b"\n").replace(b"\r", b"\n")

lines = text.split(b"\n")
kept = []
prev_blank = False
for line in lines:
    is_blank = (len(line.strip()) == 0)
    if is_blank and prev_blank:
        continue
    prev_blank = is_blank
    kept.append(line)

out = b"\n".join(kept)
if out.endswith(b"\n\n"):
    out = out.rstrip(b"\n") + b"\n"
elif not out.endswith(b"\n"):
    out = out + b"\n"

with io.open(path, "wb") as f:
    f.write(out)

print("normalized; len:", len(out), "lines:", out.count(b"\n"))
