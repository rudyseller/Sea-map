"use strict";
const $=i=>document.getElementById(i),M=MAP,LO=173.78,LA=-34.975,KX=91320,KY=110940;
const X=o=>(o-LO)*KX,Y=a=>-(a-LA)*KY,lon=x=>x/KX+LO,lat=y=>LA-y/KY;
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const COL=["#fdf6d8","#e3f3ee","#c4e6ee","#9fd2e8","#74b8dc","#4693c6","#24689f","#123f6b"];
const SPOTS=[{id:"s1",n:"Spot 1, north tip",t:"1",o:173.77342,a:-34.9724},{id:"s2",n:"Spot 2, middle",t:"2",o:173.77485,a:-34.9772},{id:"s3",n:"Spot 3, west",t:"3",o:173.76516,a:-34.98304}];
let marks=load("marks",[]),track=load("track",[]),target=load("target","s1"),L=Object.assign({est:1,reef:1,old:1,shade:1},load("layers",{}));
let pos=null,watch=null,follow=false,rec=false,wake=null,cx=X(173.7735),cy=Y(-34.977),z=.13,dirty=true;
const pts=()=>[...SPOTS,...marks],tgt=()=>pts().find(p=>p.id===target)||SPOTS[0];
const P=(rs,close)=>{const p=new Path2D();for(const r of rs){r.forEach((q,i)=>i?p.lineTo(X(q[0]),Y(q[1])):p.moveTo(X(q[0]),Y(q[1])));if(close)p.closePath()}return p};
const fill=M.fill.map(f=>P(f[2],1)),land=P(M.land,1),reef=P(M.reef,1);
const by=a=>{const m={};for(const[v,l]of a)(m[v]??=[]).push(l);return Object.entries(m).map(([v,l])=>[+v,P(l)])};
const con=by(M.con),est=by(M.est),old=P(M.old);
const G=Uint8Array.from(atob(M.grid.d),c=>c.charCodeAt(0)),LV=[2,5,10,15,20,30,50,100];
function band(o,a){const i=Math.round((o-M.b[0])/M.grid.dx),j=Math.round((a-M.b[1])/M.grid.dy);if(i<0||j<0||i>=M.grid.w||j>=M.grid.h)return"Off map";const v=G[j*M.grid.w+i];if(v===255)return"Land";let k=LV.findIndex(l=>v/2<l);return`${k?LV[k-1]:0}–${LV[k]} m`}
const cv=$("c"),g=cv.getContext("2d");let W=0,H=0,dp=1;
new ResizeObserver(()=>{dp=Math.min(devicePixelRatio||1,3);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dp;cv.height=H*dp;dirty=true}).observe($("w"));
const sx=x=>(x-cx)*z+W/2,sy=y=>(y-cy)*z+H/2;
function text(s,x,y,f,c,al="center"){g.font=f;g.textAlign=al;g.textBaseline="middle";g.lineWidth=3.5;g.lineJoin="round";g.strokeStyle="#fff";g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)}
function draw(){
 g.setTransform(dp,0,0,dp,0,0);g.fillStyle="#24689f";g.fillRect(0,0,W,H);
 g.setTransform(dp*z,0,0,dp*z,dp*(W/2-cx*z),dp*(H/2-cy*z));const px=1/z;
 if(L.shade)fill.forEach((p,i)=>{g.fillStyle=COL[i];g.fill(p,"evenodd")});else{g.fillStyle="#d3e9f3";g.fillRect(X(M.b[0]),Y(M.b[3]),(M.b[2]-M.b[0])*KX,(M.b[3]-M.b[1])*KY)}
 if(L.reef){g.fillStyle="#8a4b1f55";g.fill(reef,"evenodd");g.strokeStyle="#7a3e14";g.lineWidth=1.3*px;g.stroke(reef)}
 const E=L.est?est.filter(([v])=>z>.3||(z>.09&&v%2===0)):[];
 g.strokeStyle="#0c3557aa";g.lineWidth=.9*px;g.setLineDash([5*px,4*px]);for(const[,p]of E)g.stroke(p);g.setLineDash([]);
 g.strokeStyle="#0c3557";for(const[v,p]of con){g.lineWidth=(v===20?2:1.2)*px;g.stroke(p)}
 g.fillStyle="#e6d9b4";g.fill(land,"evenodd");g.strokeStyle="#6b5a32";g.lineWidth=px;g.stroke(land);
 g.lineJoin=g.lineCap="round";if(L.old){g.strokeStyle="#ff5a00";g.lineWidth=3*px;g.stroke(old)}
 if(track.length){g.strokeStyle="#d6127e";g.lineWidth=3.5*px;for(const s of track){g.beginPath();s.forEach((q,i)=>i?g.lineTo(X(q[0]),Y(q[1])):g.moveTo(X(q[0]),Y(q[1])));g.stroke()}}
 const T=tgt();if(pos){g.strokeStyle="#c4122f";g.lineWidth=2*px;g.setLineDash([9*px,7*px]);g.beginPath();g.moveTo(X(pos.o),Y(pos.a));g.lineTo(X(T.o),Y(T.a));g.stroke();g.setLineDash([])}
 g.setTransform(dp,0,0,dp,0,0);
 const used=pts().map(p=>[sx(X(p.o)),sy(Y(p.a))]),lab=(arr,f,c,gap)=>{for(const[v,l]of arr){let d=gap*.6,a=null;for(const q of l){const x=sx(X(q[0])),y=sy(Y(q[1]));if(a)d+=Math.hypot(x-a[0],y-a[1]);a=[x,y];if(d>gap&&x>12&&y>12&&x<W-12&&y<H-12&&!used.some(u=>Math.abs(u[0]-x)<30&&Math.abs(u[1]-y)<22)){used.push(a);d=0;text(v,x,y,f,c)}}}};
 lab(M.con.filter(c=>c[0]>=10||z>.2),"700 13px -apple-system,system-ui","#0c3557",150);
 if(z>.2&&L.est)lab(M.est.filter(([v])=>z>.3||v%2===0),"400 12px -apple-system,system-ui","#35607e",190);
 for(const[n,o,a]of[["Stephenson Island",173.7825,-34.9632],["Cone Island",173.768,-34.9533],["Tauranga Bay",173.7815,-35.0085]])text(n,sx(X(o)),sy(Y(a)),"italic 600 14px -apple-system,system-ui","#4a3d1e");
 for(const p of pts()){const x=sx(X(p.o)),y=sy(Y(p.a));g.beginPath();g.arc(x,y,p.id===T.id?15:12,0,7);g.fillStyle=p.t?"#c4122f":"#5b2a86";g.fill();g.lineWidth=2.5;g.strokeStyle="#fff";g.stroke();g.fillStyle="#fff";g.font="700 14px -apple-system,system-ui";g.textAlign="center";g.textBaseline="middle";g.fillText(p.t||"★",x,y+.5);if(!p.t&&z>.12)text(p.n,x+18,y,"600 13px -apple-system,system-ui","#5b2a86","left")}
 if(pos){const x=sx(X(pos.o)),y=sy(Y(pos.a));g.beginPath();g.arc(x,y,Math.max(pos.acc*z,10),0,7);g.fillStyle="#0a7cff33";g.fill();g.save();g.translate(x,y);g.lineWidth=3;g.strokeStyle="#fff";g.fillStyle="#0a5cff";g.beginPath();if(pos.h!=null){g.rotate(pos.h*Math.PI/180);g.moveTo(0,-17);g.lineTo(11,13);g.lineTo(0,7);g.lineTo(-11,13);g.closePath()}else g.arc(0,0,9,0,7);g.stroke();g.fill();g.restore()}
 let n=[50,100,200,500,1000,2000,5000].filter(v=>v*z<W*.4).pop()||50;g.fillStyle="#0b2536";g.fillRect(14,H-18,n*z,4);text(n<1000?n+" m":n/1000+" km",14+n*z/2,H-30,"700 13px -apple-system,system-ui","#0b2536");
}
const loop=()=>{if(dirty){dirty=false;draw()}requestAnimationFrame(loop)};
function dist(a,b){const e=(b.o-a.o)*KX,n=(b.a-a.a)*KY;return[Math.hypot(e,n),(Math.atan2(e,n)*180/Math.PI+360)%360]}
const fmt=d=>d<1000?Math.round(d)+" m":(d/1000).toFixed(2)+" km";
function hud(){const t=tgt();$("gn").textContent=t.n;
 if(pos){const[d,b]=dist(pos,t);$("gd").textContent=`${fmt(d)}, bearing ${String(Math.round(b)%360).padStart(3,"0")}° true`;$("ap").setAttribute("transform",`rotate(${b})`);
  $("dep").textContent=band(pos.o,pos.a);$("spd").textContent=pos.s==null?"–":(pos.s*1.943844).toFixed(1);$("acc").textContent="±"+Math.round(pos.acc)+" m"}
 else $("gd").textContent=`${band(t.o,t.a)}. Tap to choose another spot`;dirty=true}
