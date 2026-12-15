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
  const win = new BrowserWindow({ width: 1420, height: 880, show: false, frame: true, webPreferences: { backgroundThrottling: false } })
  win.showInactive()
  await win.loadURL('http://127.0.0.1:8791/hero')
  await win.webContents.executeJavaScript(`try{localStorage.removeItem('dsh-edith-pos');localStorage.removeItem('dsh-edith-settings')}catch(e){}`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(300)
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'a',bubbles:true}))`)
  await sleep(2500)
  const pt = await win.webContents.executeJavaScript(`(function(){
    var c=document.getElementById('edith-sprite'); var r=c.getBoundingClientRect();
    return {x:r.left+r.width/2, y:r.top+r.height/2};
  })()`)
  await win.webContents.executeJavaScript(`(function(){
    var stage=document.getElementById('edith-stage');
    stage.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:1,clientX:${pt.x},clientY:${pt.y}}));
    return true;
  })()`)
  await sleep(450)
  await shot(win, '40-hold-parachute.png')
  await win.webContents.executeJavaScript(`(function(){
    var stage=document.getElementById('edith-stage');
    stage.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:1,clientX:${pt.x - 160},clientY:${pt.y - 120}}));
    return true;
  })()`)
  await sleep(250)
  await shot(win, '41-dragging.png')
  await win.webContents.executeJavaScript(`(function(){
    var stage=document.getElementById('edith-stage');
    stage.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:0,clientX:${pt.x - 160},clientY:${pt.y - 120}}));
    return true;
  })()`)
  await sleep(120)
  await shot(win, '42-dust.png')
  await sleep(900)
  await shot(win, '43-after-drop.png')
  console.log('WIDGET_DIAG', await win.webContents.executeJavaScript(`(function(){ var c=document.getElementById('edith-sprite'); return JSON.stringify({w:c.width,h:c.height}); })()`))
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
