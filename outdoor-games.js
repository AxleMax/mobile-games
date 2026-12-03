/* Original mobile adaptations of courtyard play. Field chase is NOT a verified regional ruleset. */
(function (root) {
  'use strict';
  const Games = typeof module !== 'undefined' && module.exports ? require('./games.js') : root.RetroGames;
  const { round, text } = Games.draw;
  const { clamp } = Games.helpers;
  const P = { ground:'#ded6bd', chalk:'#fffaf0', ink:'#394635', muted:'#6c7562', grass:'#9daf7a', leaf:'#687e4d', clay:'#b28d69', blue:'#506dab', red:'#bc6758', skin:'#e4b78b', gold:'#e7ba61', shade:'#39463525' };
  function ellipse(c,x,y,rx,ry,color) { c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill(); }
  function line(c,points,color,width=2) { c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke(); }
  function child(c,x,y,color=P.blue,scale=1) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    ellipse(c,0,1,15,4,P.shade);line(c,[[-7,-14],[-9,-2],[-15,-2]],P.ink,4);line(c,[[7,-14],[9,-2],[15,-2]],P.ink,4);
    round(c,-11,-37,22,26,color,5);line(c,[[-10,-31],[-19,-23]],P.skin,5);line(c,[[10,-31],[19,-23]],P.skin,5);
    ellipse(c,0,-48,11,12,P.skin);c.fillStyle=P.ink;c.beginPath();c.arc(0,-51,11,Math.PI,Math.PI*2);c.fill();
    ellipse(c,-4,-47,1,1.3,P.ink);ellipse(c,4,-47,1,1.3,P.ink);c.restore();
  }
  function ground(c,w,h) { round(c,0,0,w,h,P.ground,0);for(let y=18;y<h;y+=29)for(let x=13;x<w;x+=37){c.fillStyle=P.shade;c.fillRect(x+(y%3)*3,y,2,1);} }
  function base(host,w=360,h=420) {
    host.canvas.width=w;host.canvas.height=h;
    return { c:host.canvas.getContext('2d'),w,h,points:0,done:false,
      report(meta){host.report(this.points,meta);},
      finish(win,detail){if(this.done)return;this.done=true;host.end({win,score:this.points,detail});},
      input(){},pointer(){},update(){},draw(){},dispose(){} };
  }
  function notice(g,message) { g.hostMessage=message; }

  function rope(host,level=1) {
    const g=base(host),period=[1500,1250,1000][level],target=[12,18,24][level];
    const windowHalf=[170,125,85][level],jumpLength=600;
    let elapsed=0,nextContact=period,jumpAt=-10000,hits=0,lives=3,combo=0,feedback='跟着绳子，一起数数',feedbackUntil=0;
    function report(){g.report(`跳过 ${hits} / ${target} · 机会 ${lives}`);}
    function jump(){if(g.done||elapsed-jumpAt<jumpLength)return;jumpAt=elapsed;host.sound('tap');}
    g.input=function(key){if(['select','jump','up'].includes(key))jump();};
    g.pointer=function(x,y,type){if(type==='down')jump();};
    g.update=function(dt){
      if(this.done)return;elapsed+=dt;
      while(elapsed>=nextContact&&!this.done){
        const age=nextContact-jumpAt,good=Math.abs(age-300)<=windowHalf;
        if(good){hits++;combo++;this.points+=100+Math.min(combo,10)*5;feedback=`${hits} 下！${combo>1?`连跳 ${combo}`:'稳稳落地'}`;host.sound('point');}
        else{lives--;combo=0;feedback=age<300-windowHalf?'起跳晚了，下一圈早一点':'绊到绳啦，等提示再跳';host.sound('miss');}
        feedbackUntil=elapsed+650;nextContact+=period;report();host.announce(feedback);
        if(hits>=target)this.finish(true,`跳过 ${hits} 圈绳子！脚下的节奏，还是小时候那一拍。`);
        else if(!lives)this.finish(false,`这次跳过 ${hits} 圈。看见「现在跳」再点，不用一直连点。`);
      }
    };
    g.snapshot=()=>({elapsed,nextContact,hits,lives,combo,jumpAt,period,target,windowHalf});
    g.draw=function(){
      const c=this.c;ground(c,360,420);round(c,0,0,360,107,'#c9d7b8',0);
      for(let x=10;x<360;x+=42){line(c,[[x,50],[x,105]],P.clay,6);line(c,[[x-12,70],[x+29,70]],P.clay,3);}
      text(c,'院子跳绳队',180,34,15,P.ink,'center');text(c,`一、二、三…… ${hits}`,180,59,12,P.muted,'center');
      ellipse(c,180,298,71,11,P.shade);
      const phase=(elapsed%period)/period,ropeY=190+107*Math.cos(phase*Math.PI*2);
      const drawRope=()=>{c.strokeStyle=P.red;c.lineWidth=3;c.beginPath();c.moveTo(127,219);c.bezierCurveTo(64,ropeY,296,ropeY,233,219);c.stroke();};
      if(ropeY<230)drawRope();
      const age=elapsed-jumpAt,jumpHeight=age>=0&&age<jumpLength?Math.sin(age/jumpLength*Math.PI)*66:0;
      child(c,180,295-jumpHeight,P.blue,1.7);
      if(ropeY>=230)drawRope();
      round(c,120,211,7,19,P.clay,2);round(c,232,211,7,19,P.clay,2);
      const until=nextContact-elapsed,ready=Math.abs(until-300)<=windowHalf;
      round(c,38,324,284,61,P.chalk,7);
      text(c,ready?'现在跳！':elapsed<feedbackUntil?feedback:'等绳子转过来……',180,349,ready?21:15,ready?P.blue:P.ink,'center');
      text(c,'点屏幕或按「起跳」 · 每圈只跳一次',180,372,11,P.muted,'center');
      for(let i=0;i<3;i++)ellipse(c,160+i*20,405,5,5,i<lives?P.red:P.shade);
    };
    report();return g;
  }

  const HOP_ROWS=[[1],[2],[3],[4,5],[6],[7,8],[9]];
  function hopRoute(stone){
    const route=[];
    HOP_ROWS.forEach(row=>{const cells=row.filter(n=>n!==stone);if(cells.length)route.push({kind:cells.length===2?'double':'single',cells});});
    route.push({kind:'turn',cells:[9]});
    HOP_ROWS.slice(0,-1).reverse().forEach(row=>{if(row.includes(stone))route.push({kind:'pickup',cells:[]});route.push({kind:row.length===2?'double':'single',cells:[...row]});});
    route.push({kind:'single',cells:[0]});return route;
  }
  function hopCells(){
    const cells=[{n:0,x:128,y:397,w:104,h:35}];
    HOP_ROWS.forEach((row,r)=>row.forEach((n,i)=>cells.push({n,x:row.length===2?78+i*102:129,y:341-r*49,w:100,h:47})));
    return cells;
  }
  function hop(host,level=1){
    const g=base(host,360,440),rounds=[3,5,8][level],limit=[180,170,160][level]*1000,period=[1800,1500,1200][level],gate=[.40,.30,.22][level];
    const cells=hopCells();let elapsed=0,clock=0,stone=1,lives=3,stage='throw',steps=[],index=0,feet=[0],anim=0,picked=false,feedback='把石子投进 1 号格';
    function step(){return stage==='throw'?{kind:'throw',cells:[stone]}:steps[index];}
    function marker(){return 1-Math.abs((clock%period)/period*2-1);}
    function prompt(){const s=step();return s.kind==='throw'?`投石子到 ${stone} 号格`:s.kind==='turn'?'到顶啦，转身':s.kind==='pickup'?`弯腰捡回 ${stone} 号格的石子`:`${s.kind==='double'?'双脚':'单脚'}落地：${s.cells[0]===0?'回家':s.cells.join('、')+' 号格'}`;}
    function report(){g.report(`第 ${stone} / ${rounds} 趟 · 机会 ${lives} · ${Math.max(0,Math.ceil((limit-elapsed)/1000))} 秒`);}
    function fail(message){lives--;clock=0;anim=180;feedback=message;host.sound('miss');host.announce(message);report();if(!lives)g.finish(false,`走到第 ${stone} 趟。下次留意单脚、双脚，也别踩到粉笔线。`);}
    function act(key,clicked){
      if(g.done||anim>0)return;
      const s=step(),action=key==='select'?(['throw','turn','pickup'].includes(s.kind)?s.kind:'special'):key;
      if(action!==s.kind||(clicked!==undefined&&!s.cells.includes(clicked))){fail(`脚步不对：${prompt()}`);return;}
      if(Math.abs(marker()-.5)>gate/2){fail('踩线啦，等白点进入蓝色框');return;}
      host.sound('point');g.points+=10;clock=0;anim=220;
      if(stage==='throw'){stage='travel';steps=hopRoute(stone);index=0;feedback='避开石子，往上跳';}
      else{
        if(s.kind==='pickup')picked=true;
        else if(s.kind!=='turn')feet=[...s.cells];
        index++;
        if(index===steps.length){
          g.points+=100;
          if(stone===rounds){report();g.finish(true,`${rounds} 趟跳飞机全部完成，石子也都捡回家了！`);return;}
          stone++;stage='throw';feet=[0];picked=false;feedback=`下一趟，投进 ${stone} 号格`;
        }else feedback=prompt();
      }
      host.announce(prompt());report();
    }
    g.input=function(key){if(key==='left')key='single';if(key==='right')key='double';if(['single','double','select'].includes(key))act(key);};
    g.pointer=function(x,y,type){if(type!=='down'||g.done)return;const s=step();if(['throw','turn','pickup'].includes(s.kind)){act('select');return;}const cell=cells.find(p=>x>p.x+4&&x<p.x+p.w-4&&y>p.y+4&&y<p.y+p.h-4);if(cell)act(s.kind,cell.n);};
    g.update=function(dt){if(this.done)return;elapsed+=dt;clock+=dt;anim=Math.max(0,anim-dt);report();if(elapsed>=limit)this.finish(false,`时间到，已完整走完 ${stone-1} 趟。可以选轻松档，再把石子投远一点。`);};
    g.snapshot=()=>({stage,stone,lives,feet:[...feet],picked,step:{...step(),cells:[...step().cells]},marker:marker(),period,gate,anim,elapsed});
    g.draw=function(){
      const c=this.c;ground(c,360,440);const s=step();
      cells.forEach(p=>{const next=s.cells.includes(p.n);round(c,p.x+2,p.y+2,p.w-4,p.h-4,next?'#c1d2d9':P.ground,1);c.strokeStyle=P.chalk;c.lineWidth=3;c.strokeRect(p.x,p.y,p.w,p.h);text(c,p.n===0?'起点':p.n===9?'天':p.n,p.x+p.w/2,p.y+29,19,P.muted,'center');});
      if(stage==='travel'&&!picked){const p=cells.find(v=>v.n===stone);ellipse(c,p.x+27,p.y+27,11,7,P.clay);text(c,'石',p.x+27,p.y+30,9,P.chalk,'center');}
      feet.forEach((n,i)=>{const p=cells.find(v=>v.n===n),lift=anim>0?Math.sin(anim/220*Math.PI)*12:0;round(c,p.x+p.w/2-7+(i?8:-8),p.y+17-lift,13,22,P.blue,5);});
      round(c,12,48,54,100,P.chalk,4);text(c,'石子',39,69,11,P.muted,'center');text(c,String(stone),39,99,28,P.blue,'center');text(c,`第 ${stone} 趟`,39,129,10,P.muted,'center');
      text(c,s.kind==='double'?'双脚':s.kind==='single'?'单脚':'动作',321,86,12,P.ink,'center');
      text(c,s.kind==='throw'?'投':s.kind==='pickup'?'捡':s.kind==='turn'?'转':'跳',321,119,25,P.blue,'center');
      round(c,8,0,344,43,P.chalk,4);text(c,prompt(),180,17,12,P.ink,'center');
      round(c,51,26,258,7,P.ground,2);round(c,51+(1-gate)/2*258,23,gate*258,13,P.blue,2);ellipse(c,51+marker()*258,29,4,5,P.chalk);
      text(c,'等白点入框',42,202,10,P.muted,'center');text(c,`机会 ${lives}`,321,170,11,P.red,'center');
      if(anim>0)text(c,feedback.length>16?feedback.slice(0,16):feedback,180,388,10,P.ink,'center');
    };
    report();return g;
  }

  const FIELD_DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
  function fieldLane(x,y){return x>=0&&x<=6&&y>=0&&y<=6&&(x%3===0||y%3===0);}
  function fieldNeighbors(p){return Object.values(FIELD_DIRS).map(([dx,dy])=>({x:p.x+dx,y:p.y+dy})).filter(p=>fieldLane(p.x,p.y));}
  const same=(a,b)=>a.x===b.x&&a.y===b.y;
  function fieldNext(from,to){
    const q=[{p:from,first:null}],seen=new Set([`${from.x},${from.y}`]);
    for(let i=0;i<q.length;i++)for(const p of fieldNeighbors(q[i].p)){const key=`${p.x},${p.y}`;if(seen.has(key))continue;const first=q[i].first||p;if(same(p,to))return first;seen.add(key);q.push({p,first});}
    return from;
  }
  function field(host,level=1){
    const g=base(host,360,430),speed=[900,720,560][level],home={x:3,y:6},limit=[65000,55000,45000][level];
    const starts=[{x:3,y:0},{x:0,y:3}].slice(0,level===0?1:2);
    const flags=[{x:0,y:1},{x:5,y:0},{x:6,y:5},{x:1,y:6}];
    let player={...home},guards=starts.map(p=>({...p})),collected=new Set(),lives=3,elapsed=0,nextMove=2000,lastStep=-200,shield=0,feedback='蓝衣服是你，沿田埂找四面小旗';
    function report(){g.report(`旗子 ${collected.size} / 4 · 机会 ${lives} · ${Math.max(0,Math.ceil((limit-elapsed)/1000))} 秒`);}
    function catchPlayer(){
      if(elapsed<shield||same(player,home)||!guards.some(p=>same(p,player)))return;
      lives--;host.sound('miss');feedback='被捉住啦！旗子保留，回起点再来';
      player={...home};guards=starts.map(p=>({...p}));shield=elapsed+1600;nextMove=elapsed+1600;
      report();host.announce(feedback);if(!lives)g.finish(false,`带回了 ${collected.size} 面旗子。下次试试沿外圈绕开守田人。`);
    }
    function move(dx,dy){
      if(g.done||elapsed-lastStep<140)return;
      const next={x:player.x+dx,y:player.y+dy};if(!fieldLane(next.x,next.y)){feedback='稻田不能踩，沿浅色田埂走';return;}
      player=next;lastStep=elapsed;catchPlayer();if(g.done)return;
      flags.forEach((p,i)=>{if(same(player,p)&&!collected.has(i)){collected.add(i);g.points+=100;host.sound('point');feedback=collected.size===4?'四面旗齐了！回下面的起点':'拿到一面旗，继续绕过守田人';host.announce(feedback);}});
      if(collected.size===4&&same(player,home)){g.points+=Math.max(0,Math.ceil((limit-elapsed)/1000))*5;report();g.finish(true,'四面小旗全部带回！这一圈田埂，你跑得最机灵。');}else report();
    }
    g.input=function(key){const d=FIELD_DIRS[key];if(d)move(...d);};
    g.pointer=function(x,y,type){if(type!=='down')return;const p={x:Math.round((x-48)/44),y:Math.round((y-96)/44)};if(Math.abs(p.x-player.x)+Math.abs(p.y-player.y)===1)move(p.x-player.x,p.y-player.y);};
    g.update=function(dt){
      if(this.done)return;elapsed+=dt;
      if(elapsed>=limit){report();this.finish(false,`太阳下山啦，收集了 ${collected.size} 面旗。下次记得还要跑回起点。`);return;}
      while(elapsed>=nextMove&&!this.done){
        guards=guards.map((p,i)=>fieldNext(p,same(player,home)?{x:i?6:0,y:0}:player));nextMove+=speed;catchPlayer();
      }report();
    };
    g.snapshot=()=>({player:{...player},guards:guards.map(p=>({...p})),flags:flags.filter((_,i)=>!collected.has(i)).map(p=>({...p})),lives,collected:collected.size,elapsed,shield});
    g.draw=function(){
      const c=this.c;ground(c,360,430);text(c,'田头田壳 · 追逐改编',180,26,16,P.ink,'center');text(c,'单人挑战电脑守田人 · 非地方原版规则',180,47,10,P.muted,'center');
      round(c,27,75,306,306,P.grass,5);
      for(let y=0;y<7;y++)for(let x=0;x<7;x++){
        const cx=48+x*44,cy=96+y*44;
        if(fieldLane(x,y))round(c,cx-19,cy-19,38,38,P.ground,0);
        else{line(c,[[cx-7,cy+8],[cx-7,cy-10]],P.leaf,2);line(c,[[cx-7,cy],[cx-15,cy-5]],P.leaf,2);line(c,[[cx+6,cy+10],[cx+6,cy-7]],P.leaf,2);line(c,[[cx+6,cy+1],[cx+13,cy-4]],P.leaf,2);}
      }
      round(c,161,341,38,38,P.chalk,5);text(c,'家',180,375,10,P.blue,'center');
      flags.forEach((p,i)=>{if(collected.has(i))return;const x=48+p.x*44,y=96+p.y*44;line(c,[[x-4,y+12],[x-4,y-14]],P.clay,2);round(c,x-4,y-14,18,12,P.gold,1);text(c,String(i+1),x+4,y-4,9,P.ink,'center');});
      guards.forEach(p=>{const x=48+p.x*44,y=96+p.y*44;child(c,x,y+12,P.red,.52);text(c,'捉',x,y-24,9,P.red,'center');});
      const x=48+player.x*44,y=96+player.y*44;
      if(elapsed<shield){c.strokeStyle=P.blue;c.lineWidth=2;c.beginPath();c.arc(x,y,20,0,Math.PI*2);c.stroke();}
      child(c,x,y+14,P.blue,.62);text(c,'你',x,y-27,10,P.blue,'center');
      text(c,feedback,180,408,10,P.ink,'center');
    };
    report();return g;
  }

  function marble(host,level=1){
    const g=base(host),center={x:180,y:155},radius=99,origin={x:180,y:357},goal=[2,3,4][level],maxShots=[7,6,5][level];
    const layout=[{x:180,y:164},{x:141,y:130},{x:219,y:130},{x:180,y:100}];
    const targets=layout.slice(0,goal).map((p,i)=>({...p,vx:0,vy:0,r:10,color:[P.red,P.gold,P.leaf,P.blue][i],out:false}));
    let ball={...origin,vx:0,vy:0,r:11},angle=0,power=.7,shots=0,hits=0,moving=false,shotTime=0,drag=null,feedback='按住蓝珠，向后拉，再松手';
    function report(){g.report(`出圈 ${hits} / ${goal} · 剩 ${maxShots-shots} 次`);}
    function fire(){if(g.done||moving)return;shots++;moving=true;shotTime=0;ball.vx=Math.sin(angle)*(250+power*470);ball.vy=-Math.cos(angle)*(250+power*470);feedback='看准对方的珠子，一弹就走';host.sound('tap');report();}
    g.input=function(key){
      if(this.done||moving)return;
      if(key==='left')angle=clamp(angle-.08,-1.2,1.2);if(key==='right')angle=clamp(angle+.08,-1.2,1.2);
      if(key==='up')power=clamp(power+.1,.15,1);if(key==='down')power=clamp(power-.1,.15,1);
      if(key==='select'||key==='shoot')fire();
    };
    g.pointer=function(x,y,type){
      if(this.done||moving)return;
      if(type==='cancel'){drag=null;return;}
      if(type==='down'&&Math.hypot(x-ball.x,y-ball.y)<48)drag={x,y,valid:false};
      if((type==='move'||type==='up')&&drag){
        const dx=drag.x-x,dy=drag.y-y,dist=Math.hypot(dx,dy);
        drag.valid=dist>=9&&dy<-3;
        if(drag.valid){angle=clamp(Math.atan2(dx,-dy),-1.2,1.2);power=clamp(dist/85,.15,1);}
        if(type==='up'){const valid=drag.valid;drag=null;if(valid)fire();else feedback='向后拉蓝珠再松手，或用下方按钮发射';}
      }
    };
    function settle(){moving=false;ball={...origin,vx:0,vy:0,r:11};targets.forEach(b=>{b.vx=0;b.vy=0;});feedback='珠子停稳了，再瞄下一颗';if(shots>=maxShots)g.finish(false,`弹出了 ${hits} 颗珠子。可以斜着打，把珠子推过粉笔圈。`);}
    function physics(dt){
      const all=[ball,...targets.filter(b=>!b.out)];
      all.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;const friction=Math.exp(-1.45*dt);b.vx*=friction;b.vy*=friction;if(b.x<b.r+6){b.x=b.r+6;b.vx=Math.abs(b.vx)*.6;}if(b.x>354-b.r){b.x=354-b.r;b.vx=-Math.abs(b.vx)*.6;}if(b.y<b.r+51){b.y=b.r+51;b.vy=Math.abs(b.vy)*.6;}if(b.y>399-b.r){b.y=399-b.r;b.vy=-Math.abs(b.vy)*.6;}});
      for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
        const a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=a.r+b.r)continue;
        const nx=d?dx/d:1,ny=d?dy/d:0,overlap=(a.r+b.r-d)/2;a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
        const relative=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
        if(relative<0){const impulse=-.94*relative;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;host.sound('tap');}
      }
      targets.forEach(b=>{if(!b.out&&Math.hypot(b.x-center.x,b.y-center.y)>radius+b.r){b.out=true;hits++;g.points+=100;host.sound('point');feedback='弹出圈了！这颗算你的';report();}});
      if(hits===goal){g.points+=(maxShots-shots)*50;report();g.finish(true,`${goal} 颗玻璃珠全部弹出圈！口袋里又多了叮当作响的快乐。`);return;}
      if(shotTime>=5000||all.every(b=>Math.hypot(b.vx,b.vy)<7))settle();
    }
    g.update=function(dt){if(this.done||!moving)return;let left=Math.min(dt,100);while(left>0&&moving&&!this.done){const ms=Math.min(left,1000/120);shotTime+=ms;physics(ms/1000);left-=ms;}};
    g.snapshot=()=>({ball:{...ball},targets:targets.filter(b=>!b.out).map(b=>({...b})),angle,power,shots,hits,moving,dragging:!!drag,maxShots,goal});
    function drawBall(c,b){ellipse(c,b.x+2,b.y+3,b.r,b.r,P.shade);ellipse(c,b.x,b.y,b.r,b.r,b.color||P.blue);ellipse(c,b.x-3,b.y-3,b.r/3,b.r/3,P.chalk);line(c,[[b.x+2,b.y-b.r+3],[b.x-3,b.y+b.r-3]],P.chalk,1);}
    g.draw=function(){
      const c=this.c;ground(c,360,420);text(c,'弹玻璃珠',180,27,17,P.ink,'center');text(c,'把彩珠弹出粉笔圈',180,46,11,P.muted,'center');
      c.strokeStyle=P.chalk;c.lineWidth=4;c.setLineDash([10,3]);c.beginPath();c.arc(center.x,center.y,radius,0,Math.PI*2);c.stroke();c.setLineDash([]);
      targets.forEach(b=>{if(!b.out)drawBall(c,b);});
      if(!moving){const len=48+power*57;c.setLineDash([4,5]);line(c,[[ball.x,ball.y],[ball.x+Math.sin(angle)*len,ball.y-Math.cos(angle)*len]],P.blue,2);c.setLineDash([]);text(c,`力度 ${Math.round(power*100)}%`,180,299,11,P.muted,'center');if(drag)line(c,[[ball.x,ball.y],[ball.x-Math.sin(angle)*power*65,ball.y+Math.cos(angle)*power*65]],P.red,2);}
      drawBall(c,ball);text(c,feedback,180,413,10,P.ink,'center');
    };
    report();return g;
  }
  Object.assign(Games,{rope,hop,field,marble});
  Object.assign(Games.helpers,{hopRoute,fieldLane,fieldNext});
  Games.draw.outdoorChild=child;
  if(typeof module!=='undefined'&&module.exports)module.exports={rope,hop,field,marble,hopRoute,fieldLane,fieldNext};
})(typeof window!=='undefined'?window:globalThis);
