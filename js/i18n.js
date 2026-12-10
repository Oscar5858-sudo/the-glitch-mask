/* Runtime JSON i18n. English is always the fallback. */
const I18N={
  supported:['en','es','zh','hi','ar','fr','pt'], dicts:{}, lang:'en',
  async init(){
    const saved=localStorage.getItem('glitch-mask-language');
    const browser=(navigator.languages?.[0]||navigator.language||'en').toLowerCase();
    const detected=browser.startsWith('zh')?'zh':browser.split('-')[0];
    this.lang=this.supported.includes(saved)?saved:(this.supported.includes(detected)?detected:'en');
    const load=async l=>{try{const r=await fetch(`js/i18n/${l}.json`);if(!r.ok)throw Error(r.status);this.dicts[l]=await r.json();}catch(e){console.warn('Language pack unavailable:',l,e)}};
    await load('en'); if(this.lang!=='en')await load(this.lang); this.apply();
  },
  t(key,vars={}){let v=this.dicts[this.lang]?.[key]??this.dicts.en?.[key]??key;if(typeof v==='string')Object.entries(vars).forEach(([k,x])=>v=v.replaceAll(`{${k}}`,x));return v},
  async set(lang){if(!this.supported.includes(lang))lang='en';if(!this.dicts[lang]){try{const r=await fetch(`js/i18n/${lang}.json`);this.dicts[lang]=await r.json()}catch(_){lang='en'}}this.lang=lang;localStorage.setItem('glitch-mask-language',lang);this.apply();},
  apply(){const rtl=this.lang==='ar';document.documentElement.lang=this.lang;document.documentElement.dir=rtl?'rtl':'ltr';document.body?.classList.toggle('rtl',rtl);document.body?.classList.toggle('cjk',this.lang==='zh');document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=this.t(el.dataset.i18n));},
  names:{en:'🇬🇧 English',es:'🇪🇸 Español',zh:'🇨🇳 简体中文',hi:'🇮🇳 हिन्दी',ar:'🇸🇦 العربية',fr:'🇫🇷 Français',pt:'🇧🇷 Português'}
};
