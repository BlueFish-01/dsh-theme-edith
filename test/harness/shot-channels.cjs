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
  const errors = []
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 3) errors.push(msg) })
  await win.loadURL('http://127.0.0.1:8791/hero')
  await win.webContents.executeJavaScript(`try{localStorage.removeItem('dsh-edith-pos');localStorage.removeItem('dsh-edith-settings')}catch(e){}`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(300)
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'a',bubbles:true}))`)
  await sleep(1100)
  await shot(win, '50-hero-00s.png')
  console.log('CH0', await win.webContents.executeJavaScript(`JSON.stringify({ch:document.documentElement.dataset.edChannel, bg:getComputedStyle(document.getElementById('edith-bg')).backgroundColor, sprite:getComputedStyle(document.getElementById('edith-sprite')).filter})`))
  // cycle to 50s
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(700)
  await shot(win, '50-hero-50s.png')
  const diag50 = await win.webContents.executeJavaScript(`(function(){
    var q=function(s){return document.querySelector(s)};
    return JSON.stringify({ch:document.documentElement.dataset.edChannel,
      bg:getComputedStyle(document.getElementById('edith-bg')).backgroundColor,
      sprite:getComputedStyle(document.getElementById('edith-sprite')).filter,
      sidebar:getComputedStyle(q('[class*="_sidebarCol"]')).backgroundImage.slice(0,60),
      card:getComputedStyle(q('[class*="_card"]')).backgroundImage.slice(0,80),
      label:getComputedStyle(document.body).getPropertyValue('--dsw-alias-label-primary'),
      inputColor:getComputedStyle(q('[class*="_input"]')||document.body).color,
      center:getComputedStyle(q('[class*="_centerCol"]')).backgroundImage.slice(0,80)});
  })()`)
  console.log('CH50', diag50)
  // cycle to 70s
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(700)
  await shot(win, '50-hero-70s.png')
  console.log('CH70', await win.webContents.executeJavaScript(`JSON.stringify({ch:document.documentElement.dataset.edChannel, bg:getComputedStyle(document.getElementById('edith-bg')).backgroundColor, sprite:getComputedStyle(document.getElementById('edith-sprite')).filter})`))
  // tune page on 70s
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'e',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(400)
  await shot(win, '51-tune-70s.png')
  // switch to 50s via tune button
  const clicked = await win.webContents.executeJavaScript(`(function(){
    var b=document.querySelector('.ed-tn-ch[data-ch="50s"]'); if(!b) return false; b.click(); return true;
  })()`)
  await sleep(600)
  await shot(win, '51-tune-50s.png')
  console.log('CLICKED', clicked, await win.webContents.executeJavaScript(`document.documentElement.dataset.edChannel + ' | saved=' + localStorage.getItem('dsh-edith-settings')`))
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`)
  await sleep(500)
  await shot(win, '50-hero-50s-again.png')
  // session page on 50s
  await win.loadURL('http://127.0.0.1:8791/session')
  await sleep(400)
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'a',bubbles:true}))`)
  await sleep(900)
  await shot(win, '52-session-50s.png')
  console.log('SESSION50', await win.webContents.executeJavaScript(`JSON.stringify({ch:document.documentElement.dataset.edChannel, center:getComputedStyle(document.querySelector('[class*="_centerCol"]')).backgroundImage.slice(0,80), label:getComputedStyle(document.body).getPropertyValue('--dsw-alias-label-primary')})`))
  // 70s session
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(800)
  await win.webContents.executeJavaScript(`localStorage.removeItem('dsh-edith-settings'); localStorage.setItem('dsh-edith-settings', JSON.stringify({channel:'70s',brightness:1.45,cloudSize:1.35,speed:1,cellSize:16,pointer:true,pointerDensity:1,boot:false,descentMs:2200}))`)
  await win.loadURL('http://127.0.0.1:8791/session')
  await sleep(900)
  await shot(win, '52-session-70s.png')
  console.log('ERRORS', JSON.stringify(errors))
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
