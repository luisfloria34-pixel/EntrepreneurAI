# content/*.txt -> src/content/*.json   (run: python3 scripts_build.py)
import json, os
ORDER = 'LOSTWDPHRC'
os.makedirs('src/content', exist_ok=True)
for lang in ['de', 'en', 'fr', 'es', 'pt']:
    blocks, cur = {}, None
    for line in open(f'content/{lang}.txt', encoding='utf-8'):
        line = line.strip()
        if not line: continue
        if line[0] == '@': cur = line[1]; blocks[cur] = []
        else: blocks[cur].append(line.split('|'))
    assert sorted(blocks) == sorted(ORDER + 'X'), (lang, sorted(blocks))
    blocks['X'].insert(0, [''] * 7)  # pro level, shared by all courses: no meta line
    for k, rows in blocks.items():
        assert len(rows[0]) == 7, (lang, k, 'meta', len(rows[0]))
        assert len(rows) == 7, (lang, k, 'lessons', len(rows) - 1)
        for r in rows[1:]:
            assert len(r) == 9 and all(r), (lang, k, r[0], len(r))
            assert len({r[5], r[6], r[7]}) == 3, (lang, k, r[0], 'duplicate options')
    json.dump(blocks, open(f'src/content/{lang}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(lang, 'ok')
