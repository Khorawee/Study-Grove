import {createHash} from 'node:crypto';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';

export function publicServiceWorker(root){
 const hash=createHash('sha256');
 const paths=['/','/app.webmanifest'];
 hash.update(readFileSync(join(root,'index.html')));
 hash.update(readFileSync(join(root,'app.webmanifest')));
 function include(directory){
   const absolute=join(root,directory);
   for(const entry of readdirSync(absolute,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
     const path=directory+'/'+entry.name;
     if(entry.isDirectory())include(path);
     if(entry.isFile()&&/\.(?:js|css|png|svg|webp)$/.test(entry.name)){
       paths.push(path);
       hash.update(path).update(readFileSync(join(root,path)));
     }
   }
 }
 paths.push('/app.js','/navigation.js','/data.js','/ui.js');
 for(const path of paths.slice(2))hash.update(path).update(readFileSync(join(root,path)));
 for(const dir of ['/assets','/features','/offline','/scenes','/styles'])include(dir);
 const worker=readFileSync(join(root,'sw.js'),'utf8');
 const version=hash.update(worker).digest('hex').slice(0,20);
 return worker.replace("/* PUBLIC_ASSET_MANIFEST */ {version:'development',paths:[]}",JSON.stringify({version,paths}));
}
