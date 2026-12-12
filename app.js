const $=s=>document.querySelector(s);
window.DICT={
 en:{title:"Aetheria",name:"Aetheria",coins:"Coins",act:"Act",help:"Move with WASD or the arrow keys. Press E or Space to till soil, plant a seed and harvest. Seeds cost 2 coins and a harvest pays 10.",m_till:"Soil tilled.",m_plant:"Seed planted.",m_grow:"Still growing.",m_harvest:"Harvested! +10 coins",m_poor:"You need 2 coins for seeds.",m_cow:"Moo!"},
 id:{title:"Aetheria",name:"Aetheria",coins:"Koin",act:"Aksi",help:"Gerak dengan WASD atau tombol panah. Tekan E atau Spasi untuk mencangkul, menanam, dan panen. Benih seharga 2 koin, hasil panen bernilai 10.",m_till:"Tanah dicangkul.",m_plant:"Benih ditanam.",m_grow:"Masih tumbuh.",m_harvest:"Panen! +10 koin",m_poor:"Butuh 2 koin untuk benih.",m_cow:"Mooo!"}
};
const cv=$("#c"),g=cv.getContext("2d"),T=32,W=24,H=16,DAY=90,GROW=14;
const tile=Array.from({length:H},()=>Array(W).fill(0)),timer={};
for(let y=7;y<10;y++)for(let x=9;x<12;x++)tile[y][x]=1;
const trees=[[3,3],[5,10],[10,2],[14,12],[20,9],[8,14],[1,8],[22,13],[13,5]];
const solid=new Set(trees.map(([x,y])=>x+","+y));
for(let y=2;y<5;y++)for(let x=16;x<21;x++)solid.add(x+","+y);
const blocked=(x,y)=>x<0||y<0||x>=W||y>=H||solid.has(x+","+y);
const hit=(x,y,r=9)=>[[-r,-r],[r,-r],[-r,r],[r,r]].some(([a,b])=>blocked(Math.floor((x+a)/T),Math.floor((y+b)/T)));
const P={x:12*T,y:12*T,fx:0,fy:1},keys={};
const cows=[{x:6*T,y:5*T,dx:0,dy:0,t:0},{x:18*T,y:11*T,dx:0,dy:0,t:0}];
let coins=4,time=0,msg="",msgT=0;
const say=k=>{msg=I.t(k);msgT=2.2};
const DIRS=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];
function act(){
 const tx=P.x+P.fx*T*.8,ty=P.y+P.fy*T*.8;
 if(cows.some(c=>Math.hypot(c.x-tx,c.y-ty)<24))return say("m_cow");
 const cx=Math.floor(tx/T),cy=Math.floor(ty/T);if(blocked(cx,cy))return;
 const k=cx+","+cy,v=tile[cy][cx];
 if(v===0){tile[cy][cx]=1;say("m_till")}
 else if(v===1){if(coins<2)return say("m_poor");coins-=2;tile[cy][cx]=2;timer[k]=0;say("m_plant")}
 else if(v===2)say("m_grow");
 else{tile[cy][cx]=1;coins+=10;say("m_harvest")}
}
const KM={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
addEventListener("keydown",e=>{if(KM[e.code]){keys[KM[e.code]]=1;e.preventDefault()}else if((e.code==="KeyE"||e.code==="Space")&&!e.repeat){act();e.preventDefault()}});
addEventListener("keyup",e=>{if(KM[e.code])keys[KM[e.code]]=0});
document.querySelectorAll("[data-k]").forEach(b=>{const k=b.dataset.k;
 b.addEventListener("pointerdown",e=>{e.preventDefault();k==="a"?act():keys[k]=1});
 ["pointerup","pointerleave","pointercancel"].forEach(n=>b.addEventListener(n,()=>{if(k!=="a")keys[k]=0}));
});
function update(dt){
 time+=dt;msgT-=dt;
 let mx=(keys.r|0)-(keys.l|0),my=(keys.d|0)-(keys.u|0);
 if(mx||my){
  if(Math.abs(mx)>Math.abs(my)){P.fx=Math.sign(mx);P.fy=0}else{P.fx=0;P.fy=Math.sign(my)}
  const l=Math.hypot(mx,my);mx/=l;my/=l;
  const nx=P.x+mx*110*dt,ny=P.y+my*110*dt;
  if(!hit(nx,P.y))P.x=nx;if(!hit(P.x,ny))P.y=ny;
 }
 for(const k in timer){timer[k]+=dt;if(timer[k]>=GROW){const[x,y]=k.split(",");tile[y][x]=3;delete timer[k]}}
 cows.forEach(c=>{
  c.t-=dt;if(c.t<=0){c.t=1+Math.random()*2;[c.dx,c.dy]=DIRS[Math.floor(Math.random()*DIRS.length)]}
  const nx=c.x+c.dx*22*dt,ny=c.y+c.dy*22*dt;
  if(!hit(nx,c.y,12)&&Math.hypot(nx-P.x,c.y-P.y)>26)c.x=nx;
  if(!hit(c.x,ny,12)&&Math.hypot(c.x-P.x,ny-P.y)>26)c.y=ny;
 });
}
function draw(){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const v=tile[y][x];g.fillStyle=v?"#7a5a3c":((x+y)%2?"#7fae6a":"#78a763");g.fillRect(x*T,y*T,T,T);
  if(v===2){g.fillStyle="#4d8a3a";g.fillRect(x*T+14,y*T+14,4,12);g.fillRect(x*T+9,y*T+14,5,4);g.fillRect(x*T+18,y*T+12,5,4)}
  if(v===3){g.fillStyle="#e8912d";g.beginPath();g.arc(x*T+16,y*T+18,9,0,7);g.fill();g.fillStyle="#4d8a3a";g.fillRect(x*T+14,y*T+6,4,6)}
 }
 g.fillStyle="#3f8aa8";g.beginPath();g.roundRect(16*T,2*T,5*T,3*T,24);g.fill();
 const items=[];
 trees.forEach(([x,y])=>items.push([y*T+T,()=>{g.fillStyle="#6b4a2b";g.fillRect(x*T+12,y*T+14,8,18);g.fillStyle="#3f6b3a";g.beginPath();g.arc(x*T+16,y*T+10,18,0,7);g.fill()}]));
 cows.forEach(c=>items.push([c.y+8,()=>{g.fillStyle="#f3efe6";g.fillRect(c.x-14,c.y-8,28,16);g.fillRect(c.x+10,c.y-12,10,10);g.fillStyle="#2b3a4a";g.fillRect(c.x-8,c.y-6,7,6);g.fillRect(c.x+2,c.y,6,5)}]));
 items.push([P.y+10,()=>{g.fillStyle="rgba(0,0,0,.2)";g.beginPath();g.ellipse(P.x,P.y+10,9,4,0,0,7);g.fill();g.fillStyle="#3f6b8a";g.fillRect(P.x-8,P.y-6,16,16);g.fillStyle="#e5b98f";g.beginPath();g.arc(P.x,P.y-12,7,0,7);g.fill();g.fillStyle="#e8912d";g.fillRect(P.x-8,P.y-20,16,5)}]);
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 const cx=Math.floor((P.x+P.fx*T*.8)/T),cy=Math.floor((P.y+P.fy*T*.8)/T);
 if(!blocked(cx,cy)){g.strokeStyle="#f4b24f";g.lineWidth=2;g.strokeRect(cx*T+1,cy*T+1,T-2,T-2)}
 const hour=(6+(time%DAY)/DAY*24)%24,l=hour>=6&&hour<=18?Math.sin(Math.PI*(hour-6)/12):0;
 g.fillStyle=`rgba(8,23,31,${(.55*(1-Math.min(1,l*1.6))).toFixed(2)})`;g.fillRect(0,0,cv.width,cv.height);
 $("#coins").textContent=`${I.t("coins")}: ${coins}`;
 $("#clock").textContent=String(Math.floor(hour)).padStart(2,"0")+":"+String(Math.floor(hour%1*60)).padStart(2,"0");
 $("#msg").textContent=msgT>0?msg:"";
}
let last=performance.now();
(function loop(n){const dt=Math.min(.05,(n-last)/1000);last=n;update(dt);draw();requestAnimationFrame(loop)})(last);
