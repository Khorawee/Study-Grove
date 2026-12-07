import {el} from '../ui.js';

export const formats={py:'Python',sql:'SQL',js:'JavaScript',mjs:'JavaScript',ts:'TypeScript',cpp:'C++',hpp:'C++',
 html:'HTML',css:'CSS',sh:'Shell',ps1:'Shell',json:'JSON',yaml:'YAML',yml:'YAML',md:'Markdown',ipynb:'Jupyter'};
export const languages=[...new Set(Object.values(formats))];
const extensionFor=language=>Object.keys(formats).find(ext=>formats[ext]===language)||'txt';

export function snippetFile(name,bytes){
 const ext=name.split('.').pop()?.toLowerCase();
 if(!Object.hasOwn(formats,ext)||!name.includes('.'))throw Error('Choose a supported source file.');
 if(bytes.byteLength>64000)throw Error('Source files must be 64 KB or smaller.');
 const detail=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 if(detail.length>16000||/\u0000/.test(detail))throw Error('Choose a UTF-8 text file under 16,000 characters.');
 return {title:name.slice(0,200),detail,status:formats[ext]};
}

export function exportSnippet(record){
 const object=URL.createObjectURL(new Blob([record.detail],{type:'text/plain;charset=utf-8'}));
 const title=record.title.replace(/[^a-zA-Z0-9_-]+/g,'-').slice(0,80)||'snippet';
 el('a',{href:object,download:title+'.'+extensionFor(record.status)}).click();
 setTimeout(()=>URL.revokeObjectURL(object),5000);
}

export function sensitiveText(text){
 return /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\b(?:api[_-]?key|access[_-]?token|password)\s*[:=]\s*["'][^"']{8,}/i.test(text);
}

