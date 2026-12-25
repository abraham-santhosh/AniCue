(()=>{
let player,host,box,observer,resize,frame,drag,style={...base},pos={x:50,y:82},last='',width=0,height=0,dirty=true;
let rules={},activeFont=null,lastLang='';
const hide=document.createElement('style');
hide.textContent='#movie_player[data-anicue] :is(.ytp-caption-window-container,.caption-window){opacity:0!important}';
document.head.append(hide);
function apply(data){
 if(data.languageFonts)rules=data.languageFonts;
 if(data.position)pos=data.position;
 if(data.style)style=clean(data.style);
 dirty=true;schedule()
}
chrome.storage.local.get(['style','position','prefs','languageFonts']).then(d=>apply({...d,style:d.style||legacy(d)}));
chrome.storage.onChanged.addListener((d,area)=>{
 if(area!=='local'||(!d.style&&!d.position&&!d.languageFonts))return;
 apply({languageFonts:d.languageFonts?.newValue,style:d.style?.newValue,position:d.position?.newValue})
});
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function restore(){player?.removeAttribute('data-anicue');if(host)host.hidden=true;last=''}
function position(){
 const w=box.offsetWidth,h=box.offsetHeight;
 const x=clamp(width*pos.x/100,w/2+3,width-w/2-3),y=clamp(height*pos.y/100,h/2+3,height-h/2-3);
 host.style.left=x+'px';host.style.top=y+'px'
}
function save(){chrome.storage.local.set({position:pos}).catch(()=>restore())}
function attach(){
 const root=document.querySelector('#movie_player');
 if(root===player&&host?.isConnected&&location.pathname==='/watch'){schedule();return}
 restore();observer?.disconnect();resize?.disconnect();host?.remove();player=root;drag=null;
 if(!root||location.pathname!='/watch')return;
 host=document.createElement('div');
 host.style.cssText='position:absolute;transform:translate(-50%,-50%);width:max-content;max-width:94%;z-index:48;pointer-events:none';
 host.hidden=true;box=document.createElement('div');
 box.style.cssText='cursor:grab;user-select:none;touch-action:none;pointer-events:auto;box-sizing:border-box';
 box.tabIndex=0;box.title='Drag captions or use arrow keys. Double-click to reset.';
 host.attachShadow({mode:'closed'}).append(box);root.append(host);
 box.onpointerdown=e=>{
  if(e.button!==0)return;
  e.stopPropagation();box.setPointerCapture(e.pointerId);
  const r=host.getBoundingClientRect();
  drag={x:e.clientX-r.x-r.width/2,y:e.clientY-r.y-r.height/2};box.style.cursor='grabbing'
 };
 box.onpointermove=e=>{
  if(!drag)return;
  const r=root.getBoundingClientRect();
  pos={x:clamp((e.clientX-r.left-drag.x)*100/r.width,0,100),y:clamp((e.clientY-r.top-drag.y)*100/r.height,0,100)};
  position()
 };
 box.onlostpointercapture=()=>{if(drag){drag=null;box.style.cursor='grab';save();schedule()}};
 for(const event of ['click','mousedown','mouseup','pointerup'])box.addEventListener(event,e=>e.stopPropagation());
 box.ondblclick=e=>{e.stopPropagation();pos={x:50,y:82};position();save()};
 box.onkeydown=e=>{
  const dir={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(!dir)return;
  e.preventDefault();e.stopPropagation();pos={x:clamp(pos.x+dir[0],0,100),y:clamp(pos.y+dir[1],0,100)};position();save()
 };
 observer=new MutationObserver(changes=>{
  if(!host.isConnected){attach();return}
  if(changes.some(m=>m.target===root||m.target.parentElement?.closest('.ytp-caption-window-container,.caption-window,.ytp-subtitles-button')||m.target.closest?.('.ytp-caption-window-container,.caption-window,.ytp-subtitles-button')||[...m.addedNodes,...m.removedNodes].some(n=>n.matches?.('.ytp-caption-window-container,.caption-window'))))schedule()
 });
 observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','aria-pressed','lang']});
 resize=new ResizeObserver(()=>{dirty=true;schedule()});resize.observe(root);dirty=true;schedule()
}
function update(){
 frame=0;
 try{
 if(!player||!host?.isConnected||location.pathname!='/watch'||player.classList.contains('ad-showing')||player.querySelector('.ytp-subtitles-button[aria-pressed=false]'))return restore();
 let str='';
 for(const sel of ['.ytp-caption-segment','.caption-visual-line','.ytp-caption-window-container .captions-text','.ytp-caption-window-container']){
 str=Array.from(player.querySelectorAll(sel),n=>n.textContent).join(' ').trim();if(str)break
 }
 if(!str){if(!drag)restore();return}
 const lang=languageOf(str,player.querySelector('.ytp-caption-segment[lang],.caption-window[lang],.ytp-caption-window-container [lang]')?.lang);
 if(str===last&&!dirty&&lastLang===lang)return;
 lastLang=lang;
 const font=validFont(rules[lang])?rules[lang]:style.font;
 if(activeFont!==font){
  activeFont=font;
  loadFace(font).then(()=>{if(activeFont===font){dirty=true;schedule()}}).catch(()=>{});
 }
 width=player.clientWidth;height=player.clientHeight;if(!width||!height)return restore();
 host.hidden=false;let px=Math.max(14,style.size*width/1000);
 render(box,str,{...style,font},px);
 for(let i=0;i<3&&box.offsetHeight>height*.75;i++){
 px=Math.max(12,px*.72*height/box.offsetHeight);box.style.fontSize=px+'px'
 }
 if(box.offsetHeight>height||!box.offsetWidth)return restore();
 position();last=str;dirty=false;player.setAttribute('data-anicue','')
 }catch{restore()}
}
document.addEventListener('yt-navigate-finish',attach);
document.addEventListener('loadedmetadata',attach,true);
document.addEventListener('fullscreenchange',attach);
window.addEventListener('pageshow',attach);
attach();
const watcher=new MutationObserver(()=>{if(location.pathname==='/watch'&&(!host?.isConnected||!player?.isConnected))attach()});
watcher.observe(document.documentElement,{childList:true,subtree:true});
})();
