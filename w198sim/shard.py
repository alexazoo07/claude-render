import sys, json, sim
a,b=int(sys.argv[1]),int(sys.argv[2]); out=[]
for s in range(a,b):
    w,dd,ev,el=sim.run(s,maxday=3000)
    out.append({'seed':s,'w':w,'days':dd,'last':[e[1] for e in el[-6:]],'nev':len(ev)})
json.dump(out,open(f'out/s_{a}.json','w'))
