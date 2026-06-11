
const DATA_KEY='cdrm_final_data_v3_supabase_compatible';
const CFG_KEY='cdrm_supabase_cfg_v1';
const BUCKET='club-assets';
const ADMIN_PASS='ADMINRIMEN1932';
const SERIES=["SERIE PEQUES", "SERIE SEGUNDA INFANTIL", "SERIE PRIMERA INFANTIL", "SERIE JUVENILES", "SERIE ORO", "SERIE SUPER SENIOR", "SERIE SENIOR", "SERIE SEGUNDA ADULTOS", "SERIE PRIMERA ADULTOS", "SERIE PLATINOS", "SERIE HONOR"];
const DEFAULT_DATA = {
  settings: {
    clubName: 'CLUB DEPORTIVO RICARDO MÉNDEZ',
    subtitle: 'Portal oficial · San Carlos',
    founded: '12/08/1932',
    anniversary: '12/08',
    homeTitle: 'RICARDO MÉNDEZ',
    homeTagline: 'Más que un club, una familia.',
    homeText: 'Sitio oficial del Club Deportivo Ricardo Méndez de San Carlos.',
    championships: '0',
    activeMembers: '0',
    series: '0'
  },
  siteConfig: {
    whatsapp: '56994413797',
    instagram: 'https://www.instagram.com/cd_ricardomendez_sancarlos',
    facebook: 'https://www.facebook.com/RICARDOMENDEZSANCARLOS',
    blue: '#00c8ff',
    gold: '#f7d36b'
  },
  nextMatch: {
    rival: 'Por definir',
    logo: '',
    date: '',
    place: '',
    tournament: '',
    referee: '',
    broadcast: ''
  },
  history: {
    text: 'Club Deportivo Ricardo Méndez, institución deportiva de San Carlos fundada el 12 de agosto de 1932. Más que un club, una familia.',
    currentPresident: ''
  },
  directors: [],
  presidents: [],
  honors: [],
  timeline: [],
  results: [],
  news: [],
  gallery: [],
  fixture_images: [],
  standings: [],
  sponsors: [],
  member_requests: []
};
let supabaseClient=null;
const $=id=>document.getElementById(id);
function toast(m){let e=document.createElement('div');e.className='toast';e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),3000)}
function merge(a,b){if(Array.isArray(a))return Array.isArray(b)?b:a;if(typeof a==='object'&&a&&typeof b==='object'&&b){let o={...a};for(const k of Object.keys(b))o[k]=merge(a[k],b[k]);return o}return b??a}
function getData(){try{return merge(DEFAULT_DATA,JSON.parse(localStorage.getItem(DATA_KEY)||'{}'))}catch(e){return structuredClone(DEFAULT_DATA)}}
function saveData(d){localStorage.setItem(DATA_KEY,JSON.stringify(merge(DEFAULT_DATA,d)))}
function normUrl(u){u=String(u||'').trim();if(u&&!u.startsWith('http')&&!u.includes('.supabase.co'))u='https://'+u+'.supabase.co';return u.replace(/\/rest\/v1\/?$/,'').replace(/\/$/,'')}
function getCfg(){try{return JSON.parse(localStorage.getItem(CFG_KEY)||'{}')}catch(e){return {}}}
function setCfg(url,key){localStorage.setItem(CFG_KEY,JSON.stringify({url:normUrl(url),key:String(key||'').trim()}))}
function initSB(){const c=getCfg();if(!window.supabase||!c.url||!c.key)return false;supabaseClient=window.supabase.createClient(normUrl(c.url),c.key);return true}
async function testSB(){if(!initSB())return false;const {error}=await supabaseClient.from('settings').select('key').limit(1);if(error)throw error;return true}
async
async function replaceTable(name,rows){
 if(name==='settings'){
   if(rows.length){
     const {error}=await supabaseClient.from('settings').upsert(rows,{onConflict:'key'});
     if(error)throw error;
   }
   return;
 }
 await supabaseClient.from(name).delete().neq('id','00000000-0000-0000-0000-000000000000');
 if(rows.length){
   const {error}=await supabaseClient.from(name).insert(rows);
   if(error)throw error;
 }
}
async function pushCloud(d){if(!initSB())throw new Error('Supabase no conectado');d=merge(DEFAULT_DATA,d);
 await replaceTable('settings',[{key:'homeTitle',value:JSON.stringify(d.homeTitle)},{key:'homeIntro',value:JSON.stringify(d.homeIntro)},{key:'metrics',value:JSON.stringify(d.metrics)},{key:'nextMatch',value:JSON.stringify(d.nextMatch)},{key:'history',value:JSON.stringify(d.history)},{key:'president',value:JSON.stringify(d.president)},{key:'historyPhoto',value:JSON.stringify(d.historyPhoto)}]);
 await replaceTable('directors',d.directors.map((x,i)=>({role:x.role,name:x.name,sort_order:i})));
 await replaceTable('sponsors',d.sponsors.map((x,i)=>({name:x.name,url:x.url,sort_order:i})));
 await replaceTable('fixture_images',d.fixture_images.map((x,i)=>({title:x.title,image:x.image,sort_order:i})));
 await replaceTable('results',d.results.map((x,i)=>({date_text:x.date,match:x.match,score:x.score,scorers:x.scorers||'',sort_order:i})));
 await replaceTable('news',d.news.map((x,i)=>({title:x.title,text:x.text,date_text:x.date,image:x.image,sort_order:i})));
 await replaceTable('gallery',d.gallery.map((x,i)=>({title:x.title,type:x.type,url:x.url,sort_order:i})));
 await replaceTable('presidents',d.presidents.map((x,i)=>({name:x.name,period:x.period,image:x.image,sort_order:i})));
 let standings=[];Object.entries(d.standings).forEach(([serie,rows])=>rows.forEach((x,i)=>standings.push({serie,team:x.team,pj:+x.pj||0,pg:+x.pg||0,pe:+x.pe||0,pp:+x.pp||0,gf:+x.gf||0,gc:+x.gc||0,dg:+x.dg||0,pts:+x.pts||0,sort_order:i}))); await replaceTable('standings',standings);
}
async function saveAll(d){saveData(d);try{await pushCloud(d);status('Estado: guardado en Supabase.');toast('Guardado exitoso')}catch(e){console.error(e);status('Estado: guardado local. Error Supabase: '+e.message);toast('Guardado local')}renderAll()}
function status(m){if($('statusLine'))$('statusLine').textContent=m}
function imgOrText(url,name){return url?`<img src="${url}" alt="${name}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'sponsor-fallback',textContent:'${String(name||'AUSPICIADOR').replace(/'/g,'')}'}))">`:`<div class="sponsor-fallback">${name||'AUSPICIADOR'}</div>`}
function renderSponsors(d){$('sponsorsGrid')&&($('sponsorsGrid').innerHTML=(d.sponsors||[]).map(s=>`<article class="sponsor-card"><div class="sponsor-logo-box">${imgOrText(s.url,s.name)}</div><h3>${s.name}</h3></article>`).join(''))}
/* Interceptar cualquier input file y mostrar nombre antes de subir */
document.addEventListener('change', (e)=>{
  const input = e.target;
  if(input && input.matches && input.matches('input[type="file"]') && input.files && input.files[0]){
    if(typeof showAdminConfirm === 'function'){
      showAdminConfirm('Archivo seleccionado en calidad original: ' + input.files[0].name, 'success');
    }
  }
}, true);

