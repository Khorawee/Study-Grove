// Coordinate system: Y points up, X and Z span the room floor.
export function box(scene,x,y,z,w,h,d,color,tag=''){
 const vertices=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]].map(([a,b,c])=>[x+(a-.5)*w,y+b*h,z+(c-.5)*d]);
 for(const [indices,shade] of [[[0,1,2,3],.68],[[4,5,6,7],.93],[[0,4,7,3],.75],[[1,5,6,2],.82],[[3,2,6,7],1.12],[[0,1,5,4],.55]])scene.push({points:indices.map(i=>vertices[i]),color,shade,tag});
}
export function oval(scene,x,y,z,rx,ry,rz,color,tag=''){
 const point=(a,b)=>[x+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(b),z+rz*Math.sin(a)*Math.cos(b)];
 const sides=12,rings=7;
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){
 const a=i*2*Math.PI/sides,b=j*Math.PI/rings-Math.PI/2,c=a+2*Math.PI/sides,d=b+Math.PI/rings;
 scene.push({points:[point(a,b),point(c,b),point(c,d),point(a,d)],color,shade:.8+.18*Math.sin(b)+.12*Math.cos(a),tag});}
}
export function paint(canvas,scene,yaw,zoom,light=1){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,scale=Math.min(w/15,h/9)*zoom,cs=Math.cos(yaw),sn=Math.sin(yaw);
 function project([x,y,z]){const depth=x*sn+z*cs;return [w/2+(x*cs-z*sn)*scale,h*.65+(depth*.43-y*.9)*scale,depth*.9+y*.43];}
 const faces=scene.map(f=>{const pts=f.points.map(project);return {...f,pts,depth:pts.reduce((s,p)=>s+p[2],0)/pts.length};}).sort((a,b)=>a.depth-b.depth);
 ctx.clearRect(0,0,w,h);for(const f of faces){ctx.beginPath();f.pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();const n=parseInt(f.color.slice(1),16);ctx.fillStyle='rgb('+[n>>16,(n>>8)&255,n&255].map(v=>Math.min(255,Math.round(v*f.shade*light))).join(',')+')';ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.55;ctx.stroke();}
 return faces;
}
export function hit(faces,x,y){for(let i=faces.length-1;i>=0;i--){const f=faces[i];let inside=false;for(let a=0,b=f.pts.length-1;a<f.pts.length;b=a++){const [ax,ay]=f.pts[a],[bx,by]=f.pts[b];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;}if(inside)return f.tag;}return '';}
