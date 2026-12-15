const { app, BrowserWindow } = require('electron')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1420, height: 880, show: false, frame: true, webPreferences: { backgroundThrottling: false } })
  win.showInactive()
  await win.loadURL('http://127.0.0.1:8791/hero')
  await win.webContents.executeJavaScript(`try{localStorage.removeItem('dsh-edith-pos');localStorage.removeItem('dsh-edith-settings')}catch(e){}`)
  await win.loadURL('http://127.0.0.1:8791/hero')
  await sleep(300)
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'a',bubbles:true}))`)
  await sleep(800)
  await win.webContents.executeJavaScript(`(function(){
    document.documentElement.dataset.windowsTitlebar='';
    var s=document.createElement('style');
    s.textContent='[data-windows-titlebar] ._frame_mock{position:relative}[data-windows-titlebar] ._frame_mock:before{content:"";height:40px;background:var(--dsw-specific-sidebar-fill);position:absolute;inset:0 0 auto;z-index:0}';
    document.head.appendChild(s);
    var p=document.createElement('span');
    p.id='probe-test';
    p.style.cssText='position:fixed;visibility:hidden;pointer-events:none;background-color:var(--dsw-specific-sidebar-fill);color:var(--dsw-alias-label-primary)';
    document.body.appendChild(p);
  })()`)
  const diag = async () => win.webContents.executeJavaScript(`(function(){
    var f=document.querySelector('._frame_mock'); var p=document.getElementById('probe-test');
    var cs=getComputedStyle(f,'::before'); var ps=getComputedStyle(p);
    return JSON.stringify({ch:document.documentElement.dataset.edChannel,
      frameBeforeBg:cs.backgroundImage,
      probeBg:ps.backgroundColor, probeColor:ps.color,
      bodyTick:document.body.style.getPropertyValue('--ed-ch-tick')});
  })()`)
  console.log('TB0', await diag())
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(500)
  console.log('TB50', await diag())
  await win.webContents.executeJavaScript(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'c',ctrlKey:true,altKey:true,bubbles:true}))`)
  await sleep(500)
  console.log('TB70', await diag())
  app.quit()
}).catch((e) => { console.error('FATAL', e); app.exit(1) })
