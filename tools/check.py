import json,sys,collections
bad=0;n=0;pos=collections.Counter();lv=collections.Counter();seen={}
for f in sys.argv[1:]:
    try:d=json.load(open(f))
    except Exception as e:print(f,'JSON',e);bad+=1;continue
    def err(m):
        global bad;bad+=1;print(d.get('id'),m)
    for k in('id','unit','n','en','sum','cards'):
        if not d.get(k):err('missing '+k)
    for i,c in enumerate(d.get('cards',[])):
        for k in('t','en','pts'):
            if not c.get(k):err(f'card{i} missing {k}')
        for r in c.get('facts',[]):
            if len(r)!=2 or not all(isinstance(z,str) and z for z in r):err(f'card{i} bad fact {r}')
        for j,q in enumerate(c.get('q',[])):
            n+=1;w=f'card{i} q{j}'
            if len(q.get('o',[]))!=4 or len(set(q['o']))!=4:err(w+' options')
            if q.get('a') not in(0,1,2,3):err(w+' a')
            if q.get('lv') not in(1,2):err(w+' lv')
            if not q.get('x') or not q.get('q'):err(w+' text')
            if q.get('q') in seen:err(w+' duplicate of '+seen[q['q']])
            seen[q.get('q')]=d['id']+' '+w;pos[q.get('a')]+=1;lv[q.get('lv')]+=1
        m=c.get('model')
        if m and not all(m.get(k) for k in('q','marks','outline','ans')):err(f'card{i} model')
print('questions',n,'answer positions',dict(pos),'levels',dict(lv),'problems',bad)
