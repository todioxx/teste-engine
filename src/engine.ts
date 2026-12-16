import {avatarFrame,type Facing} from "./avatarSprite";
import {W,H,ITEMS,START,blocked,inside,type Item} from "./world";
type Point={x:number;y:number};
const TILE_W=48,TILE_H=24;
const key=(p:Point)=>p.x+","+p.y;
const canvas=document.createElement("canvas");
canvas.width=800;canvas.height=540;canvas.style.cssText="width:100%;height:100%;object-fit:contain;image-rendering:pixelated;touch-action:none;display:block";
const ctx=canvas.getContext("2d")!;
ctx.imageSmoothingEnabled=false;
const origin={x:400,y:110};
function iso(x:number,y:number){return {x:origin.x+(x-y)*TILE_W/2,y:origin.y+(x+y)*TILE_H/2};}
function diamond(x:number,y:number,fill:string,stroke="#554b65"){const p=iso(x,y);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+24,p.y+12);ctx.lineTo(p.x,p.y+24);ctx.lineTo(p.x-24,p.y+12);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.stroke();}
function rect(x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h);}
function path(start:Point,end:Point):Point[]{if(!inside(end.x,end.y)||blocked.has(key(end)))return [];const q=[start],prev=new Map<string,Point|null>([[key(start),null]]);for(let i=0;i<q.length;i++){const p=q[i];if(key(p)===key(end))break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const n={x:p.x+dx,y:p.y+dy};if(inside(n.x,n.y)&&!blocked.has(key(n))&&!prev.has(key(n))){prev.set(key(n),p);q.push(n);}}}if(!prev.has(key(end)))return [];const out:Point[]=[];let cur:Point|null=end;while(cur&&key(cur)!==key(start)){out.unshift(cur);cur=prev.get(key(cur))??null;}return out;}
function furniture(item:Item){const p=iso(item.x,item.y);const x=p.x,y=p.y+12;if(item.kind==="shelf"){rect(x-16,y-42,32,45,"#55334c");rect(x-13,y-39,26,35,"#aa7157");for(let i=0;i<3;i++){rect(x-11,y-36+i*11,22,8,"#443b62");for(let j=0;j<5;j++)rect(x-10+j*4,y-35+i*11,3,7,["#e7ad70","#79b6b1","#c883a0","#e0cf83"][((i+j)%4)]);}}else if(item.kind==="desk"){rect(x-16,y-9,32,10,"#c58b5f");rect(x-13,y+1,4,13,"#68435a");rect(x+9,y+1,4,13,"#68435a");rect(x-6,y-13,14,5,"#f0dcab");}else if(item.kind==="portal"){rect(x-13,y-38,26,42,"#8063b1");rect(x-9,y-34,18,34,"#332b62");rect(x-5,y-29,10,23,"#70c5c0");}else{rect(x-3,y-2,6,13,"#9c6d59");rect(x-13,y-23,26,24,"#417c66");rect(x-8,y-30,16,15,"#5ca080");}}
function avatar(x:number,y:number,phase:number,facing:Facing){const p=iso(x,y);const frame=avatarFrame(facing,phase);ctx.drawImage(frame,Math.round(p.x-20),Math.round(p.y-45),40,72);}
export function startEngine(host:HTMLElement,onInteract:(item:Item)=>void){host.appendChild(canvas);let player={...START},route:Point[]=[],hover:Point|null=null,last=0,walk=0,facing:Facing="se",moving=false;const pick=(clientX:number,clientY:number)=>{const r=canvas.getBoundingClientRect();const scale=Math.min(r.width/800,r.height/540);const ox=(r.width-800*scale)/2,oy=(r.height-540*scale)/2;const sx=(clientX-r.left-ox)/scale-origin.x,sy=(clientY-r.top-oy)/scale-origin.y-12;const a=sx/24,b=sy/12;return {x:Math.floor((a+b)/2+0.5),y:Math.floor((b-a)/2+0.5)};};
const click=(e:PointerEvent)=>{const p=pick(e.clientX,e.clientY);const item=ITEMS.find(i=>i.x===p.x&&i.y===p.y);if(item){onInteract(item);return;}route=path(player,p);moving=route.length>0;};
const move=(e:KeyboardEvent)=>{const dirs:Record<string,Point>={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},w:{x:0,y:-1},s:{x:0,y:1},a:{x:-1,y:0},d:{x:1,y:0}};const d=dirs[e.key];if(!d)return;if(["INPUT","TEXTAREA"].includes((e.target as HTMLElement)?.tagName))return;e.preventDefault();route=path(player,{x:player.x+d.x,y:player.y+d.y});moving=route.length>0;};
const pointer=(e:PointerEvent)=>{hover=pick(e.clientX,e.clientY);};
canvas.addEventListener("pointerdown",click);canvas.addEventListener("pointermove",pointer);window.addEventListener("keydown",move);
let frame=0,alive=true;
function draw(t:number){if(!alive)return;frame=requestAnimationFrame(draw);ctx.clearRect(0,0,800,540);rect(0,0,800,540,"#19192b");rect(0,0,800,105,"#27263e");rect(0,105,800,4,"#d4a16f");
ctx.font="bold 18px monospace";ctx.fillStyle="#f1d7aa";ctx.fillText("BIBLIOTECA CENTRAL",25,38);ctx.font="12px monospace";ctx.fillStyle="#a9a7c4";ctx.fillText("Um mundo de historias para explorar",25,60);
for(let s=0;s<W+H-1;s++)for(let x=0;x<W;x++){const y=s-x;if(y<0||y>=H)continue;diamond(x,y,(x+y)%2?"#b89a82":"#c6a88c");}
if(hover&&inside(hover.x,hover.y)&&!blocked.has(key(hover)))diamond(hover.x,hover.y,"#d7c6a2","#f9d995");
const entities=[...ITEMS.map(i=>({sort:i.x+i.y,draw:()=>furniture(i)})),{sort:player.x+player.y,draw:()=>avatar(player.x,player.y,moving?walk:0,facing)}];entities.sort((a,b)=>a.sort-b.sort).forEach(e=>e.draw());
rect(0,498,800,42,"#242438");ctx.font="13px monospace";ctx.fillStyle="#e4d7c8";ctx.fillText("Clique no piso para andar  •  Clique nos objetos para explorar  •  WASD / setas",18,523);
if(t-last>170&&route.length){const next=route.shift()!;const dx=next.x-player.x,dy=next.y-player.y;facing=dx>0?"se":dx<0?"nw":dy>0?"sw":"ne";player=next;last=t;walk=(walk+1)%4;moving=route.length>0;}}
frame=requestAnimationFrame(draw);
return {reset(){player={...START};route=[];walk=0;moving=false;},destroy(){alive=false;cancelAnimationFrame(frame);canvas.removeEventListener("pointerdown",click);canvas.removeEventListener("pointermove",pointer);window.removeEventListener("keydown",move);canvas.remove();}};
}
