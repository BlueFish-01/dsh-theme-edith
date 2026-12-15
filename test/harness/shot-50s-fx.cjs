const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const path = require('path')
const OUT = path.join(__dirname, 'out')
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function shot(win, name) {
  const img = await win.webContents.capturePage()
  fs.writeFileSync(path.join(OUT, name), img.toPNG())
  console.log('shot', name)
}
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1420, height: 880, show: false, frame: false, webPreferences: { backgroundThrottling: false } })
  win.showInactive()
  const errors = []
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 3) errors.push(msg) })
  await win.loadURL('http://127.0.0.1:8791/hero')
  await win.webContents.executeJavaScript(`localStorage.setItem('dsh-edith-settings', JSON.stringify({channel:'50s',brightness:1.45,cloudSize:1.35,speed:1,cellSize:16,pointer:true,pointerDensity:1,boot:false,descentMs:2200})); try{localStorage.removeItem('dsh-edith-pos')}catch(e){}`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(1000)
  await shot(win, '65-50s-glass.png')
  // glitch visual
  const glitchDiag = await win.webContents.executeJavaScript(`(function(){
    var tear=document.getElementById('edith-tear');
    if(!tear){ tear=document.createElement('div'); tear.id='edith-tear'; document.documentElement.appendChild(tear); }
    tear.style.top='42vh';
    document.documentElement.classList.add('ed-glitch');
    var cs=getComputedStyle(document.documentElement);
    return JSON.stringify({cls:document.documentElement.className, anim:cs.animationName, tearDisp:getComputedStyle(tear).display});
  })()`)
  console.log('GLITCH', glitchDiag)
  await sleep(40)
  await shot(win, '66-50s-glitch.png')
  await sleep(300)
  // thinking (模拟流式：主按钮变成停止生成)
  const thinkDiag = await win.webContents.executeJavaScript(`(function(){
    var b=document.createElement('button'); b.className='_primary_mock'; b.setAttribute('aria-label','停止生成'); b.id='fake-stop'; b.textContent='■';
    document.body.appendChild(b);
    return true;
  })()`)
  await sleep(800)
  const thinkState = await win.webContents.executeJavaScript(`(function(){
    var crt=document.getElementById('edith-crt');
    var cs=getComputedStyle(crt,'::before');
    return JSON.stringify({thinking:document.documentElement.classList.contains('ed-thinking'), dur:cs.animationDuration, bg:cs.backgroundImage.slice(0,90), afterContent:getComputedStyle(crt,'::after').content, afterBgLayers:getComputedStyle(crt,'::after').backgroundImage.split('url(').length});
  })()`)
  console.log('THINK_ON', thinkState)
  await shot(win, '67-50s-thinking.png')
  await win.webContents.executeJavaScript(`(function(){ var el=document.getElementById('fake-stop'); if(el) el.remove(); })()`)
  await sleep(800)
  console.log('THINK_OFF', await win.webContents.executeJavaScript(`JSON.stringify({thinking:document.documentElement.classList.contains('ed-thinking'), dur:getComputedStyle(document.getElementById('edith-crt'),'::before').animationDuration})`))
  // pointer static grains
  await win.webContents.executeJavaScript(`(async function(){
    var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
    for (var i=0;i<26;i++){ window.dispatchEvent(new PointerEvent('pointermove',{clientX:380+i*24,clientY:240+i*12,bubbles:true})); await sleep(28); }
    window.dispatchEvent(new PointerEvent('pointerdown',{clientX:760,clientY:520,button:0,bubbles:true}));
    return true;
  })()`)
  await sleep(110)
  await shot(win, '68-50s-pointer.png')
  console.log('PTR', await win.webContents.executeJavaScript(`(function(){
    var cv=document.getElementById('edith-pointer'); var ctx=cv.getContext('2d'); var d=ctx.getImageData(0,0,cv.width,cv.height).data; var n=0; for(var i=3;i<d.length;i+=4){ if(d[i]>0) n++; } return JSON.stringify({w:cv.width,h:cv.height,alphaPixels:n,ch:document.documentElement.dataset.edChannel});
  })()`))
  // 70s check ::after absent
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(600)
  console.log('CH70_CHECK', await win.webContents.executeJavaScript(`JSON.stringify({ch:document.documentElement.dataset.edChannel, afterContent:getComputedStyle(document.getElementById('edith-crt'),'::after').content, glitchCls:document.documentElement.className})`))
  // snow burst: set 00s then reload, cycle to 50s, capture quickly vs calm
  await win.webContents.executeJavaScript(`localStorage.setItem('dsh-edith-settings', JSON.stringify({channel:'00s',brightness:1.45,cloudSize:1.35,speed:1,cellSize:16,pointer:true,pointerDensity:1,boot:false,descentMs:2200}))`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(700)
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(60)
  await shot(win, '70-snow-burst.png')
  await sleep(700)
  await shot(win, '71-snow-calm.png')
  console.log('ERRORS', JSON.stringify(errors))
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
