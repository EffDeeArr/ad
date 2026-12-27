# Builds the Mac version on Linux with zig (pip install ziglang): both kinds of chip, put together into one app.  macbuild.py <version> <outdir>
import json,os,re,subprocess,sys,struct,shutil,concurrent.futures as cf
Q='/home/claude/q3/';T='/tmp/macb/';V=sys.argv[1];OUT=sys.argv[2];S=Q+'ioq3/code/';ZIG=[sys.executable,'-m','ziglang','cc']
C=json.load(open('/tmp/b-cc/compile_commands.json'))
SDLH=[d for d in os.listdir(S+'thirdparty') if d.startswith('SDL2')][0]
units={}
for c in C:
    t=re.search(r'CMakeFiles/([^/]*)\.dir',c['command'])[1]
    if t=='arberia-server':continue
    a=c['command'].split();fl=[x.replace('\\"','"') for x in a if x[:2] in('-D','-I')];inc=[]
    if t=='floorgen':inc=['-include',S+'gen/musl/gm_names.h','-ffp-contract=off','-fwrapv','-funsigned-char']
    f=c['file'].replace('/tmp/b-cc/shaders.dir',Q+'b-linux/shaders.dir')
    units.setdefault(t,[]).append((f,fl+inc))
units['arberia'].append((Q+'mac/sys_osx.c',units['arberia'][0][1]))
MOD={'qagame':['g_main.c','g_syscalls.c'],'cgame':['cg_main.c','cg_syscalls.c'],'ui':['ui_main.c','ui_syscalls.c']}
CF=['-O2','-w','-std=gnu99','-fno-strict-aliasing','-DNDEBUG','-I'+S+'thirdparty/'+SDLH+'/include','-fno-sanitize=undefined','-Wno-incompatible-function-pointer-types','-Wno-int-conversion','-Wno-incompatible-pointer-types']
def run(a):
    r=subprocess.run(a,capture_output=True,text=True)
    if r.returncode:print(' '.join(a)[-300:]);print(r.stderr[:1500]);
    return r.returncode
bad=0
for arch,zt in(('arm64','aarch64-macos.11.0'),('x86_64','x86_64-macos.11.0')):
    D=T+arch+'/';os.makedirs(D,exist_ok=True);jobs=[];objs={}
    for t,L in units.items():
        for f,fl in L:
            if f.endswith('.asm') or f.endswith('.S'):continue
            o=D+t+'_'+re.sub(r'[^A-Za-z0-9]','_',os.path.relpath(f,Q))+'.o';objs.setdefault(t,[]).append(o)
            if arch=='arm64':fl=[x for x in fl if not re.match(r'-DOPUS_(X86|HAVE_RTCD)',x)]
            if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f):jobs.append(ZIG+['-target',zt]+CF+fl+(['-fPIC'])+['-c',f,'-o',o])
    print(arch,len(jobs),'files');
    with cf.ThreadPoolExecutor(2) as e:bad+=sum(1 for r in e.map(run,jobs) if r)
    if bad:sys.exit('%d failed'%bad)
    L=['-target',zt,'-L'+S+'thirdparty/libs/macos','-lSDL2-2.0.0','-Wl,-rpath,@executable_path']
    ar=objs['floorgen'];bad+=run(ZIG+L+objs['arberia']+ar+['-o',D+'arberia','-Wl,-undefined,dynamic_lookup' if 0 else '-lm'])
    for r in('renderer_opengl1','renderer_opengl2'):bad+=run(ZIG+['-shared']+L+objs[r]+['-Wl,-install_name,@executable_path/%s.dylib'%r,'-o',D+r+'.dylib'])
    for m,fs in MOD.items():bad+=run(ZIG+['-target',zt,'-shared']+CF+['-fvisibility=hidden']+[Q+'src/'+x for x in fs+['bg.c','vx.c','ow.c']]+[S+'qcommon/q_shared.c',S+'qcommon/q_math.c','-o',D+m+arch+'.dylib'])
    if bad:sys.exit('%d failed'%bad)
def fat(name,out):
    p=[open(T+a+'/'+name,'rb').read() for a in('x86_64','arm64')];ct=[(0x01000007,3,12),(0x0100000c,0,14)];h=struct.pack('>II',0xcafebabe,2);off=16384;b=b''
    pos=[]
    for q in p:off=(off+16383)&~16383;pos.append(off);off+=len(q)
    for (c,s,al),q,o in zip(ct,p,pos):h+=struct.pack('>IIIII',c,s,o,len(q),14)
    b=h
    for q,o in zip(p,pos):b+=b'\0'*(o-len(b))+q
    open(out,'wb').write(b);os.chmod(out,0o755)
A=OUT+'/Arberia Deathmatch.app/Contents/';os.makedirs(A+'MacOS',exist_ok=True);os.makedirs(A+'Resources/arberia',exist_ok=True)
for n in('arberia','renderer_opengl1.dylib','renderer_opengl2.dylib'):fat(n,A+'MacOS/'+n)
for a in('arm64','x86_64'):
    for m in MOD:shutil.copy(T+a+'/'+m+a+'.dylib',A+'Resources/arberia/')
shutil.copy(S+'thirdparty/libs/macos/libSDL2-2.0.0.dylib',A+'MacOS/')
for a,g in(('arm64','arm64'),('x86_64','amd64')):
    subprocess.check_call(['go','build','-trimpath','-ldflags','-s -w','-o',T+a+'/arberia-helper','.'],cwd=Q+'helper',env=dict(os.environ,GOOS='darwin',GOARCH=g,CGO_ENABLED='0'))
fat('arberia-helper',A+'MacOS/arberia-helper');shutil.copy('/mnt/attach/outputs/ArberiaDeathmatch-Desktop/build/icon.icns',A+'Resources/icon.icns');open(A+'Resources/version.txt','w').write(V+'\n')
open(A+'Info.plist','w').write('''<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Arberia Deathmatch</string><key>CFBundleDisplayName</key><string>Arberia Deathmatch</string>
<key>CFBundleIdentifier</key><string>com.effdeearr.arberia</string><key>CFBundleVersion</key><string>%s</string><key>CFBundleShortVersionString</key><string>%s</string>
<key>CFBundlePackageType</key><string>APPL</string><key>CFBundleExecutable</key><string>arberia</string><key>CFBundleIconFile</key><string>icon.icns</string>
<key>LSMinimumSystemVersion</key><string>11.0</string><key>NSHighResolutionCapable</key><true/><key>LSApplicationCategoryType</key><string>public.app-category.action-games</string>
<key>CFBundleURLTypes</key><array><dict><key>CFBundleURLName</key><string>Arberia Deathmatch invite</string><key>CFBundleURLSchemes</key><array><string>arberia</string></array></dict></array>
</dict></plist>
'''%(V,V))
print('done',A)
