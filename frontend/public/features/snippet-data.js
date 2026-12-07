export const emptySnippetMetadata=Object.freeze({
 description:'',category:'',tags:Object.freeze([]),folder:'',project:'',
 github:'',reference:'',favorite:false
});

export function httpsLink(value){
 if(!value)return '';
 const url=new URL(value);
 if(url.protocol!=='https:'||url.username||url.password)throw Error('Use an HTTPS link without credentials.');
 return url.href;
}

function textField(input,name,max){
 const value=input[name]??'';
 if(typeof value!=='string'||value.length>max)throw Error('Check the snippet '+name+'.');
 return value.trim();
}

export function validateSnippetMetadata(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Check the snippet metadata.');
 const folder=textField(input,'folder',160).split('/').map(part=>part.trim()).filter(Boolean);
 if(folder.length>8||folder.some(part=>part==='.'||part==='..'||/[\\\u0000-\u001f]/.test(part))){
   throw Error('Use up to eight folder names separated by a slash.');
 }
 const tags=input.tags??[];
 if(!Array.isArray(tags)||tags.length>20||tags.some(tag=>typeof tag!=='string'||!tag.trim()||tag.length>40)){
   throw Error('Use up to twenty tags of at most forty characters.');
 }
 if(input.favorite!==undefined&&typeof input.favorite!=='boolean')throw Error('Invalid favorite value.');
 let github,reference;
 try{
   github=httpsLink(textField(input,'github',600));
   reference=httpsLink(textField(input,'reference',600));
 }catch{throw Error('GitHub and reference links must use HTTPS without credentials.');}
 return {
   description:textField(input,'description',3000),category:textField(input,'category',80),
   tags:[...new Map(tags.map(tag=>[tag.trim().toLowerCase(),tag.trim()])).values()],
   folder:folder.join('/'),project:textField(input,'project',200),github,reference,
   favorite:input.favorite??false
 };
}

export const snippetMetadata=record=>record.snippetMetadata??emptySnippetMetadata;

export function folderOptions(records){
 const paths=new Set();
 for(const record of records){
   const segments=snippetMetadata(record).folder.split('/').filter(Boolean);
   segments.forEach((_,index)=>paths.add(segments.slice(0,index+1).join('/')));
 }
 return [...paths].toSorted((a,b)=>a.localeCompare(b));
}

export function folderMatches(folder,selected){
 return !selected||folder===selected||folder.startsWith(selected+'/');
}