function showStorageOriginalNotice(){
  if(!location.pathname.includes('admin')) return;
  if(document.getElementById('originalStorageNotice')) return;
  const panel = document.querySelector('.admin-panel,.admin-main,main');
  if(!panel) return;
  const div = document.createElement('div');
  div.id = 'originalStorageNotice';
  div.className = 'storage-original-notice';
  div.innerHTML = '<b>Calidad original activada:</b> las imágenes se suben sin Base64, sin canvas y sin compresión al bucket <b>club-assets</b>.';
  panel.prepend(div);
}
document.addEventListener('DOMContentLoaded',()=>setTimeout(showStorageOriginalNotice,800));


/* =========================================================
   MÓDULO LIMPIO DEFINITIVO: IMÁGENES ORIGINALES
   Bucket único: club-assets
========================================================= */
const CDRM_STORAGE_BUCKET_FINAL = 'club-assets';

function cdrmSafeOriginalFileName(file){
  const original = file?.name || 'archivo.jpg';
  const ext = (original.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g,'') || 'jpg';
  const base = original.replace(/\.[^.]+$/,'')
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-zA-Z0-9_-]+/g,'_')
    .replace(/^_+|_+$/g,'')
    .slice(0,90) || 'archivo';
  return `${Date.now()}_${Math.random().toString(36).slice(2,9)}_${base}.${ext}`;
}

