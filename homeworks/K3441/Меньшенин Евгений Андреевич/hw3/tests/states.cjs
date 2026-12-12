const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');
const hw=path.basename(path.resolve(__dirname,'..'));const base=process.env.BASE_URL||'http://127.0.0.1:8766/'+hw;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:1000}});const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');const results=[];
async function audit(name){await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))));await p.addScriptTag({content:axe});const r=await p.evaluate(()=>axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));results.push({state:name,violations:r.violations,incomplete:r.incomplete});await p.screenshot({path:path.join(__dirname,'../evidence',name+'.png')});console.log(name,JSON.stringify(r.violations.map(v=>v.id)));}
for(const theme of hw==='hw2'?['light']:['light','dark']){
 await p.emulateMedia({colorScheme:theme});
 await p.goto(base+'/index.html');if(hw!=='hw2')await p.getByLabel('Цветовая тема').selectOption(theme);
 await p.keyboard.press('Tab');await p.locator('a.btn-outline-primary').first().focus();await audit('keyboard-outline-'+theme);
 await p.goto(base+'/login.html');if(hw!=='hw2')await p.getByLabel('Цветовая тема').selectOption(theme);
 await p.getByRole('button',{name:'Войти',exact:true}).click();await audit('invalid-login-'+theme);
 await p.goto(base+'/register.html');await p.getByRole('button',{name:'Создать аккаунт',exact:true}).click();await audit('invalid-register-'+theme);
 await p.goto(base+'/search.html');await p.getByLabel('Поиск',{exact:true}).fill('несуществующее блюдо');await audit('empty-search-'+theme);
 await p.goto(base+'/recipe.html');await p.locator('[data-favorite]').click();await p.getByLabel('Ваш комментарий').fill('Спасибо за рецепт! Получилось вкусно.');await p.getByRole('button',{name:'Опубликовать',exact:true}).click();await audit('comment-favorite-'+theme);
 await p.getByRole('button',{name:'Поделиться',exact:true}).click();await p.waitForFunction(()=>document.activeElement?.id==='shareModal');await audit('share-dialog-'+theme);
 await p.goto(base+'/profile.html');await p.getByRole('button',{name:'Редактировать профиль',exact:true}).click();await p.waitForFunction(()=>document.activeElement?.id==='editProfile');await audit('profile-dialog-'+theme);
 await p.goto(base+'/community.html');await p.locator('[data-follow]').first().click();await p.locator('[data-like]').first().click();await audit('social-pressed-'+theme);
}
fs.writeFileSync(path.join(__dirname,'../evidence/states-axe.json'),JSON.stringify({date:new Date().toISOString(),browser:b.version(),results},null,2));await b.close();process.exitCode=results.some(r=>r.violations.length)?1:0;})();
