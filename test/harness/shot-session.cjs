const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const path = require('path')
const OUT = path.join(__dirname, 'out')
fs.mkdirSync(OUT, { recursive: true })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1420, height: 880, show: false, frame: true, webPreferences: { backgroundThrottling: false } })
  win.showInactive()
  await win.loadURL('http://127.0.0.1:8791/session')
  await sleep(250)
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'a',bubbles:true}))`)
  await sleep(2600)
  fs.writeFileSync(path.join(OUT, '20-session.png'), (await win.webContents.capturePage()).toPNG())
  console.log('shot 20-session')
  await win.webContents.executeJavaScript(`(function(){
    var c=document.getElementById('edith-sprite'); var r=c.getBoundingClientRect();
    var x=r.left+r.width/2, y=r.top+r.height/2; var stage=document.getElementById('edith-stage');
    function pe(t){ return new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:1,clientX:x,clientY:y}); }
    stage.dispatchEvent(pe('pointerdown')); stage.dispatchEvent(pe('pointerup'));
    return true;
  })()`)
  await sleep(800)
  fs.writeFileSync(path.join(OUT, '21-session-panel.png'), (await win.webContents.capturePage()).toPNG())
  console.log('shot 21-session-panel')
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
