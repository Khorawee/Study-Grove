import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:http';
import {randomUUID} from 'node:crypto';
test('HTTP origin and content-type policies, cookie attributes, private files and guest isolation',async t=>{
 const port=43000+Math.floor(Math.random()*15000),url='http://127.0.0.1:'+port;
 const sandbox=mkdtempSync(join(tmpdir(),'grove-http-'));
 const socketPath=process.platform==='win32'?'\\\\.\\pipe\\grove-'+randomUUID():join(sandbox,'http.sock');
 function fetch(target,opts={}){return new Promise((ok,fail)=>{
   const req=request({socketPath,path:new URL(target).pathname,method:opts.method||'GET',headers:{host:new URL(url).host,...opts.headers}},res=>{
     const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>ok({status:res.statusCode,headers:{get:k=>[].concat(res.headers[k]||[]).join(';')},text:()=>Buffer.concat(chunks).toString(),json:()=>JSON.parse(Buffer.concat(chunks))}));});
   req.on('error',fail);req.end(opts.body);
 });}
 const server=spawn(process.execPath,['backend/server.js'],{env:{...process.env,NODE_ENV:'test',GROVE_TEST_PIPE:socketPath,PORT:String(port),GROVE_DATA_DIR:sandbox},stdio:['ignore','pipe','pipe']});
 t.after(()=>server.kill());await new Promise((ok,fail)=>{server.stdout.once('data',ok);server.once('error',fail);server.once('exit',c=>fail(Error('Server exit '+c)));});
 const session=await fetch(url+'/api/state'),cookie=session.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Strict/);assert.match(session.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 const headers={cookie:cookie.split(';')[0],origin:url,'content-type':'application/json'};
 const post=overrides=>fetch(url+'/api/state',{method:'POST',headers:{...headers,...overrides},body:JSON.stringify({action:'save',kind:'task',title:'Private'})});
 assert.equal((await post({origin:'https://example.com'})).status,403);assert.equal((await post({'content-type':'text/plain'})).status,403);
 assert.equal((await post({})).status,200);assert.equal((await (await fetch(url+'/api/state')).json()).records.length,0);
 const worker=await fetch(url+'/sw.js');
 assert.equal(worker.status,200);
 const cached=JSON.parse(worker.text().match(/^const \{version,paths\}=(.+);$/m)[1]).paths;
 assert.ok(cached.includes('/app.js')&&cached.includes('/app.webmanifest'));
 assert.ok(cached.every(path=>!path.startsWith('/api')&&!path.startsWith('/backend')&&!path.endsWith('.sqlite')));
 const manifest=await (await fetch(url+'/app.webmanifest')).json();
 for(const icon of manifest.icons){
   const response=await fetch(url+icon.src);
   assert.equal(response.headers.get('content-type'),'image/png');
 }
 assert.equal((await fetch(url+'/backend/store.js')).status,404);assert.equal((await fetch(url+'/api/state',{headers:{host:'example.com'}})).status,403);
});
