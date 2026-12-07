import {folderMatches,folderOptions,snippetMetadata} from './snippet-data.js';
import {el,button,field,select,say} from '../ui.js';
import {rows} from '../data.js';
import {editor,item,board} from './records.js';

import {formats,languages,snippetFile} from './archive-files.js';

let filters={query:'',language:'All languages',folder:'',category:'',tag:'',favorite:false};
export function archive(){
 const snippets=rows('snippet');
 const metadata=snippets.map(snippetMetadata);
 const unique=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b));
 const options=(all,values,selected)=>select([all,...values],values.includes(selected)?selected:all,draw);
 const folder=options('All folders',folderOptions(snippets),filters.folder);
 const category=options('All categories',unique(metadata.map(info=>info.category)),filters.category);
 const tag=options('All tags',unique(metadata.flatMap(info=>info.tags)),filters.tag);
 const favorite=el('input',{type:'checkbox',checked:filters.favorite,onchange:draw});
 const list=el('div');
 const query=el('input',{type:'search',value:filters.query,placeholder:'Find a snippet','aria-label':'Find a snippet'});
 const filter=select(['All languages',...languages],filters.language,draw);
 const upload=el('input',{type:'file',accept:Object.keys(formats).map(ext=>'.'+ext).join(','),'aria-label':'Import source file'});
 upload.onchange=async()=>{
   const file=upload.files[0];
   if(!file)return;
   try{
     if(file.size>64000)throw Error('Source files must be 64 KB or smaller.');
     editor('snippet',{},snippetFile(file.name,await file.arrayBuffer()));
   }catch(error){say(error.message);}
   finally{upload.value='';}
 };
 function draw(){
   filters={
     query:query.value,language:filter.value,folder:folder.selectedIndex?folder.value:'',
     category:category.selectedIndex?category.value:'',tag:tag.selectedIndex?tag.value:'',favorite:favorite.checked
   };
   const term=filters.query.trim().toLowerCase();
   const filtered=snippets.filter(row=>{
     const info=snippetMetadata(row);
     return (filters.language==='All languages'||row.status===filters.language)
       && folderMatches(info.folder,filters.folder)
       && (!filters.category||info.category===filters.category)
       && (!filters.tag||info.tags.includes(filters.tag))
       && (!filters.favorite||info.favorite)
       && [row.title,row.detail,info.description,info.category,info.folder,info.project,...info.tags]
         .some(text=>text.toLowerCase().includes(term));
   });
   list.replaceChildren(...(filtered.length?filtered.map(item):[el('p',{class:'empty'},'No snippets match this view.')]));
 }
 query.oninput=draw;
 draw();
 return el('div',{class:'stack'},
   el('section',{class:'panel stack'},
     el('div',{class:'panel-head'},el('h2',{},'Code snippets'),button('+ Add',()=>editor('snippet'),'primary')),
     el('div',{class:'actions'},field('Search',query),field('Language',filter),field('Folder',folder),field('Category',category),field('Tag',tag),el('label',{class:'row'},favorite,'Favorites only')),field('Import local source',upload),list),
   board('resource','Resources'),
   el('section',{class:'panel stack'},el('div',{class:'panel-head'},el('h2',{},'Error journal'),
     button('+ Log an error',()=>editor('note',{},{title:'Error journal · ',detail:'Error message\n\nRoot cause\n\nSolution\n\nBefore code\n\nAfter code\n\nLessons learned'}))),
     rows('note').filter(row=>row.title.startsWith('Error journal')).map(item)));
}
