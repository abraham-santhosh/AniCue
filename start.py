import os, shutil, subprocess, time, json, urllib.request, sys, re, socket
from http.server import BaseHTTPRequestHandler,HTTPServer
def request(route,data=None):
    with urllib.request.urlopen('http://127.0.0.1:11434/api/'+route,None if data is None else json.dumps(data).encode(),timeout=240 if route=='generate' else 5) as f:
        return json.load(f)
def models():
    return [x['name'] for x in request('tags')['models']]
def choose(names):
    names=[n for n in names if not re.search('embed|bge-|rerank|cloud|nomic|bert',n,re.I)]
    return sorted(names,key=lambda n:(n!='qwen2.5:7b',not n.startswith(('qwen','llama','gemma','mistral','phi')),n))
def theme(prompt):
    r=request('generate',dict(model=model,stream=False,format='json',prompt='Return only a JSON object with keys name (short string), font (integer: 0 Arial, 1 Georgia, 2 Trebuchet, 3 Impact, 4 Courier, 5 Verdana), text (bright #RRGGBB hex color), accent (different bright #RRGGBB hex color). Design subtitles for a dark background. Style request: '+prompt))
    obj=json.loads(r['response'])
    if isinstance(obj,dict) and 'theme' in obj: obj=obj['theme']
    if isinstance(obj,dict):obj=[obj['name'],obj['font'],obj['text'],obj['accent']]
    if not isinstance(obj,list) or len(obj)!=4:raise ValueError('Unexpected model output')
    name,font,a,b=obj
    if not all(re.fullmatch('#[0-9a-fA-F]{6}',c) for c in (a,b)):raise ValueError('Invalid colors')
    return [str(name)[:28],int(font) if str(font) in list('012345') else 0,a,b]
class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path!='/theme' or not self.headers.get('Origin','').startswith('chrome-extension://') or self.headers.get_content_type()!='application/json':return self.send_error(403)
        try:
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=8192:return self.send_error(400)
            out=json.dumps(theme(json.loads(self.rfile.read(size))['prompt'])).encode()
        except Exception as e:
            print('Generation failed:',e)
            return self.send_error(502)
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(out)))
        self.end_headers()
        self.wfile.write(out)
def main():
    global model
    print('Checking local Ollama...')
    try:names=models()
    except OSError:
        exe=shutil.which('ollama') or os.path.expandvars(r'%LOCALAPPDATA%\Programs\Ollama\ollama.exe')
        if not os.path.isfile(exe):raise RuntimeError('Open Ollama from Start, then retry.')
        subprocess.Popen([exe,'serve'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        for _ in range(20):
            time.sleep(1)
            try:names=models();break
            except OSError:pass
        else:raise RuntimeError('Ollama did not respond on port 11434. Open Ollama and retry.')
    print('Installed:',', '.join(names) or 'none')
    with HTTPServer(('127.0.0.1',8765),Handler) as server:
        for model in choose(names):
            print('Testing',model,'... first load may take a few minutes.')
            try:print('Test theme:',theme('white with pink accent'));break
            except Exception as e:print('Model failed:',e)
        else:raise RuntimeError('No compatible local model passed. Try ollama pull qwen2.5:3b in Command Prompt and run this again.')
        print('READY - Open AniCue > Theme studio > Generate. Keep this window open. Ctrl+C stops the helper.')
        server.serve_forever()
if __name__=='__main__':
    try:main()
    except KeyboardInterrupt:pass
    except Exception as e:print('Setup failed:',e,'\nIf port 8765 is in use, close any previous AniCue helper and retry.')