const say=(s,t)=>{$("msg").textContent=s;if(t)setTimeout(()=>{if($("msg").textContent===s)$("msg").textContent=""},t)};
async function lock(){try{wake=await navigator.wakeLock?.request("screen")}catch{}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&watch!=null){lock();seg=true}});
let seg=true,saved=0;
function fix(p){const c=p.coords,first=!pos;pos={o:c.longitude,a:c.latitude,acc:c.accuracy,s:c.speed,h:c.speed>.4&&c.heading!=null&&!isNaN(c.heading)?c.heading:null,t:p.timestamp};
 const off=band(pos.o,pos.a)==="Off map";
 if($("msg").textContent.startsWith("Waiting"))say("");
 if(first){follow=!off;if(!off&&z<.2)z=.25;say(off?"GPS is working, but you are outside this map.":"GPS is on. Keep this screen open while tracking.",6000)}
 if(rec&&pos.acc<40){if(seg||!track.length){track.push([]);seg=false}const s=track.at(-1),l=s.at(-1);if(!l||dist({o:l[0],a:l[1]},pos)[0]>6){s.push([+pos.o.toFixed(6),+pos.a.toFixed(6),pos.t]);if(Date.now()-saved>5000){saved=Date.now();if(!save("track",track))say("Phone storage is full. Track is not being saved.")}}}
 if(follow){cx=X(pos.o);cy=Y(pos.a)}ui();hud()}
