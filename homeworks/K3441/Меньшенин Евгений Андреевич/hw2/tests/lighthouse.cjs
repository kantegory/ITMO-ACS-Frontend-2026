const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');
(async()=>{
 const {default:lighthouse}=await import(require.resolve('lighthouse'));
 const {launch}=await import(require.resolve('chrome-launcher'));
 const chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox'],logLevel:'error'});
 const base=process.env.BASE_URL||'http://127.0.0.1:8766/'+path.basename(path.resolve(__dirname,'..'));
 const results=[];
 try{
 for(const file of ['index','search','login','register','recipe','profile','community']){
  const result=await lighthouse(`${base}/${file}.html`,{port:chrome.port,onlyCategories:['accessibility'],output:['json','html'],logLevel:'error',formFactor:'desktop',screenEmulation:{mobile:false,width:1440,height:1000,deviceScaleFactor:1,disabled:false}});
  fs.writeFileSync(path.join(__dirname,'../evidence',`lighthouse-${file}.json`),result.report[0]);
  if(file==='index')fs.writeFileSync(path.join(__dirname,'../evidence/lighthouse-index.html'),result.report[1]);
  const failed=Object.values(result.lhr.audits).filter(a=>a.scoreDisplayMode==='binary'&&a.score===0).map(a=>a.id);
  const item={page:file,score:result.lhr.categories.accessibility.score,failed,warnings:result.lhr.runWarnings};results.push(item);console.log(JSON.stringify(item));
 }
 fs.writeFileSync(path.join(__dirname,'../evidence/lighthouse-summary.json'),JSON.stringify({timestamp:new Date().toISOString(),version:require('lighthouse/package.json').version,results},null,2));
 }finally{await chrome.kill();}
})();
