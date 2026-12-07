import {el} from '../ui.js';
import {httpsLink} from './snippet-data.js';
import {syntaxTokens,lineDiff} from './code-preview-data.js';

export function codePreview(source,language){
 const tokens=language==='Markdown'?[{text:source,type:''}]:syntaxTokens(source,language);
 return el('pre',{class:'readable snippet-source'},el('code',{},tokens.map(({type,text})=>
   type?el('span',{class:'code-'+type},text):text)));
}

function inlineMarkdown(text){
 const parts=[];
 let end=0;
 const pattern=/\x60([^\x60]+)\x60|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^\s)]+)\)/g;
 for(const match of text.matchAll(pattern)){
   parts.push(text.slice(end,match.index));
   const [original,code,bold,label,url]=match;
   if(code)parts.push(el('code',{},code));
   else if(bold)parts.push(el('strong',{},bold));
   else{
     try{parts.push(el('a',{href:httpsLink(url),target:'_blank',rel:'noopener noreferrer'},label));}
     catch{parts.push(original);}
   }
   end=match.index+original.length;
 }
 parts.push(text.slice(end));
 return parts;
}

export function markdownPreview(source){
 const out=el('div',{class:'stack markdown-preview'});
 let fence=null,paragraph=[],list=[];
 const flush=()=>{
   if(paragraph.length)out.append(el('p',{},inlineMarkdown(paragraph.join(' '))));
   if(list.length)out.append(el('ul',{},list.map(line=>el('li',{},inlineMarkdown(line)))));
   paragraph=[];list=[];
 };
 for(const line of source.split(/\r?\n/)){
   if(/^\s*\x60{3}/.test(line)){
     flush();
     if(fence){out.append(codePreview(fence.join('\n'),'Markdown'));fence=null;}
     else fence=[];
   }else if(fence)fence.push(line);
   else if(!line.trim())flush();
   else if(/^#{1,4}\s/.test(line)){
     flush();
     const [,level,title]=line.match(/^(#{1,4})\s+(.+)$/)??[];
     if(level)out.append(el('h'+Math.min(6,level.length+2),{},inlineMarkdown(title)));
   }else if(/^[-*]\s/.test(line)){
     if(paragraph.length)flush();
     list.push(line.slice(2));
   }else{
     if(list.length)flush();
     paragraph.push(line);
   }
 }
 flush();
 if(fence)out.append(codePreview(fence.join('\n'),'Markdown'));
 return out;
}

export function comparison(previous,current,revision){
 const {oldLines,newLines,oldChanged,newChanged}=lineDiff(previous,current);
 const panel=(label,lines,changed,category)=>el('section',{class:'stack'},
   el('h3',{},label),el('small',{},changed.size+' changed lines'),
   el('pre',{class:'readable snippet-source'},lines.map((line,i)=>
     el('span',{class:'diff-line'+(changed.has(i)?' diff-'+category:'')},i+1+' '+line+'\n'))));
 return el('div',{class:'grid'},panel('Version '+revision,oldLines,oldChanged,'removed'),
   panel('Current version',newLines,newChanged,'added'));
}
