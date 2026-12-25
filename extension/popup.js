const $=id=>document.getElementById(id), say=t=>$('msg').textContent=t;
let s={...base}, saved=[], selected=-1, pos={x:50,y:82},pending,armed=false;
function commit(){
 clearTimeout(pending);pending=null;
 chrome.storage.local.set({style:s,saved,selected}).catch(e=>say(e.message))
}
function preview(){
 render($('line'),'We leave at dawn.',s,Math.min(27,s.size*.59),true)
}
function change(){
 armed=false;$('del').textContent='Delete';preview();say('');
 clearTimeout(pending);pending=setTimeout(commit,110)
}
window.addEventListener('pagehide',()=>{if(pending)commit()});
const sliders=[
 ['sizeRow','size','Size',' px'],['type','weight','Weight','',100],['type','spacing','Letters',' px'],['type','words','Words',' px'],['type','leading','Line height','%'],
 ['effects','stroke','Outline',' px'],['effects','shadow','Shadow',' px'],['effects','opacity','Opacity','%'],['effects','radius','Corners',' px'],
 ['coords','x','Horizontal','%'],['coords','y','Vertical','%']
];
function syncPosition(){
 for(const k of ['x','y']){$(k).value=Math.round(pos[k]);$(k+'Value').value=$(k).value+'%'}
}
function show(){
 armed=false;$('del').textContent='Delete';$('edit').disabled=$('del').disabled=selected<0;
 $('themes').replaceChildren();
 for(const [i,t] of [...presets,...saved].entries()){
  const idx=i-presets.length,b=document.createElement('button');
  b.textContent=t.name;b.title=t.name;b.style.fontFamily=fonts[t.style.font]+',sans-serif';
  b.style.color=t.style.accent;
  if(parseInt(t.style.accent.slice(1,3),16)+parseInt(t.style.accent.slice(3,5),16)+parseInt(t.style.accent.slice(5),16)<340)b.style.color='#fff';
  if(idx>=0?selected===idx:selected<0&&s.font===t.style.font&&s.text===t.style.text&&s.accent===t.style.accent)b.className='chosen';
  b.onclick=()=>{selected=idx<0?-1:idx;s=idx<0?{...s,font:t.style.font,text:t.style.text,accent:t.style.accent}:{...t.style};$('name').value=idx<0?'':t.name;show();commit();say('')};
  $('themes').append(b)
 }
 for(const k in base){
  if(typeof base[k]==='boolean')$(k).checked=s[k];else $(k).value=s[k]
 }
 for(const [,k,,unit] of sliders)if(k in s)$(k+'Value').value=s[k]+unit;
 syncPosition();preview()
}
function useTheme(raw){
 const t=decode(raw);s=Array.isArray(raw)?{...s,font:t.style.font,text:t.style.text,accent:t.style.accent}:t.style;
 selected=-1;$('name').value=t.name;show();commit();say('Applied. Save new to keep a copy.')
}
function storeTheme(edit){
 const name=$('name').value.trim();
 if(!name)return say('Enter a name for this theme.');
 if([...presets,...saved].some((v,i)=>v.name.toLowerCase()===name.toLowerCase()&&(!edit||i!==selected+presets.length)))return say('Choose a different name.');
 const t={name,style:{...s}};
 if(edit)saved[selected]=t;else{saved.unshift(t);selected=0}
 show();commit();say('Saved '+name)
}
async function init(){
 const d=await chrome.storage.local.get(['prefs','custom','style','saved','selected','position']);
 s=d.style?clean(d.style):legacy(d);
 for(const item of (d.saved||d.custom||[])){try{saved.push(decode(item))}catch{}}
 selected=saved[d.selected]?d.selected:-1;pos=d.position||pos;
 $('name').value=saved[selected]?.name||'';
 fonts.forEach((f,i)=>$('font').add(new Option(f,i)));
 for(const [parent,k,title,unit,step] of sliders){
  const label=document.createElement('label');label.className='range';
  const span=document.createElement('span');span.textContent=title;
  const input=document.createElement('input'),output=document.createElement('output');
  const [min,max]=ranges[k]||[0,100];
  Object.assign(input,{id:k,type:'range',min,max,step:step||1});output.id=k+'Value';
  label.append(span,input,output);$(parent).append(label);
  if(parent==='coords')input.oninput=()=>{pos[k]=+input.value;syncPosition();chrome.storage.local.set({position:pos})}
 }
 for(const k in base){
  const el=$(k);el.oninput=()=>{
   s[k]=typeof base[k]==='boolean'?el.checked:typeof base[k]==='number'?+el.value:el.value;
   const slider=sliders.find(a=>a[1]===k);if(slider)$(k+'Value').value=s[k]+slider[3];
   change()
  };el.onchange=commit
 }
 $('save').onclick=()=>storeTheme(false);$('edit').onclick=()=>storeTheme(true);
 $('del').onclick=()=>{
  if(!armed){armed=true;$('del').textContent='Confirm';return say('Delete '+saved[selected].name+'? Click Confirm.')}
  saved.splice(selected,1);selected=-1;$('name').value='';show();commit();say('Deleted. Current appearance kept.')
 };
 $('center').onclick=()=>{pos={x:50,y:82};syncPosition();chrome.storage.local.set({position:pos})};
 $('reset').onclick=()=>{s={...base};selected=-1;$('name').value='';$('center').click();show();commit();say('Defaults restored. Saved themes kept.')};
 $('export').onclick=()=>{
  const t={version:2,name:$('name').value.trim()||'My theme',style:s};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(t,null,2)],{type:'application/json'}));a.download='AniCue-theme.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 };
 $('import').onclick=()=>$('file').click();
 $('file').onchange=async()=>{try{const f=$('file').files[0];if(!f||f.size>32768)throw Error();useTheme(JSON.parse(await f.text()))}catch{say('Choose a valid AniCue JSON theme under 32 KB.')}finally{$('file').value=''}};
 for(const d of document.querySelectorAll('details'))d.ontoggle=()=>{if(d.open)for(const other of document.querySelectorAll('details'))if(d!==other)other.open=false};
 chrome.storage.onChanged.addListener(d=>{if(d.position?.newValue){pos=d.position.newValue;syncPosition()}});
 show()
}
init().catch(e=>say(e.message))
