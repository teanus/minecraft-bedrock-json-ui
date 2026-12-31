'use strict';
// Snap vertices to the destination pixel grid. Leave one pixel for the shared outline.
module.exports=function draw(name,a,n){
 const W='#fffde6',Y='#ffdf4d',O='#ff9021',R='#f6454b',A='#ff621c',D='#a6354d',K='#351c49';
 const T='#39fce9',C='#0ebde7',B='#2668ce',I='#46368e',F='#085272',L='#8efd91',G='#12bc88';
 const fine=n>=18, big=n>=24;
 const edge=x=>Math.max(1,Math.min(n-1,1+Math.round(x*(n-2)/32)));
 const pt=x=>Math.max(1,Math.min(n-2,1+Math.round((x-.5)*(n-3)/31)));
 function rect(c,x,y,w,h){
  const l=pt(x+.5),u=pt(y+.5);
  a.r(l,u,Math.max(1,edge(x+w)-l),Math.max(1,edge(y+h)-u),c);
 }
 function poly(c,...points){a.poly(points.map(edge),c)}
 function line(c,x,y,u,v,w=1){
  const t=Math.max(1,Math.round(w*(n-2)/32)),p=z=>Math.min(n-1-t,Math.max(1,pt(z)-Math.floor(t/2)));
  a.line(p(x),p(y),p(u),p(v),c,t);
 }
 function oval(c,x,y,rx,ry=rx){
  const left=edge(x-rx),top=edge(y-ry),w=Math.max(1,edge(x+rx)-left),h=Math.max(1,edge(y+ry)-top);
  for(let j=0;j<h;j++){
   const inset=Math.floor((1-Math.sqrt(1-((j+.5)*2/h-1)**2))*w/2+.34);
   a.r(left+inset,top+j,Math.max(1,w-inset*2),1,c);
  }
 }
 function gleam(x,y,s=3,c=Y){
  if(n<14){a.dot(pt(x),pt(y),W);return}
  line(c,x-s,y,x+s,y);line(c,x,y-s,x,y+s);a.dot(pt(x),pt(y),W);
 }
 const H='#6d294c',M='#ffcd78',Z='#ff7581',U='#a8cfff';
 switch(name){
 case 'home':
  rect(H,4,12,24,19);rect('#ce633c',5,12,21,17);rect('#ffb84b',6,12,17,15);
  poly('#ffe699',5,15,16,6,24,14,20,14,20,23,5,23);
  rect(H,21,4,6,10);rect('#e1613d',21,3,4,8);rect(M,20,2,8,3);
  poly(H,0,13,14,0,18,0,32,13,32,19,28,19,16,9,4,19,0,19);
  poly(R,0,12,14,0,18,0,32,12,32,16,29,16,16,5,3,16,0,16);
  line('#ff9974',1,13,15,1,2);line(Z,17,2,28,12,2);
  rect(H,13,18,9,13);rect('#803943',15,20,5,10);rect(Y,18,23,2,2);
  rect(F,6,18,5,6);rect(T,6,18,4,4);if(fine)rect(W,6,18,2,2);
  if(big)rect(W,14,11,4,3);
  break;
 case 'tower':
  rect(I,5,11,22,18);rect('#7073b3',6,15,17,14);rect(U,6,15,9,13);
  for(const x of [5,14,23]){rect('#7073b3',x,5,5,9);rect('#e2f1ff',x,5,3,7)}
  rect(I,3,10,26,5);rect(U,3,9,26,3);rect(W,3,9,12,2);
  rect('#6261a3',3,28,26,4);rect(U,3,27,24,3);rect(W,4,27,8,2);
  rect(K,12,22,8,8);oval(K,16,22,4,4);rect(O,15,21,2,4);rect(Y,15,21,2,2);
  rect('#f1694e',15,0,12,5);rect('#ff9080',15,0,12,2);rect(H,15,0,2,8);
  if(fine){rect('#777bc1',7,17,5,2);rect(I,21,21,4,2)}
  break;
 case 'shop':
  rect(H,2,11,28,20);rect('#cb6939',4,12,23,17);rect('#ffb857',5,14,20,13);
  rect(F,6,16,9,8);rect(C,6,16,7,7);rect(T,6,16,7,4);
  rect(H,17,16,9,13);rect('#743254',19,18,5,11);rect(Y,21,22,2,2);
  rect('#ffe28a',4,24,12,2);
  rect('#8b2543',1,10,30,6);
  for(let j=0;j<5;j++){
   const x=1+6*j,c=j%2?'#ffeed6':R,s=j%2?'#ffb587':D;
   poly(c,5+4.4*j,2,9.4+4.4*j,2,x+6,10,x+6,13,x,13,x,10);
   rect(s,x,11,6,3);rect(c,x+1,11,4,2);
  }
  rect('#ffd988',4,1,24,2);if(fine)rect(W,5,1,10,1);
  break;
 case 'flag':
  poly(H,3,2,28,2,28,23,16,32,3,23);
  poly(O,3,3,28,3,28,21,16,30,3,21);poly(Y,3,3,16,3,16,30,3,21);
  poly('#a90d46',5,4,26,4,26,20,16,27,5,20);
  poly(R,5,4,16,4,16,27,5,20);rect('#ff9670',6,6,2,10);
  rect(D,0,2,32,5);rect(O,1,1,30,4);rect(Y,1,1,30,2);
  for(const x of [0,27]){rect(O,x,0,5,7);rect(Y,x,0,5,4);rect(W,x,0,3,3)}
  poly(H,16,7,24,15,16,24,8,15);poly(C,16,8,23,15,16,22,9,15);
  poly(T,16,8,16,22,9,15);line(W,11,14,15,10,2);
  break;
 case 'book':
  poly(H,0,5,12,5,16,8,20,5,32,5,32,28,21,28,16,31,11,28,0,28);
  poly(R,0,4,12,4,16,7,20,4,32,4,32,26,20,26,16,29,12,26,0,26);
  poly('#e98d49',2,4,13,4,16,7,19,4,30,4,30,24,20,24,16,27,12,24,2,24);
  poly('#ffdb87',3,2,12,2,16,5,20,2,29,2,29,22,20,22,16,25,12,22,3,22);
  poly('#fff5bf',3,2,11,2,15,5,15,23,11,21,3,21);
  rect('#be5b3a',15,6,2,18);
  for(const x of [5,19])for(let j=0;j<(fine?3:2);j++)rect('#c45c3c',x,7+j*5,8-j,2);
  poly('#db1746',20,15,26,15,26,31,23,28,20,31);rect(Z,20,15,2,11);
  break;
 case 'bag':
  rect(H,10,0,12,9);rect(O,11,0,10,7);rect('#00000000',13,3,6,4);
  rect(F,4,7,24,24);rect('#008382',1,14,30,14);rect(C,1,14,30,5);
  rect(F,4,9,24,20);rect(G,6,11,20,17);rect('#1dceb4',6,11,15,17);
  poly(F,4,6,28,6,28,14,16,19,4,14);poly('#02a48b',4,5,28,5,28,12,16,16,4,12);
  poly('#44f7cb',4,5,23,5,21,10,16,14,4,11);
  rect('#b3ffcf',6,5,10,2);
  rect(F,8,19,16,9);rect(C,9,19,14,6);rect(T,9,19,10,2);
  rect(H,12,11,8,8);rect(O,12,11,8,6);rect(Y,12,11,6,5);if(fine)rect(W,13,11,3,2);
  break;
 case 'bread':
  poly(H,0,19,4,13,17,3,25,2,32,8,32,15,28,20,14,30,5,30,0,25);
  poly('#d85b23',0,19,4,12,17,2,25,2,32,8,32,14,26,19,12,28,4,28,0,24);
  poly(O,0,19,4,12,17,2,25,2,30,7,29,12,12,25,4,25,0,22);
  poly('#ffcc59',0,19,4,12,17,2,25,2,27,5,5,22);
  for(let j=0;j<3;j++){const x=4+j*7,y=15-j*5;
   line('#b94426',x,y,x+5,y+6,3);line('#fff4a5',x+1,y-1,x+6,y+4,3);
  }
  if(fine)rect(W,5,17,3,2);
  break;
 case 'tag':
  poly(D,0,17,16,1,31,1,31,17,16,32,12,32,0,21);
  poly(O,0,16,16,0,31,0,31,14,15,30,12,30,0,19);
  poly(Y,0,16,16,0,28,0,28,13,14,27,0,18);
  line(W,3,15,17,1,2);oval(O,23,7,5);oval(K,23,7,3);
  line(D,10,10,20,20,3);line(D,7,15,15,23,2);
  break;
 case 'clock':
  oval(D,16,17,16,15);oval(O,16,15,16,15);oval(Y,15,14,15,14);
  oval(I,16,15,13,12);oval('#29325f',16,16,12,11);
  for(const [x,y] of [[6,15],[24,15],[15,6],[15,24]])rect(Y,x,y,2,2);
  line(T,16,16,16,8,3);line(W,16,16,22,20,3);if(fine)oval(O,16,16,2.5);else a.dot(pt(16),pt(16),Y);
  if(fine)gleam(5,5,3,W);
  break;
 case 'pin':
  poly('#9d1848',3,15,29,15,16,32);poly(R,3,15,25,15,16,30);
  oval('#9d1848',16,13,13);oval('#ff3858',15,12,12);oval('#ff745e',14,10,10);
  oval(W,16,12,7);oval('#a42546',16,12,5);
  line('#fff5c6',7,8,11,4,2);break;
 case 'chat':
  poly(B,0,6,4,2,28,2,32,6,32,21,28,25,17,25,6,32,6,25,3,25,0,21);
  poly(C,0,5,4,1,28,1,32,5,32,19,28,23,16,23,7,30,7,23,4,23,0,19);
  poly(T,0,5,4,1,25,1,29,5,29,16,25,20,4,20,0,16);
  rect('#c0fffc',4,2,19,2);for(const x of [6,14,22])rect(F,x,10,4,5);break;
 default:return false;
 }
 return true;
};
