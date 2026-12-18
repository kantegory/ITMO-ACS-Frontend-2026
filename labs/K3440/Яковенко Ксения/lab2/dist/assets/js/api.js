// Все HTTP-запросы проходят через одну функцию.
const API = {
  sessionKey: 'prigotovili-api-session',
  session: null,
  async request(path, options = {}) {
    const headers = {'Content-Type':'application/json', ...options.headers};
    if (this.session?.accessToken) headers.Authorization = 'Bearer ' + this.session.accessToken;
    let response;
    try { response = await fetch(path, {...options, headers, signal:AbortSignal.timeout(15000)}); }
    catch { throw new Error('Сервер недоступен. Проверьте запуск npm start и повторите попытку.'); }
    const body = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401) {this.logout(); throw new Error('Сеанс истёк. Войдите снова.');}
      throw new Error(typeof body === 'string' ? body : body?.message || 'Ошибка запроса: ' + response.status);
    }
    return body;
  },
  saveSession(value) {this.session = value; sessionStorage.setItem(this.sessionKey,JSON.stringify(value));},
  logout() {this.session = null; sessionStorage.removeItem(this.sessionKey);},
  async authenticate(route, fields) {
    const result = await this.request('/'+route,{method:'POST',body:JSON.stringify(fields)});
    this.saveSession(result);
    const user = result.user;
    if (route === 'register') {
      await this.request('/profiles',{method:'POST',body:JSON.stringify({id:user.id,userId:user.id,name:user.name,handle:'cook.'+user.id,bio:'',followers:0,posts:[]})});
      await this.request('/social',{method:'POST',body:JSON.stringify({id:user.id,userId:user.id,saved:[],likes:[],following:[]})});
    }
    return user;
  }
};
try {API.session = JSON.parse(sessionStorage.getItem(API.sessionKey));} catch {API.logout();}
window.API = API;
// Сначала получаем данные, потом подключаем скрипты существующих страниц.
(async () => {
  const status = document.createElement('p');
  status.setAttribute('role','status'); status.textContent = 'Загрузка данных…';
  document.querySelector('main').prepend(status);
  try {
    const [recipes,profiles,ingredients,comments,social] = await Promise.all(['recipes','profiles','ingredients','comments','social'].map(name=>API.request('/'+name)));
    if (API.session) {
      try {API.session.user = await API.request('/users/'+API.session.user.id);}
      catch (error) {if (API.session) throw error;}
    }
    window.INITIAL_DATA = {recipes,profiles,ingredients,comments,social};
    const scripts = ['common.js'];
    const page=document.body.dataset.page;
    if (['catalog','profile'].includes(page)) scripts.push('catalog-utils.js');
    scripts.push(({catalog:'catalog.js',login:'auth.js',register:'auth.js',profile:'profile.js',recipe:'recipe.js',blogs:'authors.js',author:'authors.js'})[page]);
    for (const file of scripts) await new Promise((resolve,reject) => {
      const script=document.createElement('script');script.src='assets/js/'+file;script.onload=resolve;script.onerror=reject;document.body.append(script);
    });
    status.remove();
  } catch (error) {
    status.setAttribute('role','alert'); status.textContent=error.message || 'Не удалось загрузить страницу.';
    const retry=document.createElement('button');retry.type='button';retry.textContent='Повторить';retry.onclick=()=>location.reload();status.append(' ',retry);
  }
})();
