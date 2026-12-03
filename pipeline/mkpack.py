# usage: python3 -I mkpack.py <page.html> <out.mjs> <pack_name> <title> <nums,...>
import re, sys
src, out, name, title, nums = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], [int(x) for x in sys.argv[5].split(',')]
s = open(src).read(); L = s.split('\n')
start = next(i for i, l in enumerate(L) if re.match(r'\s*// 1\. ', l))
end = next(i for i, l in enumerate(L) if re.match(r'\s*// 5\. ', l) and 'AUDIO' in l) - 1
body = '\n'.join(L[start:end])
has_init = 'function initSprites' in body
entries = []
for n in nums:
    m = re.search(r"\{\s*num: %d,(.*?)\n\s*\}" % n, s, re.S); blk = m.group(1)
    g = lambda k: re.search(r"%s: *'((?:[^'\\]|\\.)*)'" % k, blk).group(1)
    sid, t, en = g('id'), g('title'), g('en'); dur = re.search(r"dur: *([0-9.]+)", blk).group(1)
    entries.append(f"    {{ id: {sid!r}, name_vi: {t!r}, dur: {dur},\n      doc: {en!r},\n      params: {{}}, render: (ctx, t) => {{ ready(); RENDERERS[{n}](ctx, t); }} }}")
hdr = f"// engine/scenes/packs/{out.split('/')[-1]}\n// Empire Studio — from Gemini's \"{title}\" page: real redraws of hidden template scenes ({', '.join('#'+str(n) for n in nums)}).\n// Drawing code below is the page's code, unchanged. Built-in texts can be replaced with params.texts.\n"
ftr = "\n\nlet baked = false;\nconst ready = () => { if (!baked) { " + ("initSprites(); " if has_init else "") + "baked = true; } };   // sprite sheets made on first use, never at import\n\nexport default {\n  name: " + repr(name) + ",\n  scenes: [\n" + ',\n'.join(entries) + "\n  ],\n};\n"
open(out, 'w').write(hdr + body + ftr)
print('ok', len(body), has_init)