function bad(e){if(e.code===1){stop();say("Location is blocked. In iPhone Settings, open Privacy & Security, Location Services, Safari Websites, and choose While Using.")}else say("Waiting for a GPS signal. Move clear of the cabin if this stays.")}
function start(){if(!navigator.geolocation)return say("This browser has no GPS access.");say("Finding your position…");seg=true;watch=navigator.geolocation.watchPosition(fix,bad,{enableHighAccuracy:true,maximumAge:1000,timeout:20000});lock();ui()}
function stop(){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;pos=null;if(rec)save("track",track);rec=follow=false;wake?.release?.();for(const i of["dep","spd","acc"])$(i).textContent="–";ui();hud()}
function ui(){$("gps").textContent=watch!=null?"Stop GPS":"Start GPS";$("gps").className=watch!=null?"":"p";$("rec").textContent=rec?"Stop track":"Record";$("rec").className=rec?"rec":"";$("fol").className=follow?"on":""}
$("gps").onclick=()=>watch!=null?(stop(),say("GPS stopped.",3000)):start();
$("rec").onclick=()=>{rec=!rec;seg=true;if(rec&&watch==null)start();if(!rec){save("track",track);say("Track saved on this phone.",4000)}ui()};
$("fol").onclick=()=>{if(!pos)return say("Start GPS first.",3000);follow=!follow;if(follow){cx=X(pos.o);cy=Y(pos.a)}ui();dirty=true};
$("mark").onclick=()=>{const q=pos||{o:lon(cx),a:lat(cy)},n=marks.reduce((m,k)=>Math.max(m,k.i||0),0)+1;marks.push({id:"m"+Date.now(),i:n,n:"Mark "+n,o:+q.o.toFixed(6),a:+q.a.toFixed(6)});save("marks",marks);say(pos?`Mark ${n} saved at your position.`:`Mark ${n} saved at the centre of the map.`,4000);hud()};
const zoom=(f,x=W/2,y=H/2)=>{const n=Math.min(3,Math.max(.03,z*f));if(!follow){cx+=(x-W/2)*(1/z-1/n);cy+=(y-H/2)*(1/z-1/n)}z=n;dirty=true};
$("in").onclick=()=>zoom(1.6);$("out").onclick=()=>zoom(1/1.6);
const T=new Map;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);T.set(e.pointerId,[e.offsetX,e.offsetY])};
cv.onpointermove=e=>{const o=T.get(e.pointerId);if(!o)return;const n=[e.offsetX,e.offsetY];if(T.size===1){if(follow&&Math.hypot(n[0]-o[0],n[1]-o[1])<2)return;follow=false;ui();cx-=(n[0]-o[0])/z;cy-=(n[1]-o[1])/z}else{const q=[...T].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(o[0]-q[0],o[1]-q[1]),b=Math.hypot(n[0]-q[0],n[1]-q[1]);if(a>5)zoom(b/a,(n[0]+q[0])/2,(n[1]+q[1])/2)}T.set(e.pointerId,n);cx=Math.max(X(M.b[0]),Math.min(X(M.b[2]),cx));cy=Math.max(Y(M.b[3]),Math.min(Y(M.b[1]),cy));dirty=true};
cv.onpointerup=cv.onpointercancel=e=>T.delete(e.pointerId);cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,e.offsetX,e.offsetY)};
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),dm=(v,p,n)=>{v=Math.abs(v);return`${Math.floor(v)}° ${((v%1)*60).toFixed(3)}' ${v>90?p:n}`};
function spots(){$("body").innerHTML="<h2>Go to</h2>"+pts().map(p=>`<div class="m"><div>${esc(p.n)}<small>${dm(p.a,"E","S")}, ${dm(p.o,"E","S")}<br>${band(p.o,p.a)}${pos?", "+fmt(dist(pos,p)[0])+" away":""}</small></div><button data-go="${p.id}">Go</button>${p.t?"<i></i>":`<button data-del="${p.id}">Delete</button>`}</div>`).join("")+`<button class="full" data-x="gpx">Export marks and track (GPX)</button><button class="full" data-x="close">Close</button>`;$("sheet").className="o"}
function layers(){$("body").innerHTML="<h2>Map layers</h2>"+[["est","Estimated contours (dashed)"],["reef","Rocky reef (brown)"],["old","Track from 31 December (orange)"],["shade","Depth colours"]].map(([k,n])=>`<label><input type="checkbox" data-l="${k}" ${L[k]?"checked":""}>${n}</label>`).join("")+`<p><b>Not for navigation.</b> Solid lines are from LINZ chart NZ 5114. Dashed lines and colours are estimated between them, so they won't show unknown reefs or pinnacles. Depths are at low tide on the chart. Use your sounder.</p><p>Recording pauses if the phone locks or you switch apps. Marks and tracks stay on this phone.</p><p>Contours and coastline: LINZ, CC BY 4.0. Reef: NIWA-hosted layer digitised from chart NZ 512.</p><button class="full" data-x="clear">Clear my recorded track</button><button class="full" data-x="close">Close</button>`;$("sheet").className="o"}
$("go").onclick=spots;$("lay").onclick=layers;
let sure=0;$("sheet").onclick=e=>{const d=e.target.dataset;if(e.target===$("sheet")||d.x==="close")$("sheet").className="";
 if(d.go){target=d.go;save("target",target);const p=tgt();$("sheet").className="";if(!follow){cx=X(p.o);cy=Y(p.a)}hud()}
 if(d.del){if(sure!==d.del){sure=d.del;e.target.textContent="Sure?";return}marks=marks.filter(m=>m.id!==d.del);save("marks",marks);spots();hud()}
 if(d.x==="clear"){if(sure!=="t"){sure="t";e.target.textContent="Tap again to clear";return}sure=0;track=[];seg=true;save("track",track);$("sheet").className="";dirty=true}
 if(d.x==="gpx")gpx()};
$("sheet").onchange=e=>{const l=e.target.dataset.l;if(l){L[l]=e.target.checked?1:0;save("layers",L);dirty=true}};
async function gpx(){const s=`<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Sea map" xmlns="http://www.topografix.com/GPX/1/1">\n`+pts().map(p=>`<wpt lat="${p.a}" lon="${p.o}"><name>${esc(p.n)}</name></wpt>`).join("\n")+(track.length?`\n<trk><name>My track</name>${track.map(q=>`<trkseg>${q.map(r=>`<trkpt lat="${r[1]}" lon="${r[0]}"><time>${new Date(r[2]).toISOString()}</time></trkpt>`).join("")}</trkseg>`).join("")}</trk>`:"")+"\n</gpx>";
 const f=new File([s],"sea-map.gpx",{type:"application/gpx+xml"});try{if(navigator.canShare?.({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==="AbortError")return}const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;a.click()}
ui();hud();loop();
navigator.storage?.persist?.();if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
