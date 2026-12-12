// Uses the Firefox DevTools accessibility actors through the Remote Debugging Protocol.
// No axe or Chromium result is substituted for this native Firefox audit.
const { firefox } = require('playwright');
const net = require('node:net'); const fs = require('node:fs'); const path = require('node:path');
const base = process.env.BASE_URL || 'http://127.0.0.1:8766/' + path.basename(path.resolve(__dirname, '..'));
(async () => {
  const port = Number(process.env.FIREFOX_RDP_PORT || 6080);
  const browser = await firefox.launch({args:['--start-debugger-server',String(port)],firefoxUserPrefs:{
    'devtools.debugger.remote-enabled':true,'devtools.debugger.prompt-connection':false,
    'devtools.chrome.enabled':true,'accessibility.force_disabled':0
  }});
  const page = await browser.newPage({viewport:{width:1440,height:1000}});
  const socket = net.connect(port,'127.0.0.1'); let buffer=Buffer.alloc(0);
  const pending=new Map(); let events=[]; let auditDone;
  const greeting = new Promise(resolve => { socket.once('data',resolve); });
  socket.on('data', chunk => {
    buffer=Buffer.concat([buffer,chunk]);
    while(buffer.includes(58)){
      const colon=buffer.indexOf(58),length=Number(buffer.subarray(0,colon).toString());
      if(buffer.length < colon+1+length) return;
      const packet=JSON.parse(buffer.subarray(colon+1,colon+1+length)); buffer=buffer.subarray(colon+1+length);
      events.push(packet);
      if(!packet.type && pending.has(packet.from)){const done=pending.get(packet.from);pending.delete(packet.from);done(packet);}
      if(packet.type==='audit-event' && ['completed','error'].includes(packet.audit.type) && auditDone){auditDone(packet);auditDone=null;}
    }
  });
  function request(to,type,other={}){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error(`RDP timeout: ${type}`)),45000);
      pending.set(to, packet=>{clearTimeout(timer);packet.error?reject(new Error(JSON.stringify(packet))):resolve(packet);});
      const text=JSON.stringify({to,type,...other});socket.write(Buffer.byteLength(text)+':'+text);
    });
  }
  await greeting; const root=await request('root','getRoot');
  await request(root.parentAccessibilityActor,'enable');
  const results=[];
  for(const file of ['index','search','login','register','recipe','profile','community']){
    await page.goto(`${base}/${file}.html`);
    const tabs=await request('root','listTabs');const tab=tabs.tabs.find(t=>t.url===page.url());
    const target=await request(tab.actor,'getTarget');const acc=target.frame.accessibilityActor;
    const state=await request(acc,'bootstrap');const walker=(await request(acc,'getWalker')).walker.actor;
    await request(walker,'children');events=[];
    const completed=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Native audit timeout')),45000);auditDone=p=>{clearTimeout(timer);resolve(p);};});
    await request(walker,'startAudit',{options:{types:['CONTRAST','KEYBOARD','TEXT_LABEL']}});
    const result=await completed;
    await page.screenshot({path:path.join(__dirname,'../evidence',`firefox-${file}.png`),fullPage:true});
    const output={page:file,url:page.url(),state,requestedTypes:['CONTRAST','KEYBOARD','TEXT_LABEL'],completion:result,events};
    fs.writeFileSync(path.join(__dirname,'../evidence',`firefox-devtools-${file}.json`),JSON.stringify(output,null,2));
    const issues=result.audit.ancestries?.length || 0;
    results.push({page:file,completed:result.audit.type==='completed',issueAncestries:issues,audited:events.filter(e=>e.type==='audited').length});
    console.log(file,JSON.stringify(results.at(-1)));
  }
  fs.writeFileSync(path.join(__dirname,'../evidence/firefox-devtools-summary.json'),JSON.stringify({date:new Date().toISOString(),browser:browser.version(),method:'Firefox DevTools AccessibilityActor / AccessibleWalkerActor over RDP, not a manual UI inspection',results},null,2));
  socket.end();await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1;});
