/* ---------- language (English / Roman Urdu) ---------- */
let LANG='';try{LANG=localStorage.getItem('hk_lang')||''}catch(e){}
const tr=(en,ur)=>LANG==='ur'?ur:en;
const I18={ex:new Map(),tp:[],cache:new Map(),on:false};
(()=>{const re=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  for(const [k,en,ur] of I18D){if(k.includes('{}')){const parts=k.split('{}');I18.tp.push([new RegExp('^'+parts.map(re).join('([\\s\\S]*?)')+'$'),[k,en,ur],parts.length-1])}else I18.ex.set(k,[k,en,ur])}
  I18.tp.sort((a,b)=>b[0].source.length-a[0].source.length)})();
function trS(s){if(!LANG||!s)return null;const L=LANG==='ur'?2:1;if(I18.cache.has(s))return I18.cache.get(s);let r=null;
  const e=I18.ex.get(s);if(e)r=e[L];
  else if(s.includes('\n')){const p=s.split('\n');const t=p.map(x=>{const y=x.trim();const z=y?trS(y):null;return z!=null?x.replace(y,z):x});if(t.some((x,i)=>x!==p[i]))r=t.join('\n')}
  else{for(const [re,row] of I18.tp){const m=re.exec(s);if(!m)continue;const out=row[L];if(out==null)break;let i=0;
      r=out.replace(/\{(\d?)\}/g,(_,d)=>{const v=m[d?+d:++i]??'';const t=v.trim();const x=t&&t!==s?trS(t):null;return x!=null?v.replace(t,x):v});break}
    if(r==null&&s.includes(' · ')){const p=s.split(' · ');const t=p.map(x=>{const y=x.trim();const z=y?trS(y):null;return z!=null?x.replace(y,z):x});if(t.some((x,i)=>x!==p[i]))r=t.join(' · ')}
    if(r==null){const m=s.match(/^([=+•\-–]\s*)([\s\S]+)$/);if(m){const z=trS(m[2]);if(z!=null)r=m[1]+z}}
    if(r==null&&L===1){const m=s.match(/^([A-Z][a-z]{2} \d{4}) mein$/);if(m)r='In '+m[1]}
    if(r==null){const m=s.match(/^([\s\S]*?[^:.…?])([:.…?]+)$/);if(m&&I18.ex.has(m[1])){const x=I18.ex.get(m[1])[L];if(x!=null)r=x+m[2]}}}
  if(I18.cache.size>4000)I18.cache.clear();I18.cache.set(s,r);return r}
const I18SKIP='script,style,textarea,[data-noi18n],[contenteditable]';
function i18Text(n){const p=n.parentElement;if(!p||p.closest(I18SKIP))return;
  const src=(n.__t!==undefined&&n.data===n.__t)?n.__o:n.data;n.__o=src;
  const m=src.match(/^(\s*)([\s\S]*?)(\s*)$/);const core=m[2];if(!core||!/[A-Za-z؀-ۿ]/.test(core)){n.__t=undefined;return}
  const x=trS(core);const out=x!=null?m[1]+x+m[3]:src;if(out===src){n.__t=undefined;if(n.data!==src)n.data=src;return}
  n.__t=out;if(n.data!==out)n.data=out}
const I18AT=['placeholder','aria-label','title'];
function i18Attr(el,a){if(!el.getAttribute||el.closest(I18SKIP))return;const v=el.getAttribute(a);if(v==null)return;el.__ia=el.__ia||{};const st=el.__ia[a];
  const src=st&&v===st.t?st.o:v;const x=trS(src.trim());const out=x!=null?x:src;el.__ia[a]={o:src,t:out};if(v!==out)el.setAttribute(a,out)}
function i18Walk(root){if(!root)return;if(root.nodeType===3)return i18Text(root);if(root.nodeType!==1)return;if(root.closest&&root.closest(I18SKIP))return;
  for(const a of I18AT)if(root.hasAttribute(a))i18Attr(root,a);
  for(const el of root.querySelectorAll('[placeholder],[aria-label],[title]'))for(const a of I18AT)if(el.hasAttribute(a))i18Attr(el,a);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))i18Text(n)}
