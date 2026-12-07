import {publicServiceWorker} from './service-worker.js';
import http from 'node:http';
import { mkdirSync,readFileSync,realpathSync,statSync } from 'node:fs';
import { resolve,extname,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { openStore,reject } from './store.js';
const root=realpathSync(fileURLToPath(new URL('../frontend/public/',import.meta.url)));
const worker=publicServiceWorker(root);
const port=Number(process.env.PORT||4173);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('PORT must be an integer from 1024 through 65535.');
const dir=resolve(process.env.GROVE_DATA_DIR||resolve(process.env.LOCALAPPDATA||homedir(),'StudyGrove'));
mkdirSync(dir,{recursive:true,mode:0o700});
const store=openStore(resolve(dir,'grove.sqlite'));
const host='127.0.0.1:'+port;
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.open-meteo.com; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
 try {
   if(req.headers.host!==host) reject('Invalid host.',403);
   const path=new URL(req.url,'http://'+host).pathname;
   if(path==='/sw.js'){
     if(req.method!=='GET')reject('Method denied.',405);
     res.setHeader('Content-Type','text/javascript; charset=utf-8');
     res.end(worker);return;
   }
   if(path==='/health'){
     if(req.method!=='GET')reject('Method denied.',405);
     res.setHeader('Content-Type','text/plain; charset=utf-8');res.end('ok');return;
   }
   if(path==='/api/state'){
     if(req.headers['sec-fetch-site'] && !['same-origin','none'].includes(req.headers['sec-fetch-site'])) reject('Origin denied.',403);
     if(!['GET','POST'].includes(req.method)) reject('Method denied.',405);
     let data;
     if(req.method==='POST'){
       if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json') reject('Request denied.',403);
       const chunks=[];let size=0;
       for await(const chunk of req){size+=chunk.length;if(size>65536) reject('Request too large.',413);chunks.push(chunk);}
       try{data=JSON.parse(Buffer.concat(chunks).toString());}catch{reject('Invalid JSON.');}
     }
     const cookie=req.headers.cookie?.match(/(?:^|; )grove=([a-f0-9]{64})(?:;|$)/)?.[1];
     const session=store.guest(cookie);
     if(session.token) res.setHeader('Set-Cookie','grove='+session.token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000');
     res.setHeader('Content-Type','application/json');
     res.end(JSON.stringify(req.method==='POST'?store.mutate(session.owner,data):store.state(session.owner)));return;
   }
   if(req.method!=='GET') reject('Method denied.',405);
   let decoded;
   try {decoded=decodeURIComponent(path==='/'?'/index.html':path);} catch {reject('Invalid path.');}
   const file=resolve(root,'.'+decoded);
   if(!file.startsWith(root+sep)||!types[extname(file)]||!statSync(file,{throwIfNoEntry:false})?.isFile()) reject('Not found.',404);
   const resolved=realpathSync(file);
   if(!resolved.startsWith(root+sep))reject('Not found.',404);
   res.setHeader('Content-Type',types[extname(file)]);res.end(readFileSync(resolved));
 } catch(err){res.statusCode=err.status||500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:err.status?err.message:'Request failed.'}));}
});
server.requestTimeout=15000;server.headersTimeout=10000;
if(process.env.NODE_ENV==='test' && process.env.GROVE_TEST_PIPE){
 server.listen(process.env.GROVE_TEST_PIPE,()=>console.log('Study Grove test transport ready'));
}else{
 server.listen(port,'127.0.0.1',()=>console.log('Study Grove at http://'+host));
}
