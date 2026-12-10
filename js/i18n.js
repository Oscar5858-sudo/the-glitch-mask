/* English-only runtime i18n. Keep strings in JSON so more languages can be added later. */
const I18N={
  lang:'en',dict:{},
  async init(){
    try{const r=await fetch('js/i18n/en.json');if(!r.ok)throw Error(r.status);this.dict=await r.json()}
    catch(e){console.error('English language pack unavailable',e);throw e}
    this.apply();
  },
  t(key,vars={}){
    let v=this.dict[key]??key;
    if(typeof v==='string')Object.entries(vars).forEach(([k,x])=>v=v.replaceAll(`{${k}}`,x));
    return v;
  },
  set(){this.apply();return Promise.resolve()},
  apply(){
    document.documentElement.lang='en';document.documentElement.dir='ltr';
    document.querySelectorAll('[data-i18n]').forEach(el=>{const v=this.t(el.dataset.i18n);if(el.textContent!==v)el.textContent=v});
  }
};
