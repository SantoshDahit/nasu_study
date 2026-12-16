# content/*.json -> data/content.js
import json,glob,os
r=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ls=[json.load(open(f)) for f in sorted(glob.glob(r+'/content/*.json'))]
open(r+'/data/content.js','w').write('window.LESSONS='+json.dumps(ls,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(ls),'lessons',sum(len(c['q']) for l in ls for c in l['cards']),'questions')
