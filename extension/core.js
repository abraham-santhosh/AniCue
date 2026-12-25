const fonts=['Arial','Georgia','Trebuchet MS','Impact','Courier New','Verdana'];
fonts.push('Calibri','Cambria','Candara','Comic Sans MS','Consolas','Garamond','Segoe UI','Tahoma','Times New Roman','Arial Black');
const themes=[
 ['Ink',0,'#ffffff','#ffd275'],['Sakura',2,'#fff2f8','#ff99be'],['Arcade',4,'#a4fbff','#62ffd0'],['Cinema',1,'#ffe68a','#ffffff'],['Impact',3,'#ffffff','#ff795b'],['Frost',5,'#ebf5ff','#89bcff']
];
const defaults={theme:themes[0],size:32,dual:true,contrast:true,move:true,mood:true,voices:true,punch:true};
function valid(t){return Array.isArray(t)&&t.length===4&&typeof t[0]==='string'&&t[0].length<=30&&Number.isInteger(t[1])&&fonts[t[1]]&&t.slice(2).every(c=>/^#[0-9a-f]{6}$/i.test(c))}
function draw(el,c,p){
 const [name,f,base,accent]=p.theme;
 const mood=p.mood?c.emotion:'';
 let color=base;
 if(p.voices&&c.speaker){
 let h=0;for(const ch of c.speaker)h=(31*h+ch.charCodeAt(0))%360;
 color='hsl('+h+' 95% 79%)';
 }
 Object.assign(el.style,{fontFamily:fonts[f]+',sans-serif',color,fontStyle:['sad','whisper'].includes(mood)?'italic':'normal',fontWeight:mood==='angry'?900:700,lineHeight:'1.24',textAlign:'center',whiteSpace:'pre-line',overflowWrap:'anywhere'});
 el.replaceChildren();
 if(c.translation&&p.order){
  function addPair(parent,en,ja){
   const source=document.createElement('div'),target=document.createElement('div');
   source.textContent=en;target.textContent=ja;target.lang='ja';
   target.style.color=accent;target.style.fontFamily='"Yu Gothic","Meiryo",sans-serif';
   const top=p.order==='above'?target:source,bottom=top===source?target:source;
   top.style.fontSize='.78em';parent.append(top,bottom)
  }
  if(Array.isArray(c.pairs)&&c.pairs.length&&p.paired){
   const wrap=document.createElement('div');
   wrap.style.cssText='display:flex;flex-wrap:wrap;gap:.26em .55em;align-items:end;justify-content:center';
   for(const [en,ja] of c.pairs){
    const part=document.createElement('div');part.style.maxWidth='100%';addPair(part,en,ja);wrap.append(part)
   }
   el.append(wrap)
  }else addPair(el,c.text,c.translation);
  return
 }
 const words=c.text.split(/(\s+)/);
 const key=c.focus||(/!/.test(c.text)?words.filter(w=>w.trim()).at(-1):'');
 for(const w of words){
 if(p.punch&&key&&w.toLowerCase().includes(key.toLowerCase())){
 const b=document.createElement('strong');b.textContent=w;b.style.color=mood==='angry'?'#ff795f':accent;b.style.fontSize=mood==='excited'?'1.32em':'1.16em';el.append(b);
 }else el.append(w);
 }
 if(p.dual&&c.translation){const s=document.createElement('div');s.textContent=c.translation;s.style.fontSize='.76em';el.append(s)}
}
function parse(src){
 const secs=s=>s.replace(',','.').split(':').reduce((a,b)=>60*a+Number(b),0);
 const rows=src.trim().startsWith('[')?JSON.parse(src):src.replace(/\r/g,'').split(/\n\s*\n/).flatMap(block=>{
 const lines=block.split('\n'),i=lines.findIndex(l=>l.includes('-->'));if(i<0)return [];
 const [a,b]=lines[i].split(/\s*-->\s*/);
 const text=lines.slice(i+1).join('\n').replace(/<[^>]+>/g,'').trim();
 return [{start:secs(a),end:secs(b.split(' ')[0]),text,speaker:text.match(/^([^:\n]{1,24}):/)?.[1]}];
 });
 if(!rows.length||rows.some(c=>!c||!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start||typeof c.text!=='string'||['translation','focus','emotion','speaker'].some(k=>c[k]!=null&&typeof c[k]!=='string')))throw Error('Invalid subtitle track');
 return rows.sort((a,b)=>a.start-b.start)
}
