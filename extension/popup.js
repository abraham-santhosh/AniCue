const $=id=>document.getElementById(id),say=t=>$('status').textContent=t;
const demo=[{start:0,end:6,text:'We leave at dawn.',translation:'夜明けに出発する。',speaker:'Ren',focus:'dawn'},{start:6,end:12,text:'Wait for me!',translation:'待って！',speaker:'Sora',emotion:'excited',focus:'me'}];
async function init(){
 const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 const url=new URL(tab.url||'about:blank'),id=url.pathname==='/watch'&&url.searchParams.get('v'),key='classicAI:'+id;
 const data=await chrome.storage.local.get(['prefs','custom',key]);
 const prefs=data.prefs||{};
 let p={...defaults,theme:valid(prefs.theme)?prefs.theme:themes[0],size:prefs.size||32},custom=(data.custom||[]).filter(valid);
 say(!id?'Open a YouTube video to use captions.':data[key]?data[key].length+' AI captions active':'Styling is always on · Enable YouTube CC');
 for(const f of fonts)$('font').add(new Option(f,fonts.indexOf(f)));
 function update(write=true){
 const t=p.theme;
 $('themes').replaceChildren();
 for(const a of [...themes,...custom]){
 const b=document.createElement('button');b.textContent=a[0];b.style.fontFamily=fonts[a[1]];b.style.color=a[3];b.className=JSON.stringify(a)===JSON.stringify(t)?'chosen':'';
 b.onclick=()=>{p.theme=a;update()};$('themes').append(b)
 }
 $('base').value=t[2];$('accent').value=t[3];$('font').value=t[1];$('size').value=p.size;$('num').value=p.size+' px';
 $('line').style.fontSize=p.size*.61+'px';draw($('line'),{...demo[0],speaker:''},p);
 if(write)chrome.storage.local.set({prefs:p,custom}).catch(e=>say(e.message))
 }
 $('size').oninput=()=>{p.size=+$('size').value;update()};
 for(const k of ['base','accent','font'])$(k).oninput=()=>{p.theme=['Custom',+$('font').value,$('base').value,$('accent').value];update()};
 const named=()=>[$('name').value.trim()||p.theme[0],...p.theme.slice(1)];
 $('save').onclick=()=>{p.theme=named();custom=[p.theme,...custom.filter(a=>a[0]!==p.theme[0])];update()};
 $('export').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(named())]));a.download='theme.json';a.click()};
 function apply(t){if(!valid(t))throw Error('Invalid theme');p.theme=t;update();say('Applied · Save to keep in collection')}
 $('import').onchange=async()=>{try{apply(JSON.parse(await $('import').files[0].text()))}catch{say('Choose a valid theme JSON.')}};
 $('generate').onclick=async()=>{try{say('Designing… keep popup open');const r=await fetch('http://127.0.0.1:8765/theme',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:$('prompt').value})});apply(await r.json())}catch{say('Check the local helper and Ollama, then retry.')}};
 update(false)
}
init().catch(e=>say(e.message))