function cdrmFolderName(folder){
  const allowed = {
    news:'news',
    gallery:'gallery',
    fixture:'fixture',
    fixtures:'fixture',
    media:'media',
    photos:'gallery',
    presidents:'presidents',
    sponsors:'sponsors',
    logos:'logos',
    files:'files'
  };
  return allowed[folder] || folder || 'media';
}

async function uploadOriginalFileOnly(file, folder='media'){
  if(!file) return '';
  if(!initSB()) throw new Error('Primero conecta Supabase.');

  const cleanFolder = cdrmFolderName(folder);
  const path = `${cleanFolder}/${cdrmSafeOriginalFileName(file)}`;

  const { error } = await supabaseClient.storage
    .from(CDRM_STORAGE_BUCKET_FINAL)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || 'application/octet-stream'
    });

  if(error){
    console.error('Error subiendo archivo original a club-assets:', error);
    throw new Error('No se pudo subir el archivo original a club-assets. Revisa políticas INSERT/SELECT del bucket.');
  }

  const { data } = supabaseClient.storage
    .from(CDRM_STORAGE_BUCKET_FINAL)
    .getPublicUrl(path);

  if(!data || !data.publicUrl){
    throw new Error('No se pudo obtener la URL pública del archivo.');
  }

  return data.publicUrl;
}

async function uploadFile(file, folder='media'){
  return await uploadOriginalFileOnly(file, folder);
}

async function fileToData(file){
  return await uploadOriginalFileOnly(file, 'media');
}

document.addEventListener('change', (e)=>{
  const input = e.target;
  if(input && input.matches && input.matches('input[type="file"]') && input.files && input.files[0]){
    if(typeof showAdminConfirm === 'function'){
      showAdminConfirm('Archivo seleccionado en calidad original: ' + input.files[0].name, 'success');
    }
  }
}, true);

function showStorageOriginalNotice(){
  if(!location.pathname.includes('admin')) return;
  if(document.getElementById('originalStorageNotice')) return;
  const panel = document.querySelector('.admin-panel,.admin-main,main');
  if(!panel) return;
  const div = document.createElement('div');
  div.id = 'originalStorageNotice';
  div.className = 'storage-original-notice';
  div.innerHTML = '<b>Calidad original activada:</b> las imágenes se suben sin modificar al bucket <b>club-assets</b>.';
  panel.prepend(div);
}
document.addEventListener('DOMContentLoaded',()=>setTimeout(showStorageOriginalNotice,800));


/* =========================================================
   FIX ACCESO OCULTO ADMIN
   Funciona con:
   - Ctrl + Alt + A
   - Ctrl + Shift + A
   - escribir "admin" en la página
   - triple clic en el logo del menú
========================================================= */
(function(){
  if(window.__rmAdminAccessFix) return;
  window.__rmAdminAccessFix = true;

  function goAdmin(){
    const base = location.origin;
    location.href = base + '/admin.html';
  }

  let typed = '';
  document.addEventListener('keydown', function(e){
    const key = (e.key || '').toLowerCase();

    // Evitar activar mientras se escribe en formularios
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    const typing = ['input','textarea','select'].includes(tag);

    if(!typing && key.length === 1){
      typed = (typed + key).slice(-10);
      if(typed.includes('admin')){
        e.preventDefault();
        goAdmin();
        return;
      }
    }

    if(key === 'a' && ((e.ctrlKey && e.altKey) || (e.ctrlKey && e.shiftKey))){
      e.preventDefault();
      e.stopPropagation();
      goAdmin();
    }
  }, true);

  document.addEventListener('DOMContentLoaded', function(){
    const logo = document.querySelector('.menu-logo,.side-logo,.brand-logo,.logo');
    if(!logo) return;
    let clicks = 0;
    let timer = null;
    logo.style.cursor = 'pointer';
    logo.title = 'Acceso administrador';
    logo.addEventListener('click', function(){
      clicks++;
      clearTimeout(timer);
      timer = setTimeout(()=>clicks=0, 900);
      if(clicks >= 3){
        clicks = 0;
        goAdmin();
      }
    });
  });
})();
