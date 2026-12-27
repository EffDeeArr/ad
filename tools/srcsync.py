# srcsync.py : the source that goes with a release -> dist/source
import os,shutil,glob
Q='/home/claude/q3/';S=Q+'dist/source/'
for d in('ioq3','src','helper','steam','setup','mac','mover','publish','hm','tools'):shutil.rmtree(S+d,ignore_errors=True)
shutil.copytree(Q+'ioq3',S+'ioq3',ignore=shutil.ignore_patterns('.git'));shutil.copytree(Q+'src',S+'src')
ok=('.py','.c','.h','.go','go.mod','.js','.html','.in','.png','.ico','.jpg','.manifest','.bat','.sh','.md')
for d in('helper','steam','setup','mac','mover','publish','hm'):
    for r,_,F in os.walk(Q+d):
        if 'payload' in r or '__pycache__' in r:continue
        for f in F:
            if f.endswith(ok):
                t=S+os.path.relpath(r,Q);os.makedirs(t,exist_ok=True)
                if d!='hm' or f.endswith(('.py','.c')):shutil.copy(r+'/'+f,t)
os.makedirs(S+'tools/gen',exist_ok=True)
for f in glob.glob('/home/claude/gen/*.js')+glob.glob('/home/claude/gen/*.py'):shutil.copy(f,S+'tools/gen/')
for f in glob.glob(Q+'*.js')+glob.glob(Q+'*.py')+glob.glob(Q+'*.sh')+[Q+'lit.c',Q+'mingw.cmake',Q+'VERSION',Q+'pk2/default.cfg']:shutil.copy(f,S+'tools/')
shutil.copy(Q+'mk.sh',S)
