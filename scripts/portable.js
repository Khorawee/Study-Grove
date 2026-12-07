// Build a real offline entry point with native import maps and the same modular source.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {resolve,relative,dirname,join} from 'node:path';
const root=resolve('frontend/public');
function walk(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(dir,e.name)):[join(dir,e.name)]);}
const key=f=>'grove/'+relative(root,f).replaceAll('\\','/');
const uri=(file,type)=>'data:'+type+';base64,'+readFileSync(file).toString('base64');
const imports={},leaf=uri(join(root,'assets/leaf.svg'),'image/svg+xml');
for(const file of walk(root).filter(f=>f.endsWith('.js')&&!f.endsWith('sw.js'))){
 const js=readFileSync(file,'utf8').replace(/((?:from\s*|import\(\s*))(['"])(\.[^'"]+)\2/g,(_,prefix,q,path)=>prefix+q+key(resolve(dirname(file),path))+q).replaceAll('/assets/leaf.svg',leaf);
 imports[key(file)]='data:text/javascript;base64,'+Buffer.from(js).toString('base64');
}
const css=['world','base','dashboard','motion'].map(f=>readFileSync(join(root,'styles/'+f+'.css'),'utf8').replace(/^@import[^;]+;/,'')).join('\n').replaceAll('/assets/library.webp',uri(join(root,'assets/library.webp'),'image/webp'));
const html=readFileSync(join(root,'index.html'),'utf8').replaceAll('/assets/leaf.svg',leaf).replace(/<link rel="(?:stylesheet|manifest)"[^>]+>/g,'').replace('</head>','<style>'+css+'</style></head>').replace('<script type="module" src="/app.js"></script>','<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import "grove/app.js";</script>');
mkdirSync('dist',{recursive:true});writeFileSync('dist/Study-Grove.html',html);console.log('Offline application built: dist/Study-Grove.html');