function i18Start(){if(I18.on)return;I18.on=true;document.documentElement.lang=LANG==='ur'?'ur-Latn':'en';i18Walk(document.body);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(i18Walk);else if(m.type==='characterData')i18Text(m.target);else if(m.type==='attributes')i18Attr(m.target,m.attributeName)}})
   .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:I18AT});
  if(!LANG)langPicker()}
function langPicker(){if(document.querySelector('.langpick'))return;const w=document.createElement('div');w.className='langpick';w.setAttribute('data-noi18n','');
  w.innerHTML=`<div class="lpbox"><div class="lplogo">${ic('wallet')}</div><h2>Jeb · Apna Hisaab</h2><p class="lpq">Choose your language<br>Apni zubaan chunein</p>
  <button data-l="en"><b>English</b><small>The whole app in English</small></button>
  <button data-l="ur"><b>Roman Urdu</b><small>Saari app Roman Urdu mein</small></button>
  <p class="lpn">You can change it later in Menu · Baad mein Menu se badal sakte hain</p></div>`;
  w.addEventListener('click',e=>{const b=e.target.closest('button[data-l]');if(!b)return;w.remove();setLang(b.dataset.l,true)});document.body.appendChild(w)}
function setLang(l,first){LANG=l==='ur'?'ur':'en';try{localStorage.setItem('hk_lang',LANG)}catch(e){}I18.cache.clear();document.documentElement.lang=LANG==='ur'?'ur-Latn':'en';
  if(typeof S!=='undefined'&&locDefaults(S)&&typeof save==='function'&&typeof LOGGED!=='undefined'&&LOGGED)save();
  langRefresh();toast(first?tr('Welcome to Jeb!','Jeb mein khush aamdeed!'):tr('Language: English','Zubaan: Roman Urdu'))}
const langCtl=()=>{const x=XL?xlInfo(XL):null;const c=ctyInfo(S&&S.settings&&S.settings.country||'PK');const U=LANG==='ur'&&!XL;
  return `<div class="card" style="margin-top:14px"><div class="row" data-noi18n><span class="grow"><b>${U?'Zubaan aur mulk':'Language and country'}</b><div class="mut sm">${U?'English, Roman Urdu ya duniya ki koi bhi zubaan':'English, Roman Urdu or any language of the world'}</div></span></div>
   <div class="chips" style="margin-top:10px" data-noi18n><button data-act="setlang" data-l="en" class="${LANG!=='ur'&&!XL?'on':''}">English</button><button data-act="setlang" data-l="ur" class="${U?'on':''}">Roman Urdu</button>${x?`<button data-act="xlpick" class="on">${esc(x[2])}</button>`:''}<button data-act="xlpick">🌐 ${U?'Aur zubaanein':'More languages'}</button></div>
   ${XL?`<div class="xlst mut" id="xlst">${xlStatus()}</div>`:''}
   <button class="li" data-act="ctypick" style="margin-top:10px;border-radius:12px;background:var(--chip)"><span class="fl" style="font-size:22px">${c[4]}</span><span class="grow"><div class="t">${U?'Mulk':'Country'}: ${esc(c[1])}</div><div class="s">${U?'Currency':'Currency'}: ${esc(S&&S.settings?S.settings.cur:c[2])}</div></span>${ic('next','mut')}</button></div>`};

/* redraw everything that is open (home, Invest, Gold, Plots, Committee, Rent, Travel, every open sheet) in the new language */
function langRefresh(){try{if(typeof LOGGED!=='undefined'&&LOGGED)render()}catch(e){}
  for(const f of [()=>renderInv(),()=>renderTrv(),()=>renderGold(),()=>renderRent(),()=>renderCmt(),()=>renderPlot(),()=>verBar(),()=>tipBtn()])try{f()}catch(e){}
  if(typeof SH!=='undefined')for(const sh of SH){if(!sh.el)continue;if(sh.live||sh.lang||!sh.dirty){try{const y=sh.el.scrollTop;drawSheet(sh);sh.el.scrollTop=y}catch(e){}}}
  i18Walk(document.body);try{window.dispatchEvent(new CustomEvent('jeb:lang',{detail:LANG}))}catch(e){}}
