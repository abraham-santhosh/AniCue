const fonts=['Arial','Georgia','Trebuchet MS','Impact','Courier New','Verdana'];
fonts.push('Calibri','Cambria','Candara','Comic Sans MS','Consolas','Garamond','Segoe UI','Tahoma','Times New Roman','Arial Black','Yu Gothic','Meiryo','Malgun Gothic','Microsoft YaHei','Nirmala UI','Mangal','Leelawadee UI','Arial Unicode MS');
const themes=[
 ['Ink',0,'#ffffff','#ffd275'],['Sakura',2,'#fff2f8','#ff99be'],['Arcade',4,'#a4fbff','#62ffd0'],['Cinema',1,'#ffe68a','#ffffff'],['Impact',3,'#ffffff','#ff795b'],['Frost',5,'#ebf5ff','#89bcff']
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const base={font:0,text:'#ffffff',accent:'#ffd275',size:32,weight:700,italic:false,underline:false,spacing:0,words:0,leading:125,stroke:2,edge:'#141224',shadow:3,bg:'#10121e',opacity:0,radius:8,gradient:false,end:"#ffb4f1"};
const ranges={font:[0,fonts.length-1],size:[16,60],weight:[300,900],spacing:[-1,6],words:[0,16],leading:[100,180],stroke:[0,6],shadow:[0,16],opacity:[0,100],radius:[0,32]};
function clean(v,strict=false){
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid style');
 const out={...base};
 for(const k in out){
  if(!(k in v))continue;
  const x=v[k],r=ranges[k];
  if(k==="font"?validFont(x):r?Number.isInteger(x)&&x>=r[0]&&x<=r[1]:typeof base[k]==='boolean'?typeof x==='boolean':typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x))out[k]=x;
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
for(const [name,font,text,accent,stroke,shadow,spacing,plate,italic] of [
 ['Sunflare','bangers','fff5ad','ff7729',3,5,1,0,true],
 ['Neon Tokyo','orbitron','53fff5','ff83ef',1,7,1,54],
 ['Manga','anton','ffffff','ffe341',4,2,1,0,true],
 ['Moonlit','cinzel','e5edff','989eff',1,6,2,24],
 ['Jellybean','fredoka','fff4fe','ff92c1',2,4,1,62],
 ['Scoreboard','teko','d9ff89','ffffff',1,0,2,88],
 ['Firefly','caveat','ffed88','ffffff',1,5,1,40],
 ['Pixel Quest','press-start-2p','7cffe0','ffdd75',2,0,0,88],
 ['Storybook','lora','fff3db','ffc5aa',1,4,0,65,true],
 ['Vaporwave','righteous','ffb1ea','76eaff',2,6,1,0],
 ['Noir','oswald','ffffff','cccccc',0,0,2,94],
 ['Cherry Pop','chewy','ffdfec','ff647d',3,5,1,0],
 ['Blueprint','space-mono','dcfaff','6cbeff',1,1,0,83],
 ['Retro Reel','abril-fatface','ffefb6','fca17d',1,4,0,50],
 ['Daybreak','poppins','ffffff','ffa868',2,3,0,0],
 ['Thunder','black-ops-one','ffe558','ffffff',3,6,0,0],
 ['Mint Tea','quicksand','e6fff3','6cffbe',1,3,1,77],
 ['Ink Brush','permanent-marker','ffffff','ff7070',2,2,0,0],
 ['Rose Gold','playfair-display','ffefde','ffaaa2',1,5,1,58],
 ['Afterglow','montserrat','fff4ce','ee91ff',2,6,0,0,true],
 ['Ocean','comfortaa','f1ffff','69dcff',2,5,0,55],
 ['Terminal','fira-code','9aff95','ffffff',0,0,0,96],
 ['Rush','bebas-neue','ffeedc','ff633c',2,4,2,0,true],
 ['Midnight','space-grotesk','fcfbff','b9abff',0,3,0,91]
]){
 const color='#'+accent;
 presets.push(decode({name,style:{font,text:'#'+text,accent:color,end:color,stroke,shadow,spacing,opacity:plate,italic:!!italic,gradient:['Sunflare','Neon Tokyo','Moonlit','Vaporwave','Firefly','Afterglow','Ocean','Rose Gold'].includes(name)}}))
}
function render(el,str,s,px,preview=false){
 const ratio=px/32;
 Object.assign(el.style,{fontFamily:'"'+family(s.font)+'", sans-serif',fontSize:px+'px',fontWeight:s.weight,fontStyle:s.italic?'italic':'normal',textDecoration:s.underline?'underline':'none',color:s.text,letterSpacing:s.spacing*ratio+'px',wordSpacing:s.words*ratio+'px',lineHeight:s.leading/100,textAlign:'center',whiteSpace:'pre-line',overflowWrap:'anywhere',padding:'.1em .32em',background:s.bg+Math.round(255*s.opacity/100).toString(16).padStart(2,'0'),borderRadius:s.radius*ratio+'px',webkitTextStroke:(2*s.stroke*ratio)+'px '+s.edge,paintOrder:'stroke fill',textShadow:s.shadow?'0 .06em '+s.shadow*ratio+'px #000c':'none'});
 el.replaceChildren();
 if(s.gradient){
  const ink=document.createElement('span');
  ink.textContent=str;
  const under=ink.cloneNode(true);
  under.setAttribute('aria-hidden','true');
  el.style.display='grid';under.style.gridArea='1 / 1';
  Object.assign(ink.style,{gridArea:'1 / 1',webkitTextStroke:'0',padding:'0 .18em',margin:'0 -.18em'});
  Object.assign(ink.style,{backgroundImage:'linear-gradient(100deg,'+s.text+','+s.end+')',backgroundClip:'text',webkitTextFillColor:'transparent',textShadow:'none',boxDecorationBreak:'clone'});
  el.append(under,ink);return
 }
 el.style.display='block';
 const m=(preview||str.includes('!'))&&str.match(/\S+\s*$/);
 if(m){const strong=document.createElement('span');strong.textContent=m[0];strong.style.color=s.accent;el.append(str.slice(0,m.index),strong)}
 else el.textContent=str
}
function legacy(data){
 try{return {...decode(data.prefs.theme).style,size:clamp(+data.prefs.size||32,16,60)}}catch{return {...base}}
}
