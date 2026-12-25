// Numeric IDs preserve the original sixteen system choices. Other IDs are stable slugs or file hashes.
const packaged=new Map(catalog.map(([name,id])=>[id,name]));
const customId=id=>typeof id==='string'&&/^user-[0-9a-f]{64}$/.test(id);
const validFont=id=>Number.isInteger(id)&&id>=0&&id<fonts.length||packaged.has(id)||customId(id);
const loaded=new Map();
function family(id){return typeof id==='number'?fonts[id]:'AniCue-'+id}
function loadFace(id){
 if(typeof id==='number')return Promise.resolve();
 if(loaded.has(id))return loaded.get(id);
 const request=(async()=>{
  let bytes;
  if(customId(id)){
   const data=(await chrome.storage.local.get(id))[id];
   if(!data)throw Error('Import this font first.');
   bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  }else{
   if(!packaged.has(id))throw Error('Unknown font');
   const response=await fetch(chrome.runtime.getURL('fonts/'+id+'.woff2'));
   if(!response.ok)throw Error('Missing font');
   bytes=await response.arrayBuffer();
  }
  const face=await new FontFace(family(id),bytes).load();
  document.fonts.add(face);return face;
 })();
 loaded.set(id,request);
 request.catch(()=>loaded.delete(id));
 return request
}
const languages=[
 ['ml','Malayalam','നാളെ നമുക്ക് പോകാം'],['ja','Japanese','夜明けに出発する。'],
 ['ko','Korean','새벽에 떠나요'],['hi','Hindi','हम सुबह निकलेंगे'],['ta','Tamil','விடியலில் கிளம்புவோம்'],
 ['en','English','We leave at dawn.'],['ar','Arabic','سنغادر عند الفجر'],['zh','Chinese','我们黎明出发。']
];
const scripts={ml:/\p{Script=Malayalam}/u,ja:/[\p{Script=Hiragana}\p{Script=Katakana}]/u,ko:/\p{Script=Hangul}/u,hi:/\p{Script=Devanagari}/u,ta:/\p{Script=Tamil}/u,ar:/\p{Script=Arabic}/u,zh:/\p{Script=Han}/u,en:/\p{Script=Latin}/u};
function languageOf(text,lang=''){
 const code=lang.toLowerCase().split('-')[0];
 if(Object.hasOwn(scripts,code)&&(scripts[code].test(text)||code==='ja'&&scripts.zh.test(text)))return code;
 return Object.keys(scripts).find(k=>scripts[k].test(text))
}
