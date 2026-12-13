"""Build a self-contained offline copy using only public data."""
import json,base64,mimetypes
from pathlib import Path
root=Path(__file__).resolve().parent
def read(name): return (root/name).read_text(encoding="utf-8")
data={}
for key in ("subjects","archive","signs","messages"):
    rows=json.loads(read("content/"+key+".json"))
    assert len(set(r["id"] for r in rows))==len(rows)
    data[key]=rows
for row in data["subjects"]+data["signs"]:
    for slot in ("portrait","magic","wide") if "key" in row else ("card",):
        for ext in (".webp",".png",".jpg",".jpeg"):
            path=root/"media"/(row.get("key",row["id"])+"-"+slot+ext)
            if path.exists():
                row[slot]="data:"+mimetypes.guess_type(path)[0]+";base64,"+base64.b64encode(path.read_bytes()).decode()
                break
data["effects"]={name:base64.b64encode((root/"dist"/"audio"/(name+".mp3")).read_bytes()).decode()
                 for name in ("click","flip","tab","enter","transform","revert")}
html=read("template.html").replace("/*CSS*/",read("style.css")).replace("/*JS*/",read("app.js")).replace("/*DATA*/",json.dumps(data,ensure_ascii=False).replace("<","\\u003c"))
(root/"dist").mkdir(exist_ok=True)
(root/"dist"/"index.html").write_text(html,encoding="utf-8")
