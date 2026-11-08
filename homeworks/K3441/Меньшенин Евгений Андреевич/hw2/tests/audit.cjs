const {chromium} = require('playwright');
const fs = require('node:fs'); const path=require('node:path');
const hw=path.basename(path.resolve(__dirname,'..'));
const base=process.env.BASE_URL||'http://127.0.0.1:8766/'+hw;
(async()=>{
 const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
 const pages=['index','search','login','register','recipe','profile','community'];const results=[];
 let pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 for(const mode of hw==='hw2'?['light']:['light','dark']) {
 for(const file of pages){
  pageErrors=[];await page.emulateMedia({colorScheme:mode});
  await page.goto(`${base}/${file}.html`);
  if(hw!=='hw2')await page.getByLabel('Цветовая тема').selectOption(mode);
  await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))));
  await page.addScriptTag({content:axe});
  const audit=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  let spriteGeometry;
  if(hw==='hw4'){
   await page.waitForFunction(()=>[...document.querySelectorAll('svg.icon')].filter(svg=>svg.getBoundingClientRect().width>0).every(svg=>{const box=svg.getBBox();return box.width>0&&box.height>0;}));
   spriteGeometry=await page.locator('svg.icon').evaluateAll(nodes=>nodes.map(svg=>({symbol:svg.querySelector('use').getAttribute('href'),width:svg.getBBox().width,height:svg.getBBox().height})));
  }
  results.push({page:file,theme:mode,violations:audit.violations,passes:audit.passes.length,incomplete:audit.incomplete,errors:[...pageErrors],spriteGeometry});
  const name=hw==='hw2'?file+'-desktop.png':file+'-'+mode+'.png';
  await page.screenshot({path:path.join(__dirname,'../evidence',name),fullPage:true});
  console.log(file,mode,JSON.stringify(audit.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)}))));
 }
 if(hw!=='hw2'){
  await page.goto(`${base}/recipe.html`);await page.getByLabel('Цветовая тема').selectOption(mode);
  await page.getByRole('button',{name:'Поделиться',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement?.id==='shareModal');
  await page.screenshot({path:path.join(__dirname,'../evidence','modal-'+mode+'.png')});
 }
 }
 await page.setViewportSize({width:390,height:844});await page.goto(`${base}/index.html`);
 await page.screenshot({path:path.join(__dirname,'../evidence/mobile.png'),fullPage:true});
 fs.writeFileSync(path.join(__dirname,'../evidence/axe.json'),JSON.stringify({timestamp:new Date().toISOString(),browser:browser.version(),axe:require('axe-core').version,results},null,2));
 await browser.close();process.exitCode=results.some(x=>x.violations.length||x.errors.length)?1:0;
})();
