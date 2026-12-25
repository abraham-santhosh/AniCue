(()=>{
let p=defaults,key='',rows=[],layout={},host,box,last='',seq=0;
function refresh(){
 const request=++seq;let k='classicAI:'+new URL(location.href).searchParams.get('v');key=k;
 chrome.storage.local.get(['prefs',k,'layout:'+k]).then(o=>{if(key===k&&request===seq){layout=o['layout:'+k]||{};const pref=o.prefs||{};
 p={...defaults,theme:valid(pref.theme)?pref.theme:themes[0],size:Number(pref.size)||32,voices:false,mood:false};
 rows=o[k]||[];last=''}})
}
chrome.storage.onChanged.addListener(refresh);
const css=document.createElement('style');css.textContent='#movie_player.anicue .ytp-caption-window-container,#movie_player.anicue .caption-window{opacity:0!important}';
document.head.append(css);
setInterval(()=>{
 const player=document.querySelector('#movie_player'),v=player?.querySelector('video');
 if(!v||location.pathname!='/watch'||key!=='classicAI:'+new URL(location.href).searchParams.get('v')){
 host?.remove();player?.classList.remove('anicue');rows=[];if(location.pathname==='/watch'&&key!=='classicAI:'+new URL(location.href).searchParams.get('v'))refresh();return
 }
 if(!host?.isConnected||host.parentNode!==player){
 host?.remove();host=document.createElement('div');host.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:48;overflow:hidden';
 box=document.createElement('div');host.attachShadow({mode:'closed'}).append(box);player.append(host);last='';
 box.style.cssText='position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:88%;padding:.11em .32em;border-radius:.22em;text-shadow:0 2px 3px black;-webkit-text-stroke:.1em black;paint-order:stroke fill;';
 }
 const active=!player.classList.contains('ad-showing');
 const t=v.currentTime;
 const native=()=>{for(const selector of ['.ytp-caption-segment','.caption-visual-line','.ytp-caption-window-container .captions-text','.ytp-caption-window-container']){
 const text=Array.from(player.querySelectorAll(selector),n=>n.textContent).join(' ').trim();if(text)return text
 }return ''};
 let c=rows.length?rows.find(r=>r.start<=t&&t<r.end):{text:native()};
 player.classList.toggle('anicue',!!(active&&(rows.length||c?.text)));
 box.hidden=!active||!c?.text;if(box.hidden)return;
 const id=JSON.stringify(c);if(last!==id){draw(box,c,c.translation?{...p,...layout}:p);last=id}
 box.style.fontSize=Math.max(14,p.size*player.clientWidth/1000)+'px';
 if(c.translation&&box.scrollHeight>player.clientHeight*.72)box.style.fontSize=Math.max(12,parseFloat(box.style.fontSize)*player.clientHeight*.65/box.scrollHeight)+'px';
 box.style.bottom='12%';box.style.background='transparent';
},80)
})();
