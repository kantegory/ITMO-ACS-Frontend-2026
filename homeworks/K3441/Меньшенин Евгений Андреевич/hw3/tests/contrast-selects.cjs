// Follow-up for axe's indeterminate contrast on selects with a decorative SVG arrow background.
const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
function luminance(rgb){return rgb.map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);}
(async()=>{const b=await chromium.launch();const p=await b.newPage();const base=process.env.BASE_URL||'http://127.0.0.1:8766/hw3';const results=[];
for(const theme of ['light','dark'])for(const file of ['index','search','recipe','profile','community','login','register']){
 await p.goto(base+'/'+file+'.html');await p.getByLabel('Цветовая тема').selectOption(theme);await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));
 const fields=await p.locator('select').evaluateAll(nodes=>nodes.map(n=>{const s=getComputedStyle(n);return {id:n.id,color:s.color,background:s.backgroundColor,backgroundImage:s.backgroundImage,paddingRight:s.paddingRight};}));
 for(const field of fields){const fg=field.color.match(/[\d.]+/g).map(Number),bg=field.background.match(/[\d.]+/g).map(Number);assert.ok(bg.length===3||bg[3]===1,'Expected opaque input background');const a=luminance(fg),z=luminance(bg);field.ratio=(Math.max(a,z)+.05)/(Math.min(a,z)+.05);assert.ok(field.ratio>=4.5,JSON.stringify(field));results.push({page:file,theme,...field});}
}
fs.writeFileSync(path.join(__dirname,'../evidence/contrast-selects.json'),JSON.stringify({date:new Date().toISOString(),method:'WCAG sRGB contrast from computed solid text/background colors; decorative arrow occupies the separate right padding',results},null,2));console.log('PASS '+results.length+' select text/background pairs; minimum '+Math.min(...results.map(r=>r.ratio)).toFixed(2)+':1');await b.close();})();
