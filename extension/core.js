const fonts=['Arial','Georgia','Trebuchet MS','Impact','Courier New','Verdana'];
fonts.push('Calibri','Cambria','Candara','Comic Sans MS','Consolas','Garamond','Segoe UI','Tahoma','Times New Roman','Arial Black');
const themes=[
 ['Ink',0,'#ffffff','#ffd275'],['Sakura',2,'#fff2f8','#ff99be'],['Arcade',4,'#a4fbff','#62ffd0'],['Cinema',1,'#ffe68a','#ffffff'],['Impact',3,'#ffffff','#ff795b'],['Frost',5,'#ebf5ff','#89bcff']
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const base={font:0,text:'#ffffff',accent:'#ffd275',size:32,weight:700,italic:false,underline:false,spacing:0,words:0,leading:125,stroke:2,edge:'#141224',shadow:3,bg:'#10121e',opacity:0,radius:8};
const ranges={font:[0,fonts.length-1],size:[16,60],weight:[300,900],spacing:[-1,6],words:[0,16],leading:[100,180],stroke:[0,6],shadow:[0,16],opacity:[0,100],radius:[0,32]};
function clean(v,strict=false){
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid style');
 const out={...base};
 for(const k in out){
  if(!(k in v))continue;
  const x=v[k],r=ranges[k];
  if(r?Number.isInteger(x)&&x>=r[0]&&x<=r[1]:typeof base[k]==='boolean'?typeof x==='boolean':typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x))out[k]=x;
  else if(strict)throw Error('Invalid '+k)
 }
 return out
}
function decode(v){
 if(Array.isArray(v)&&v.length===4)v={name:v[0],style:{font:v[1],text:v[2],accent:v[3]}};
 if(typeof v?.name!=='string'||!v.name.trim()||v.name.length>30||!v.style||!['font','text','accent'].every(k=>k in v.style))throw Error('Choose an AniCue theme file.');
 return {name:v.name.trim(),style:clean(v.style,true)}
}
const presets=themes.map(decode);
function render(el,str,s,px,preview=false){
 const ratio=px/32;
 Object.assign(el.style,{fontFamily:'"'+fonts[s.font]+'", sans-serif',fontSize:px+'px',fontWeight:s.weight,fontStyle:s.italic?'italic':'normal',textDecoration:s.underline?'underline':'none',color:s.text,letterSpacing:s.spacing*ratio+'px',wordSpacing:s.words*ratio+'px',lineHeight:s.leading/100,textAlign:'center',whiteSpace:'pre-line',overflowWrap:'anywhere',padding:'.1em .32em',background:s.bg+Math.round(255*s.opacity/100).toString(16).padStart(2,'0'),borderRadius:s.radius*ratio+'px',webkitTextStroke:(2*s.stroke*ratio)+'px '+s.edge,paintOrder:'stroke fill',textShadow:s.shadow?'0 .06em '+s.shadow*ratio+'px #000c':'none'});
 el.replaceChildren();
 const m=(preview||str.includes('!'))&&str.match(/\S+\s*$/);
 if(m){const strong=document.createElement('span');strong.textContent=m[0];strong.style.color=s.accent;el.append(str.slice(0,m.index),strong)}
 else el.textContent=str
}
function legacy(data){
 try{return {...decode(data.prefs.theme).style,size:clamp(+data.prefs.size||32,16,60)}}catch{return {...base}}
}
