#!/usr/bin/env python3
import io, subprocess, sys

repo = r"D:/projects-backups/PAINT-NEW/workspace-01a251b7-0fc9-71bb-adcf-386a73cf62fd"
app = repo + r"/src/App.tsx"

# 1. Restore the exact committed HEAD version of src/App.tsx.
subprocess.run(["git", "checkout", "HEAD", "--", "src/App.tsx"], cwd=repo, check=True)

with io.open(app, "rb") as f:
    raw = f.read()

text = raw.decode("utf-8")

# 2. Apply the three minimal compile fixes.
# Fix A: replace the workspace <main> wrapper with a <div>.
text = text.replace(
    '<main className="workspace" onDragOver={e=>e.preventDefault()} onDrop={loadDrop}>',
    '<div className="workspace" onDragOver={e=>e.preventDefault()} onDrop={loadDrop}>',
    1,
)
text = text.replace("    </main>\n", "    </div>\n", 1)

# Fix B: wrap the two hidden file inputs in a <div>.
old_inputs = (
    '    <input ref={fileRef} type="file" accept="image/*,application/pdf,.pdf" hidden onChange={e=>{const f=e.target.files?.[0];if(f)openFile(f);e.currentTarget.value=\'\'}} />\n'
    '    <input ref={pasteFileRef} type="file" accept="image/*,.tif,.tiff" hidden onChange={e=>{const f=e.target.files?.[0];if(f)void pasteFromFile(f);e.currentTarget.value=\'\'}} />\n'
)
new_inputs = (
    '    <div className="hidden-file-inputs">\n'
    '      <input ref={fileRef} type="file" accept="image/*,application/pdf,.pdf" hidden onChange={e=>{const f=e.target.files?.[0];if(f)openFile(f);e.currentTarget.value=\'\'}} />\n'
    '      <input ref={pasteFileRef} type="file" accept="image/*,.tif,.tiff" hidden onChange={e=>{const f=e.target.files?.[0];if(f)void pasteFromFile(f);e.currentTarget.value=\'\'}} />\n'
    '    </div>\n'
)
if old_inputs in text:
    text = text.replace(old_inputs, new_inputs, 1)
else:
    sys.exit("Expected hidden file inputs block not found; aborting.")

# Fix C: remove the trailing semicolon from the final </div>;
text = text.replace("  </div>;\n}\n", "  </div>\n}\n", 1)

out = text.encode("utf-8")
with io.open(app, "wb") as f:
    f.write(out)

print("restored HEAD and applied 3 fixes; bytes:", len(out))
