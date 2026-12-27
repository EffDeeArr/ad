import sys,glob,re
G='/mnt/attach/outputs/ArberiaDeathmatch-Desktop/game/'
src={f:open(f,errors='replace').read() for f in [G+'index.html']+sorted(glob.glob(G+'*.js')) if 'gsfx_data' not in f and 'notes.js' not in f}
lim=int(sys.argv[1])
for n in sys.argv[2:]:
    for f,s in src.items():
        for m in re.finditer(r'(?:async )?function '+re.escape(n)+r'\(',s):
            i=s.find('{',m.end());d=0;j=i
            while j<len(s):
                if s[j]=='{':d+=1
                elif s[j]=='}':
                    d-=1
                    if d==0:break
                j+=1
            print('=====',f.split('/')[-1],n,j-m.start());print(s[m.start():min(j+1,m.start()+lim)])
