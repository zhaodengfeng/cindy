from pathlib import Path
import os,sys,plistlib,time,subprocess as sp,tempfile,json
here=Path(__file__).resolve().parent
root=here.parents[2]
electron=Path(sp.check_output(['node','-p','require("electron")'],cwd=root,text=True).strip()).parents[2]
if sys.platform!='darwin' or electron.name!='Electron.app':
    raise SystemExit('Run on macOS with Electron installed')
sandbox=tempfile.TemporaryDirectory(suffix='.noindex')
mock=Path(sandbox.name).resolve()/'test'
app=mock/'EntryCheck.app'
inner=app/'Contents/Helpers/CindyZ.app'
exe=inner/'Contents/MacOS/Electron'
outer=app/'Contents/MacOS/CindyZLauncher'
probe=mock/'probe'
receipt=mock/'events'
def setup():
    mock.mkdir(mode=0o700)
    outer.parent.mkdir(parents=True)
    inner.parent.mkdir(parents=True)
    sp.run(['/usr/bin/ditto',electron,inner],check=True)
    meta=app/'Contents/Info.plist'
    meta.write_bytes(plistlib.dumps(dict(CFBundleExecutable=outer.name,CFBundlePackageType='APPL',CFBundleVersion='1')))
    entry="import {installDockHandoff} from './install-handoff.mjs'; await installDockHandoff(process.argv[1],process.argv[2]);"
    sp.run(['node','--input-type=module','-e',entry,root,inner],cwd=here,check=True)
    for bundle,suffix in ((app,'launcher'),(inner,'engine')):
        meta=bundle/'Contents/Info.plist'
        p=plistlib.loads(meta.read_bytes())
        p.update(CFBundleName='CindyZ EntryCheck',CFBundleDisplayName='CindyZ EntryCheck',CFBundleIdentifier='local.cindyz.entrycheck.'+suffix,LSUIElement=True)
        meta.write_bytes(plistlib.dumps(p))
    source=(here/'Launcher.swift').read_text()
    start=source.index('let home =')
    end=source.index('let launcher = Process()')
    assert start < end
    test=source[:start]+'let dir = URL(fileURLWithPath:'+json.dumps(str(mock))+',isDirectory:true)\n'+source[end:]
    test=test.replace('dialog.runModal()', 'exit(90)').replace('alert.runModal()', 'print("handoff timeout")')
    (mock/'stub.swift').write_text(test)
    sp.run(['/usr/bin/xcrun','swiftc','-O',mock/'stub.swift','-o',outer],check=True)
    for bundle in [inner,app]:
        flags = ['--deep','--preserve-metadata=entitlements'] if bundle == inner else []
        sp.run(['/usr/bin/codesign','--force',*flags,'--sign','-','--timestamp=none',bundle],check=True,stderr=sp.PIPE)
        sp.run(['/usr/bin/codesign','--verify','--strict','--deep',bundle],check=True)
    (mock/'home').mkdir()
    (mock/'tmp').mkdir()
    probe.mkdir()
    (probe/'profile').mkdir()
    (probe/'package.json').write_text('{"name":"cindyz-runtime-probe","productName":"CindyZCheck","main":"main.js"}')
    (probe/'main.js').write_text("""const {app}=require('electron'),fs=require("node:fs"),path=require("node:path");
const status = {packaged:app.isPackaged,name:app.name,profile:app.getPath('userData')===path.join(__dirname,"profile"),default:!!process.defaultApp, data:process.argv.slice(2).filter(a=>!a.startsWith("--user-data-dir=")), early:!app.isReady()};
app.whenReady().then(()=>{fs.appendFileSync(path.join(__dirname,'probe.log'),JSON.stringify(status)+'\\n');app.quit();});""")
    (mock/'control.py').write_text("""from pathlib import Path
import subprocess as sp, sys,os,time
root=Path(__file__).resolve().parent
assert sys.argv[1:]==['open']
exe=root/'EntryCheck.app/Contents/Helpers/CindyZ.app/Contents/MacOS/Electron'
probe=root/'probe'
procs=sp.check_output(['/bin/ps','-axo','comm='],text=True)
if str(exe) in procs: raise RuntimeError('overlap')
with (root/'events').open('a') as f:f.write('open\\n')
env=dict(os.environ,HOME=str(root/'home'),CFFIXED_USER_HOME=str(root/'home'),CINDY_PERSONAL_GENERATION='test')
p=sp.run([exe,probe,'--region=cn','--no-protocol-registration','--cindyz-trial','--isolated=CindyZ','--passive','--user-data-dir='+str(probe/'profile')],cwd=probe,env=env,stdout=sp.PIPE,stderr=sp.STDOUT,timeout=12)
with (root/'test-output.log').open('ab') as f:f.write(p.stdout)
p.check_returncode()
with (root/'events').open('a') as f:f.write('done\\n')
""")
def events():
    return receipt.read_text().splitlines() if receipt.exists() else []
def verify():
    env=dict(HOME=str(mock/'home'),CFFIXED_USER_HOME=str(mock/'home'),TMPDIR=str(mock/'tmp')+'/',PATH='/usr/bin:/bin:/usr/sbin:/sbin',LANG='en_US.UTF-8')
    assert not receipt.exists()
    assert (inner/'Contents/Resources/default_app.asar').is_file()
    for i,(label,cmd) in enumerate([('direct',[exe]),('launch-services',[exe,'-psn_0_73012','-ApplePersistenceIgnoreState','YES']),('outer',[outer])],1):
        p=sp.run(cmd,env=env,cwd=mock,stdin=sp.DEVNULL,stdout=sp.PIPE,stderr=sp.STDOUT,timeout=15)
        if p.stdout: (mock/('output-'+label+'.log')).write_bytes(p.stdout)
        p.check_returncode()
        deadline=time.monotonic()+12
        while time.monotonic()<deadline and len(events())<i*2:time.sleep(.08)
        assert events()==['open','done']*i,events()
        results=[json.loads(l) for l in (probe/'probe.log').read_text().splitlines()]
        assert len(results)==i and results[-1]=={'packaged':False,'name':'CindyZCheck','profile':True,'default':True,'early':True,'data':['--region=cn','--no-protocol-registration','--cindyz-trial','--isolated=CindyZ','--passive']},results
        print(label,'one managed launch, no overlap, profile and mode verified',flush=True)
if __name__=='__main__':
    try:
        setup()
        verify()
    finally:
        sandbox.cleanup()
