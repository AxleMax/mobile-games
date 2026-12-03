// Artwork: deliberately generic devices, drawn here rather than borrowed assets.
import { round, text } from '../core/draw.js';
const $ = id => document.getElementById(id);
function ellipse(c,x,y,rx,ry,color) { c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fill(); }
function outline(c,x,y,w,h,color,r=6,width=2) { c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke(); }
function pixelSnake(c,x,y,cell=10) { const cells=[[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[3,2],[2,2],[2,3],[2,4],[3,4],[4,4],[5,4]]; cells.forEach(([a,b],i)=>round(c,x+a*cell,y+b*cell,cell-1,cell-1,i===0?'#2a462b':'#4b663d',1)); c.fillStyle='#d0dea8';c.fillRect(x+2,y+2,2,2);c.fillRect(x+2,y+6,2,2);round(c,x+8*cell,y+2*cell,cell-1,cell-1,'#885244',2); }
export function drawHero() {
  const c=$('hero-art').getContext('2d');c.scale(2,2);
  ellipse(c,206,282,112,19,'#c9cee6');
  c.strokeStyle='#c1c9e8';c.lineWidth=1;c.beginPath();c.arc(200,162,126,0,Math.PI*2);c.stroke();
  c.beginPath();c.arc(200,162,106,0,Math.PI*2);c.stroke();
  c.save();c.translate(190,165);c.rotate(-.15);
  round(c,-76,-120,163,249,'#aeb4cc',14);outline(c,-76,-120,163,249,'#2c3d65',14,2);
  round(c,-81,-125,160,246,'#f3f0e7',12);outline(c,-81,-125,160,246,'#2c3d65',12,2);
  round(c,-67,-107,132,110,'#555f7b',7);outline(c,-67,-107,132,110,'#283655',7,1.5);
  round(c,-50,-91,99,77,'#bed098',2);outline(c,-50,-91,99,77,'#354f3a',2,1);
  c.fillStyle='#b1c38c';for(let y=-88;y<-14;y+=6)for(let x=-47;x<49;x+=6)c.fillRect(x,y,1,1);
  text(c,'HI 001990',-43,-79,6,'#3e5732');pixelSnake(c,-39,-67,7);
  c.fillStyle='#d4816c';c.beginPath();c.arc(-59,-66,2,0,Math.PI*2);c.fill();
  text(c,'AFTER SCHOOL',-54,17,9,'#435787');
  ellipse(c,-39,49,26,26,'#d7d8d3');round(c,-46,27,14,44,'#34425f',2);round(c,-61,42,44,14,'#34425f',2);ellipse(c,-39,49,5,5,'#26354e');
  ellipse(c,39,38,13,13,'#d1c7cd');ellipse(c,19,57,13,13,'#d1c7cd');ellipse(c,40,36,10,10,'#ad5667');ellipse(c,20,55,10,10,'#ad5667');text(c,'A',53,36,6,'#69748a');text(c,'B',31,66,6,'#69748a');
  c.save();c.translate(-15,90);c.rotate(-.18);round(c,0,0,20,5,'#7f8799',3);round(c,27,0,20,5,'#7f8799',3);c.restore();
  for(let i=0;i<5;i++){c.strokeStyle='#a7a9ad';c.lineWidth=3;c.beginPath();c.moveTo(38+i*5,82);c.lineTo(38+i*5,100);c.stroke();}
  c.restore();
  c.save();c.translate(306,231);c.rotate(.16);round(c,-30,-27,60,63,'#4c659e',4);outline(c,-30,-27,60,63,'#2e416c',4,1.5);round(c,-23,-17,46,32,'#e9cf85',2);text(c,'快乐存档',0,2,8,'#334b78','center');for(let i=0;i<7;i++){c.fillStyle='#e8d7a1';c.fillRect(-22+i*7,23,4,9);}c.restore();
  c.save();c.translate(75,256);c.rotate(-.3);round(c,-36,-7,70,13,'#efb36c',2);c.fillStyle='#d38672';c.fillRect(-36,-7,13,13);c.fillStyle='#d8dce5';c.fillRect(-24,-7,5,13);c.fillStyle='#e9d3b0';c.beginPath();c.moveTo(34,-7);c.lineTo(48,0);c.lineTo(34,6);c.fill();c.fillStyle='#3b455b';c.beginPath();c.moveTo(43,-2);c.lineTo(48,0);c.lineTo(43,2);c.fill();c.restore();
  [[80,82,7],[299,119,9],[99,196,5]].forEach(([x,y,s])=>{c.fillStyle='#b2bde1';c.fillRect(x-s,y-1,s*2,2);c.fillRect(x-1,y-s,2,s*2);});
  text(c,'PRESS START',245,308,10,'#7281aa');
}
export function drawCard(canvas,id,title = id) {
  const c=canvas.getContext('2d');c.scale(2,2);const W=330,H=170;
  const backgrounds={snake:'#dae4c8',blocks:'#e7e0f2',mines:'#dde6f2',breakout:'#e9dece',mole:'#e4e9cb',memory:'#ece0e6'};
  c.fillStyle=backgrounds[id] || '#dde6f2';c.fillRect(0,0,W,H);
  c.fillStyle='#ffffff3d';for(let y=10;y<H;y+=16)for(let x=10;x<W;x+=16)c.fillRect(x,y,1,1);
  if (!backgrounds[id]) { text(c,title,W/2,H/2,24,'#354c9c','center'); return; }
  if(id==='snake'){
    ellipse(c,169,149,80,8,'#bdcda8');c.save();c.translate(166,89);c.rotate(-.08);
    round(c,-91,-48,182,105,'#aabb8d',11);outline(c,-91,-48,182,105,'#6a7956',11,1.5);round(c,-78,-36,156,74,'#c4d6a6',4);outline(c,-78,-36,156,74,'#6d8055',4,1);text(c,'SCORE 00090',-65,-21,7,'#4e6540');pixelSnake(c,-55,-8,8);text(c,'SNAKE',-16,51,8,'#647953');c.restore();
    text(c,'吃掉烦恼',266,70,9,'#6f805e','center');text(c,'快乐 +1',266,86,9,'#6f805e','center');
  } else if(id==='blocks'){
    c.save();c.translate(162,93);c.rotate(.06);round(c,-53,-65,106,133,'#9a91b4',7);outline(c,-53,-65,106,133,'#64567c',7,1.5);round(c,-43,-55,86,104,'#343951',3);
    const cells=[[0,7,0],[1,7,0],[2,7,1],[3,7,1],[4,7,2],[5,7,2],[6,7,2],[0,6,0],[2,6,1],[3,6,1],[4,6,3],[5,6,3],[6,6,2],[0,5,4],[1,5,4],[2,5,4],[4,5,3],[5,5,3],[1,4,4],[4,0,5],[4,1,5],[4,2,5],[4,3,5]];
    cells.forEach(([x,y,z])=>round(c,-38+x*11,-48+y*11,10,10,['#8bb9a2','#dca277','#b2a0d9','#ebca74','#dc8e91','#83b9cf'][z],1));round(c,-20,57,40,3,'#6f6484',2);c.restore();
    [[75,76],[251,52],[252,124]].forEach(([x,y],i)=>{c.save();c.translate(x,y);c.rotate(i*.2-.2);for(let j=0;j<3;j++)round(c,j*11,0,10,10,['#ac99cc','#d19b98','#a7adc7'][i],1);round(c,11,11,10,10,['#ac99cc','#d19b98','#a7adc7'][i],1);c.restore();});
  } else if(id==='mines'){
    round(c,87,32,156,112,'#9bacc4',4);outline(c,87,32,156,112,'#6d7e99',4,1.5);round(c,92,37,146,20,'#7287b1',1);text(c,'扫雷',99,51,8,'#f5f7fc');round(c,222,41,11,11,'#ced7e4',1);text(c,'×',228,49,9,'#556883','center');
    const nums=['1','1','','','1','⚑','1','','1','2','2','1','','1','2','1','','1','1','','','','',''];
    for(let i=0;i<24;i++){let x=98+(i%6)*22,y=64+Math.floor(i/6)*18;round(c,x,y,20,16,i>14?'#afbbce':'#e1e6ee',1);if(i>14){c.fillStyle='#f3f5f9';c.fillRect(x,y,20,2);}else text(c,nums[i],x+10,y+12,10,nums[i]==='2'?'#568362':'#5571b0','center');}
    text(c,'左键是勇气',274,88,8,'#7b8ba4','center');text(c,'右键是谨慎',274,102,8,'#7b8ba4','center');
  } else if(id==='breakout'){
    round(c,86,29,158,120,'#cab8a0',6);outline(c,86,29,158,120,'#a58e72',6,1.5);round(c,94,37,142,103,'#35445a',3);
    for(let y=0;y<3;y++)for(let x=0;x<6;x++)if(!(y===2&&x>1&&x<5))round(c,101+x*21,46+y*12,19,9,['#d88d8b','#dfb379','#aac4a0'][y],1);
    round(c,141,129,43,5,'#d5dbe5',3);ellipse(c,180,103,4,4,'#f1d68a');c.strokeStyle='#d8deea77';c.setLineDash([3,4]);c.beginPath();c.moveTo(165,127);c.lineTo(189,86);c.stroke();c.setLineDash([]);
  } else if(id==='mole'){
    for(let i=0;i<3;i++){const x=111+i*54,y=115;ellipse(c,x,y+4,24,10,'#bec99b');ellipse(c,x,y,20,8,'#6f6350');}
    round(c,150,69,30,47,'#ad805c',15);ellipse(c,151,85,6,6,'#ad805c');ellipse(c,180,85,6,6,'#ad805c');round(c,155,90,21,22,'#e7c8a3',10);c.fillStyle='#413933';c.fillRect(157,86,3,4);c.fillRect(171,86,3,4);round(c,162,95,6,4,'#725341',2);c.fillStyle='#fff2d5';c.fillRect(162,103,3,5);c.fillRect(166,103,3,5);
    c.save();c.translate(213,63);c.rotate(.4);round(c,-5,-1,9,44,'#b8865b',2);round(c,-19,-16,39,23,'#8e9ec6',4);outline(c,-19,-16,39,23,'#677da9',4,1);c.restore();
    text(c,'+10',129,65,17,'#82945e','center');
  } else if(id==='memory'){
    [[111,91,-.18,'#8f9bc0',false],[163,82,.03,'#fff6e8',true],[214,98,.17,'#fff6e8',true]].forEach(([x,y,a,color,face])=>{c.save();c.translate(x,y);c.rotate(a);round(c,-25,-35,50,70,'#c4b2be',5);round(c,-25,-38,50,70,color,5);outline(c,-25,-38,50,70,'#a394ac',5,1);if(face){text(c,'♫',0,-1,26,'#af7785','center');text(c,'磁带',0,19,8,'#8d7684','center');}else {outline(c,-19,-31,38,57,'#c6cde0',2,1);text(c,'?',0,8,26,'#edf0f6','center');}c.restore();});
  }
}
