$('generate').onclick=async()=>{
 const prompt=$('prompt').value.trim();if(!prompt)return say('Describe your theme first.');
 try{
  if(!await chrome.permissions.request({origins:['http://127.0.0.1/*']}))return say('Allow local access for theme generation.');
  $('generate').disabled=true;say('Designing… Keep the popup open.');
  const r=await fetch('http://127.0.0.1:8765/theme',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt})});
  if(!r.ok)throw Error();
  const theme=await r.json();
  const match=fonts.findIndex(f=>prompt.toLowerCase().includes(f.toLowerCase())&&!(f==='Arial'&&/arial black/i.test(prompt)));
  if(match>=0)theme[1]=match;
  useTheme(theme)
 }catch{say('Start the GitHub helper and Ollama, then retry.')}finally{$('generate').disabled=false}
}
