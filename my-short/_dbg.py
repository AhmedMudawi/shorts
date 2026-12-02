import json, io
p = json.load(open('work/phrases.json', encoding='utf-8'))
lines = [f"duration={p['duration']:.2f}s frames={p['frames30']} source={p['source']}"]
for x in p['phrases']:
    lines.append(f"{x['s']:6.2f}-{x['e']:6.2f}  f{int(x['s']*30):4d}-{int(x['e']*30):4d}  {x['text']}")
io.open('work/phrases.txt', 'w', encoding='utf-8').write("\n".join(lines))
