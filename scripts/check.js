import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {resolve,dirname,join} from 'node:path';
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(join(dir,x.name)):[join(dir,x.name)]);}
const files=['frontend/public','backend','scripts','tests'].flatMap(walk).filter(p=>p.endsWith('.js'));
for(const file of files){const result=spawnSync(process.execPath,['--check',file],{stdio:'inherit'});if(result.status!==0)process.exit(1);for(const m of readFileSync(file,'utf8').matchAll(/(?:from\s*|import\(\s*)['"](\.[^'"]+)['"]/g)){if(!existsSync(resolve(dirname(file),m[1])))throw Error(file+' missing '+m[1]);}}
console.log(files.length+' JavaScript modules passed syntax and relative-import checks.');
