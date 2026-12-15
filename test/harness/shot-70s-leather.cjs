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
  await win.webContents.executeJavaScript(`localStorage.setItem('dsh-edith-settings', JSON.stringify({channel:'70s',brightness:1.45,cloudSize:1.35,speed:1,cellSize:16,pointer:true,pointerDensity:1,boot:false,descentMs:2200})); try{localStorage.removeItem('dsh-edith-pos')}catch(e){}`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(1000)
  const sample = () => win.webContents.executeJavaScript(`(function(){
    var c=document.getElementById('edith-sprite'); var x=c.getContext('2d');
    function px(cx,cy){ var d=x.getImageData(cx,cy,1,1).data; return '#'+[d[0],d[1],d[2]].map(function(v){return v.toString(16).padStart(2,'0')}).join(''); }
    return JSON.stringify({ch:document.documentElement.dataset.edChannel, body:px(28,61), hat:px(19,12), shoe:px(25,107)});
  })()`)
  console.log('SAMPLE70', await sample())
  await shot(win, '80-70s-leather-stand.png')
  const pt = await win.webContents.executeJavaScript(`(function(){ var c=document.getElementById('edith-sprite'); var r=c.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; })()`)
  // click to open panel (point sprite)
  await win.webContents.executeJavaScript(`(function(){ var s=document.getElementById('edith-stage'); s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:1,clientX:${pt.x},clientY:${pt.y}})); s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:1,pointerType:'mouse',button:0,buttons:0,clientX:${pt.x},clientY:${pt.y}})); return true; })()`)
  await sleep(450)
  await shot(win, '81-70s-leather-point.png')
  console.log('SAMPLE_POINT', await win.webContents.executeJavaScript(`(function(){ var c=document.getElementById('edith-sprite'); var x=c.getContext('2d'); var d=x.getImageData(28,61,1,1).data; return JSON.stringify({sprite: window.__edS||'', w:c.width, h:c.height, body:'#'+[d[0],d[1],d[2]].map(function(v){return v.toString(16).padStart(2,'0')}).join('')}); })()`))
  // close panel by clicking sprite again
  await win.webContents.executeJavaScript(`(function(){ var s=document.getElementById('edith-stage'); s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:2,pointerType:'mouse',button:0,buttons:1,clientX:${pt.x},clientY:${pt.y}})); s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:2,pointerType:'mouse',button:0,buttons:0,clientX:${pt.x},clientY:${pt.y}})); return true; })()`)
  await sleep(450)
  // hold → parachute
  await win.webContents.executeJavaScript(`(function(){ var s=document.getElementById('edith-stage'); s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:3,pointerType:'mouse',button:0,buttons:1,clientX:${pt.x},clientY:${pt.y}})); return true; })()`)
  await sleep(500)
  await shot(win, '82-70s-leather-para.png')
  console.log('HOLD', await win.webContents.executeJavaScript(`(function(){ var c=document.getElementById('edith-sprite'); return JSON.stringify({w:c.width,h:c.height}); })()`))
  await win.webContents.executeJavaScript(`(function(){ var s=document.getElementById('edith-stage'); s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:3,pointerType:'mouse',button:0,buttons:0,clientX:${pt.x},clientY:${pt.y}})); return true; })()`)
  await sleep(600)
  // switch to 00s (70s -> 00s) check original colors
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(600)
  console.log('SAMPLE00', await sample())
  console.log('ERRORS', JSON.stringify(errors))
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
