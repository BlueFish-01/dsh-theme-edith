const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const path = require('path')
const OUT = path.join(__dirname, 'out')
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function shot(win, name) {
  const img = await win.webContents.capturePage()
  fs.writeFileSync(path.join(OUT, name), img.toPNG())
  console.log('shot', name, img.getSize().width + 'x' + img.getSize().height)
}
app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1420, height: 880, show: false, frame: true,
    webPreferences: { backgroundThrottling: false },
  })
  win.showInactive()
  // ---------- HERO PAGE (boot sequence) ----------
  await win.loadURL('http://127.0.0.1:8791/hero')
  await win.webContents.executeJavaScript(`try{localStorage.removeItem('dsh-edith-pos');localStorage.removeItem('dsh-edith-settings')}catch(e){}`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(700)
  await shot(win, '30-boot-drop.png')
  await sleep(1850) // ~2.55s: landing + cloud burst
  await shot(win, '31-boot-cloud.png')
  await sleep(1750) // ~4.3s: cloud fading + waving + hint
  await shot(win, '32-boot-wave.png')
  await sleep(160)
  await shot(win, '32b-boot-wave2.png')
  await sleep(160)
  await shot(win, '32c-boot-wave3.png')
  const bootDiag = await win.webContents.executeJavaScript(`(function(){
    var b=document.getElementById('edith-boot');
    var t1=document.querySelector('#ed-boot-title .ed-bt1');
    var t2=document.querySelector('#ed-boot-title .ed-bt2');
    return { bootShown: !!b, ready: b&&b.classList.contains('ed-ready'),
      bt1: t1&&t1.textContent, bt2: t2&&t2.textContent,
      hint: (document.getElementById('ed-boot-hint')||{}).textContent,
      hasCn: !!document.querySelector('#edith-boot .ed-boot-cn') };
  })()`)
  console.log('BOOT_DIAG', JSON.stringify(bootDiag))
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'a',bubbles:true}))`)
  await sleep(900)
  const bootGone = await win.webContents.executeJavaScript(`!!document.getElementById('edith-boot')`)
  console.log('BOOT_AFTER_KEY bootStillThere=', bootGone)
  await shot(win, '33-hero-main.png')
  const heroDiag = await win.webContents.executeJavaScript(`(function(){
    var h=document.querySelector('[class*="_headline"]');
    var span=h&&h.querySelector('[class*="_titleGroup"] > span');
    var center=document.querySelector('[class*="_centerCol"]');
    var root=document.querySelector('._root_mock');
    return { owner: window.__DSH_THEME_OWNER__, hud:(document.getElementById('edith-hud')||{}).textContent,
      titleAfter: span?getComputedStyle(span,'::after').content:null,
      centerBg: center?getComputedStyle(center).backgroundImage.slice(0,70):null,
      rootBg: root?getComputedStyle(root).backgroundColor:null,
      pointerCanvas: !!document.getElementById('edith-pointer') };
  })()`)
  console.log('HERO_DIAG', JSON.stringify(heroDiag))

  // pointer particles smoke test (async moves so time-gap passes)
  await win.webContents.executeJavaScript(`(async function(){
    var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
    for (var i=0;i<22;i++) {
      document.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:360+i*22,clientY:300+Math.sin(i/3)*46,pointerType:'mouse',pointerId:9}));
      await sleep(34);
    }
    document.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:820,clientY:300,button:0,pointerType:'mouse',pointerId:9}));
    document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:820,clientY:300,button:0,pointerType:'mouse',pointerId:9}));
    await sleep(70);
    return true;
  })()`)
  const ptrDiag = await win.webContents.executeJavaScript(`(function(){
    var c=document.getElementById('edith-pointer'); var g=c.getContext('2d');
    var d=g.getImageData(0,0,c.width,c.height).data; var n=0;
    for (var i=3;i<d.length;i+=4) if (d[i]>0) n++;
    return { canvas: c.width+'x'+c.height, alphaPixels: n, display: c.style.display };
  })()`)
  console.log('POINTER_DIAG', JSON.stringify(ptrDiag))
  await shot(win, '34-pointer-particles.png')

  // open panel via EDITH click, then open tune page
  const clickRes = await win.webContents.executeJavaScript(`(function(){
    var c=document.getElementById('edith-sprite'); var r=c.getBoundingClientRect();
    var x=r.left+r.width/2, y=r.top+r.height/2; var stage=document.getElementById('edith-stage');
    function pe(t){ return new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:1,clientX:x,clientY:y}); }
    stage.dispatchEvent(pe('pointerdown')); stage.dispatchEvent(pe('pointerup'));
    return document.getElementById('edith-panel').classList.contains('open');
  })()`)
  console.log('CLICK', JSON.stringify({ panelOpen: clickRes }))
  await sleep(500)
  await shot(win, '35-hero-panel.png')
  const tuneRes = await win.webContents.executeJavaScript(`(function(){
    document.getElementById('ed-tune-open').click();
    var n=document.getElementById('edith-tune');
    var open1 = n && n.classList.contains('open');
    var bright=document.getElementById('tn-bright');
    bright.value=180; bright.dispatchEvent(new Event('input',{bubbles:true}));
    var saved=JSON.parse(localStorage.getItem('dsh-edith-settings')||'{}');
    return { open: open1, brightnessAfter: saved.brightness, label: document.getElementById('tn-bright-v').textContent,
      panelClosedWhileTune: !document.getElementById('edith-panel').classList.contains('open') };
  })()`)
  console.log('TUNE', JSON.stringify(tuneRes))
  await sleep(400)
  await shot(win, '36-tune-page.png')
  const tuneRes2 = await win.webContents.executeJavaScript(`(function(){
    var pn=document.getElementById('tn-ptr'); pn.checked=false; pn.dispatchEvent(new Event('change',{bubbles:true}));
    var saved=JSON.parse(localStorage.getItem('dsh-edith-settings')||'{}');
    var hidden=document.getElementById('edith-pointer').style.display;
    document.getElementById('tn-reset').click();
    var reset=JSON.parse(localStorage.getItem('dsh-edith-settings')||'{}');
    document.getElementById('tn-done').click();
    var closed=!document.getElementById('edith-tune').classList.contains('open');
    return { ptrOffSaved: saved.pointer, pointerDisplay: hidden, resetPointer: reset.pointer, resetBright: reset.brightness, tuneClosed: closed };
  })()`)
  console.log('TUNE2', JSON.stringify(tuneRes2))
  await sleep(300)
  await shot(win, '37-after-tune.png')

  // auto-close panel after 15s
  await win.webContents.executeJavaScript(`(function(){
    var c=document.getElementById('edith-sprite'); var r=c.getBoundingClientRect();
    var x=r.left+r.width/2, y=r.top+r.height/2; var stage=document.getElementById('edith-stage');
    function pe(t){ return new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:3,pointerType:'mouse',button:0,buttons:1,clientX:x,clientY:y}); }
    stage.dispatchEvent(pe('pointerdown')); stage.dispatchEvent(pe('pointerup'));
    return document.getElementById('edith-panel').classList.contains('open');
  })()`)
  await sleep(13500)
  const at13 = await win.webContents.executeJavaScript(`document.getElementById('edith-panel').classList.contains('open')`)
  await sleep(2200)
  const at16 = await win.webContents.executeJavaScript(`document.getElementById('edith-panel').classList.contains('open')`)
  console.log('AUTOCLOSE', JSON.stringify({ at13_5s: at13, at15_7s: at16 }))
  console.log('ERRORS', JSON.stringify(await win.webContents.executeJavaScript('window.__HARNESS_ERRORS__ || []')))
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
