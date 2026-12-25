let mine={},rules={},target='',group='all',personal=false;
const labelOf=id=>typeof id==='number'?fonts[id]:packaged.get(id)||mine[id]||'Missing font';
const sampleFor=id=>/malayalam|manjari/.test(id)?'ml':/devanagari|^hind$/.test(id)?'hi':/tamil|mukta-malar/.test(id)?'ta':'';
const sampleText=code=>languages.find(a=>a[0]===code)?.[2]||languages[5][2];
function updateLabels(){
 $('font').textContent=labelOf(s.font);
 $('second').textContent=s.gradient?'End':'Accent';
 $('accent').hidden=s.gradient;$('end').hidden=!s.gradient;
 const id=rules[$('lang').value];
 $('override').textContent=validFont(id)?labelOf(id):'Main font';
 $('clearRule').disabled=!validFont(id);
}
function choose(id){
 if(target){
  rules[target]=id;chrome.storage.local.set({languageFonts:rules})
 }else{s.font=id;commit()}
 $('picker').close();show();
}
const visible=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  const b=entry.target;
  visible.unobserve(b);
  loadFace(b.face).then(()=>{const code=sampleFor(b.face);if(code&&b.isConnected&&!b.dataset.preview){b.dataset.preview='1';b.textContent+=' · '+sampleText(code).split(' ')[0]}}).catch(()=>{b.title='Font unavailable'})
 }
});
function listFonts(){
 const query=$('search').value.trim().toLowerCase();
 const rows=[...Object.keys(mine),...packaged.keys(),...fonts.keys()];
 const list=$('fontList');visible.disconnect();list.replaceChildren();list.scrollTop=0;
 for(const tab of $('filters').children)tab.classList.toggle('chosen',tab.dataset.group===group);
 for(const id of rows){
  const type=customId(id)?'mine':packaged.has(id)?'bundle':'system';
  if(group!=='all'&&group!==type)continue;
  const name=labelOf(id);
  if(!name.toLowerCase().includes(query))continue;
  const row=document.createElement('div');row.className='row';
  const b=document.createElement('button');b.textContent=name;b.face=id;
  const script={ml:'Malayalam',ta:'Tamil',hi:'Hindi'}[sampleFor(id)];if(script)b.title=script+' script';
  b.style.fontFamily='"'+family(id)+'",sans-serif';
  if(id===(target?rules[target]:s.font))b.className='chosen';
  b.onclick=()=>choose(id);row.append(b);
  if(type==='mine'){
   const del=document.createElement('button');del.textContent='Remove';del.className='remove';
   del.onclick=async()=>{
    if(del.textContent==='Remove'){del.textContent='Confirm';return}
    const next={...mine};delete next[id];
    for(const lang in rules)if(rules[lang]===id)delete rules[lang];
    if(s.font===id)s.font=0;
    for(const theme of saved)if(theme.style.font===id)theme.style.font=0;
    await chrome.storage.local.set({mine:next,languageFonts:rules,style:s,saved});
    await chrome.storage.local.remove(id);mine=next;
    if(loaded.has(id)){document.fonts.delete(await loaded.get(id));loaded.delete(id)}
    show();listFonts()
   };
   row.append(del)
  }else if(type==='system'){
   const tag=document.createElement('small');tag.textContent='System';row.append(tag)
  }
  list.append(row);visible.observe(b)
 }
 if(!list.childElementCount)list.textContent='No matching fonts.';
 $('notice').textContent=group==='mine'?'Removing a font resets affected themes to Arial and clears its language rules.':group==='system'?'System fonts depend on your device.':'TTF, OTF or WOFF2 · Up to 5 MB per font';
}
function openPicker(code){
 target=code;group='all';$('search').value='';
 $('heading').textContent=code?languages.find(a=>a[0]===code)[1]+' font':'Fonts · '+packaged.size+' included';
 $('picker').showModal();listFonts();$('search').focus()
}
async function importFont(){
 const file=$('fontFile').files[0];if(!file)return;
 $('fontFile').value='';
 try{
  if(file.size>5*1024*1024)throw Error('Use a font under 5 MB.');
  const bytes=await file.arrayBuffer();
  if(!/\.(ttf|otf|woff2)$/i.test(file.name)||![0x10000,0x4f54544f,0x774f4632].includes(new DataView(bytes).getUint32(0)))throw Error('Choose a valid TTF, OTF or WOFF2 file.');
  await new FontFace('AniCueTest',bytes).load();
  const id='user-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  const next={...mine,[id]:file.name.replace(/\.[^.]+$/,'').slice(0,65)};
  let data='';for(let i=0;i<bytes.byteLength;i+=16384)data+=String.fromCharCode(...new Uint8Array(bytes,i,Math.min(16384,bytes.byteLength-i)));
  await chrome.storage.local.set({mine:next,[id]:btoa(data)});mine=next;choose(id)
 }catch(e){$('notice').textContent=/quota/i.test(e.message)?'Storage full. Remove a font under Mine first.':'Import failed. Use a valid TTF, OTF or WOFF2 under 5 MB.'}
}
function initPicker(d){
 mine=d.mine||{};rules=d.languageFonts||{};
 for(const [code,name] of languages)$('lang').add(new Option(name,code));
 $('lang').onchange=preview;
 $('override').onclick=()=>openPicker($('lang').value);
 $('clearRule').onclick=()=>{delete rules[$('lang').value];chrome.storage.local.set({languageFonts:rules});preview()};
 $('font').onclick=()=>openPicker('');
 $('close').onclick=()=>$('picker').close();
 $('search').oninput=listFonts;
 for(const tab of $('filters').children)tab.onclick=()=>{group=tab.dataset.group;listFonts()};
 $('upload').onclick=()=>$('fontFile').click();
 $('fontFile').onchange=importFont;
 $('mine').onclick=()=>{personal=!personal;show();if(personal&&!saved.length)$('studio').open=true};
}
