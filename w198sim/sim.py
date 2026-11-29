import json, math, random, collections, sys
d=json.load(open('cells_raw.json')); A=json.load(open('adj.json'))['adj']
T={t['k']:t for t in json.load(open('teams198.json'))}
C=d['cells']; N=len(C)
adj=[[] for _ in range(N)]
for k,v in A.items(): adj[int(k)]=v
team0=[c['t'] for c in C]; cent=[c['c'] for c in C]
capc={k:v['cell'] for k,v in d['capCell'].items()}
capOf={v:k for k,v in capc.items()}
start=collections.Counter(team0)
def run(seed, log=False, maxday=4000):
    R=random.Random(seed)
    own=team0[:]; cells={k:set() for k in T}
    for i,t in enumerate(own): cells[t].add(i)
    alive=set(T); day=0; ev=[]; elim=[]
    def border(o):
        s=collections.Counter()
        for i in cells[o]:
            for j in adj[i]:
                if own[j]!=o: s[own[j]]+=1
        return s
    peak={k:len(v) for k,v in cells.items()}
    def strength(o):
        n=max(1,len(cells[o]))
        if n>peak[o]: peak[o]=n
        return 1500+(T[o]['elo']-1500)*0.6+120*math.log10(n)-260*(1-n/peak[o])
    def take(w,l,k):
        # loser cells adjacent to winner, closest to loser capital first
        cap=capc[l]; cx,cy=cent[cap]
        moved=[]
        for _ in range(k):
            prot=len(cells[l])>max(3,0.3*peak[l])
            front=[i for i in cells[l] if (not prot or i!=cap) and any(own[j]==w for j in adj[i])]
            if not front:
                cand=[i for i in cells[l] if not prot or i!=cap]
                if not cand: break
                ws=list(cells[w]); ws=ws if len(ws)<300 else R.sample(ws,300)
                i=min(cand,key=lambda i:min((cent[i][0]-cent[j][0])**2+(cent[i][1]-cent[j][1])**2 for j in ws))
                front=[i]
            front.sort(key=lambda i:(cent[i][0]-cx)**2+(cent[i][1]-cy)**2)
            i=front[0] if R.random()<0.7 else R.choice(front[:4])
            own[i]=w; cells[l].discard(i); cells[w].add(i); moved.append(i)
            if i==cap: break
        return moved
    while len(alive)>1 and day<maxday:
        day+=1
        order=list(alive); R.shuffle(order)
        p=0.10 if len(alive)>100 else 0.16 if len(alive)>30 else 0.35 if len(alive)>8 else 0.7
        for a in order:
            if a not in alive or R.random()>p: continue
            bs=border(a)
            if not bs:
                others=[o for o in alive if o!=a]
                if not others: continue
                ca=cent[capc[a]]
                b0=min(others,key=lambda o:(cent[capc[o]][0]-ca[0])**2+(cent[capc[o]][1]-ca[1])**2)
                bs={b0:1}
            opts=list(bs.items()); sa=strength(a)
            wts=[n**0.5*math.exp((sa-strength(b))/350) for b,n in opts]
            b=R.choices([o for o,_ in opts],weights=wts)[0]
            sb=strength(b)
            E=1/(1+10**(-(sa-sb)/650))
            la=1.3*math.exp(1.6*(E-0.5)); lb=1.3*math.exp(1.6*(0.5-E))
            def pois(l):
                L=math.exp(-l);k=0;p_=1
                while True:
                    p_*=R.random()
                    if p_<L: return k
                    k+=1
            ga,gb=pois(la),pois(lb)
            if ga==gb:
                ev.append((day,a,b,ga,gb,None,[])); continue
            w,l=(a,b) if ga>gb else (b,a)
            gd=abs(ga-gb)
            k=(1+(gd>=2)+(gd>=4))*(1+len(cells[l])//30)
            mv=take(w,l,k)
            capt=[capOf[i] for i in mv if i in capOf]
            ev.append((day,a,b,ga,gb,w,mv))
            if capc[l] in mv:
                rest=sorted(cells[l])
                for i in rest: own[i]=w; cells[w].add(i)
                cells[l]=set(); alive.discard(l)
                elim.append((day,l,w,len(alive)+1,len(ev)-1,rest))
    winner=next(iter(alive)) if len(alive)==1 else None
    return winner, day, ev, elim
if __name__=='__main__':
    if sys.argv[1]=='stats':
        n=int(sys.argv[2]); W=collections.Counter(); days=[]
        for s in range(n):
            w,dd,ev,el=run(s); W[w]+=1; days.append(dd)
        print(W.most_common(25)); print('days avg',sum(days)/len(days),min(days),max(days))
        json.dump({'n':n,'wins':W.most_common()},open('stats.json','w'))
