import {el,field} from '../ui.js';
import {rows} from '../data.js';
import {snippetMetadata,validateSnippetMetadata} from './snippet-data.js';

export function snippetFields(record){
 const values=snippetMetadata(record);
 const description=el('textarea',{maxlength:3000},values.description);
 const category=el('input',{value:values.category,maxlength:80});
 const folder=el('input',{value:values.folder,maxlength:160,placeholder:'Courses / Mathematics'});
 const tags=el('input',{value:values.tags.join(', '),maxlength:820,placeholder:'linear algebra, numpy'});
 const projects=el('datalist',{id:'snippet-projects'},rows('project').map(row=>el('option',{value:row.title})));
 const project=el('input',{value:values.project,list:'snippet-projects',maxlength:200});
 const github=el('input',{value:values.github,type:'url',maxlength:600});
 const reference=el('input',{value:values.reference,type:'url',maxlength:600});
 const favorite=el('input',{type:'checkbox',checked:values.favorite});
 const fields=el('details',{},el('summary',{},'Organize snippet'),el('div',{class:'form-grid'},
   field('Description',description),field('Category',category),field('Folder path',folder),
   field('Tags, separated by commas',tags),field('Related project',project),projects,
   field('GitHub URL',github),field('Reference URL',reference),el('label',{class:'row'},favorite,'Favorite')));
 return {
   fields,
   read:()=>validateSnippetMetadata({
     description:description.value,category:category.value,folder:folder.value,
     tags:tags.value.split(',').map(tag=>tag.trim()).filter(Boolean),project:project.value,
     github:github.value,reference:reference.value,favorite:favorite.checked
   })
 };
}

export function snippetInfo(record,openProject){
 const metadata=snippetMetadata(record);
 const project=rows('project').find(row=>row.title===metadata.project);
 const link=(name,href)=>href?el('a',{href,target:'_blank',rel:'noopener noreferrer'},name):null;
 const dates=[['Created',record.created],['Updated',record.updated]];
 return el('div',{class:'stack'},
   metadata.description?el('p',{class:'readable'},metadata.description):null,
   el('small',{},[metadata.favorite?'Favorite':'',metadata.category,metadata.folder,...metadata.tags].filter(Boolean).join(' · ')),
   el('div',{class:'actions'},metadata.project?(project?el('button',{type:'button',onclick:()=>openProject(project)},metadata.project):
     el('span',{},metadata.project)):null,link('GitHub',metadata.github),link('Reference',metadata.reference)),
   el('small',{},dates.filter(([,date])=>date).map(([label,date])=>label+' '+date.slice(0,10)).join(' · ')));
}
