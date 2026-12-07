const keywordSets={
 Python:'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield',
 SQL:'ADD ALTER AND AS ASC BETWEEN BY CASE CREATE DELETE DESC DISTINCT DROP ELSE END EXISTS FROM GROUP HAVING IN INSERT INTO IS JOIN LIMIT NOT NULL ON OR ORDER SELECT SET THEN UNION UPDATE VALUES WHEN WHERE WITH',
 JavaScript:'async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield',
 TypeScript:'abstract any boolean declare enum implements interface keyof namespace never number private protected public readonly string symbol type unknown',
 'C++':'auto bool char class const constexpr delete double else enum explicit false float for if include inline int long namespace new nullptr private protected public return short static struct switch template this throw true typename using virtual void while',
 Shell:'case do done echo elif else esac export fi for function if in local readonly return then while',
 JSON:'true false null',
 YAML:'true false null',
 Jupyter:'true false null'
};
const words=Object.fromEntries(Object.entries(keywordSets).map(([language,list])=>[language,new Set(list.split(' '))]));
const linesWithHash=new Set(['Python','Shell','YAML']);
const linesWithSlash=new Set(['JavaScript','TypeScript','C++']);

export function syntaxTokens(source,language){
 const lineComment=linesWithHash.has(language)?'#[^\\r\\n]*':
   linesWithSlash.has(language)?'//[^\\r\\n]*':language==='SQL'?'--[^\\r\\n]*':'(?!)';
 const blockComment=language==='HTML'?'<!--[\\s\\S]*?-->':
   linesWithSlash.has(language)||['CSS','SQL'].includes(language)?'/\\*[\\s\\S]*?\\*/':'(?!)';
 const matcher=new RegExp('(?<comment>'+lineComment+'|'+blockComment+')|(?<string>"(?:\\\\[\\s\\S]|[^"\\\\])*"|\'(?:\\\\[\\s\\S]|[^\'\\\\])*\')|(?<number>\\b(?:0[xX][\\da-fA-F]+|\\d+(?:\\.\\d+)?)\\b)|(?<word>[A-Za-z_$][\\w$]*)','g');
 const tokens=[];
 let end=0;
 for(const match of source.matchAll(matcher)){
   if(match.index>end)tokens.push({text:source.slice(end,match.index),type:''});
   const {comment,string,number,word}=match.groups;
   const key=language==='SQL'?word?.toUpperCase():word;
   const keyword=words[language]?.has(key)||(language==='TypeScript'&&words.JavaScript.has(key));
   tokens.push({text:match[0],type:comment?'comment':string?'string':number?'number':keyword?'keyword':''});
   end=match.index+match[0].length;
 }
 if(end<source.length)tokens.push({text:source.slice(end),type:''});
 return tokens;
}

export function lineDiff(before,after){
 const oldLines=before.split('\n'),newLines=after.split('\n');
 const n=oldLines.length,m=newLines.length;
 const oldChanged=new Set(),newChanged=new Set();
 if(n*m>300000){
   let first=0,last=0;
   while(first<Math.min(n,m)&&oldLines[first]===newLines[first])first++;
   while(last<Math.min(n,m)-first&&oldLines[n-last-1]===newLines[m-last-1])last++;
   for(let i=first;i<n-last;i++)oldChanged.add(i);
   for(let j=first;j<m-last;j++)newChanged.add(j);
   return {oldLines,newLines,oldChanged,newChanged};
 }
 const width=m+1;
 const lengths=new Uint16Array((n+1)*width);
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--){
   const cell=i*width+j;
   lengths[cell]=oldLines[i]===newLines[j]?1+lengths[cell+width+1]:Math.max(lengths[cell+width],lengths[cell+1]);
 }
 let i=0,j=0;
 while(i<n||j<m){
   if(i<n&&j<m&&oldLines[i]===newLines[j]){i++;j++;}
   else if(i<n&&(j===m||lengths[(i+1)*width+j]>=lengths[i*width+j+1]))oldChanged.add(i++);
   else newChanged.add(j++);
 }
 return {oldLines,newLines,oldChanged,newChanged};
}
