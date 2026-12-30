from pathlib import Path
import json,re
root=Path(__file__).resolve().parents[2]
books=root/'books'
titles={'001':'2012년, 택군례','002':'2027년, 신년하례식','003':'어느 날의 기록'}
volumes=[]
for folder in ('001','002','003'):
    directory=books/folder
    files=[p for p in directory.iterdir() if p.is_file() and p.suffix.lower() in ('.png','.jpg','.jpeg','.webp')] if directory.exists() else []
    def natural_key(path):
        return [int(part) if part.isdigit() else part.lower() for part in re.split(r'(\d+)',path.name)]
    files.sort(key=natural_key)
    volumes.append({'id':folder,'title':titles[folder],'pages':[p.relative_to(root).as_posix() for p in files]})
(root/'books.json').write_text(json.dumps({'volumes':volumes},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Generated:',[(v['id'],len(v['pages'])) for v in volumes])
