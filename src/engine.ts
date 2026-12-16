import { avatarFrame, type Facing } from "./avatarSprite";
import { FLOOR_TILE_DATA } from "./floorTile";
import { W, H, ITEMS, START, occupied, cells, dimensions, rotateItem, moveItem, addItem, addItemAt, previewItem, deleteItem, canPlace, inside, type Item } from "./world";

type Point = { x: number; y: number };
type Screen = { x: number; y: number };
const TW = 48, TH = 24, SPEED = 2.6;
const ORIGIN = { x: 400, y: 110 };
const key = (p: Point) => p.x + "," + p.y;
const iso = (x: number, y: number): Screen => ({
  x: ORIGIN.x + (x - y) * TW / 2,
  y: ORIGIN.y + (x + y) * TH / 2
});
const canvas = document.createElement("canvas");
canvas.width = 800;
canvas.height = 540;
canvas.style.cssText = "width:100%;height:100%;object-fit:contain;image-rendering:pixelated;touch-action:none;display:block";
const ctx = canvas.getContext("2d")!;
const floorTileImage = new Image();
let floorTexture: CanvasPattern | null = null;
floorTileImage.onload = () => {
  floorTexture = ctx.createPattern(floorTileImage, "repeat");
};
floorTileImage.src = FLOOR_TILE_DATA;
ctx.imageSmoothingEnabled = false;

function rect(x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}
function polygon(points: Screen[], fill: string, stroke = "#352b3e") {
  ctx.beginPath();
  ctx.moveTo(Math.round(points[0].x), Math.round(points[0].y));
  for (const p of points.slice(1)) ctx.lineTo(Math.round(p.x), Math.round(p.y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.stroke();
}
function tile(x: number, y: number, color: string) {
  const p = iso(x, y);
  polygon([{x:p.x,y:p.y},{x:p.x+24,y:p.y+12},{x:p.x,y:p.y+24},{x:p.x-24,y:p.y+12}],color,"#806e76");
}
function drawRoomFloor() {
  const top = iso(0, 0);
  const right = iso(W, 0);
  const bottom = iso(W, H);
  const left = iso(0, H);
  const thickness = 9;

  polygon(
    [right, bottom, {x:bottom.x,y:bottom.y+thickness}, {x:right.x,y:right.y+thickness}],
    "#8e7966",
    "#302b31"
  );
  polygon(
    [left, bottom, {x:bottom.x,y:bottom.y+thickness}, {x:left.x,y:left.y+thickness}],
    "#a38b70",
    "#302b31"
  );

  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(bottom.x, bottom.y);
  ctx.lineTo(left.x, left.y);
  ctx.closePath();
  ctx.fillStyle = floorTexture ?? "#d9c59e";
  ctx.fill();
  ctx.strokeStyle = "#3a3036";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(right.x, right.y);
  ctx.lineTo(bottom.x, bottom.y);
  ctx.lineTo(left.x, left.y);
  ctx.closePath();
  ctx.clip();

  for (let i = 0; i < 115; i++) {
    const gx = (i * 47) % 480;
    const gy = (i * 29) % 228;
    const px = 160 + gx;
    const py = 110 + gy;
    ctx.fillStyle = i % 3 === 0
      ? "rgba(120,91,65,0.10)"
      : "rgba(255,239,202,0.12)";
    ctx.fillRect(px, py, 2, 1);
  }
  ctx.restore();
}

function findPath(start: Point, end: Point): Point[] {
  const blocked = occupied();
  if (!inside(end.x,end.y) || blocked.has(key(end))) return [];
  const directions = [
    [1,0,1],[-1,0,1],[0,1,1],[0,-1,1],
    [1,1,Math.SQRT2],[1,-1,Math.SQRT2],
    [-1,1,Math.SQRT2],[-1,-1,Math.SQRT2]
  ] as const;
  const heuristic=(p:Point)=>{const dx=Math.abs(end.x-p.x),dy=Math.abs(end.y-p.y);return Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy);};
  const open:Point[]=[start];
  const previous=new Map<string,Point|null>([[key(start),null]]);
  const scores=new Map<string,number>([[key(start),0]]);
  const closed=new Set<string>();
  while(open.length){
    let best=0;
    for(let i=1;i<open.length;i++){
      const a=open[i],b=open[best];
      if((scores.get(key(a))??Infinity)+heuristic(a)<(scores.get(key(b))??Infinity)+heuristic(b))best=i;
    }
    const current=open.splice(best,1)[0];
    if(key(current)===key(end)){
      const result:Point[]=[];let p:Point|null=end;
      while(p&&key(p)!==key(start)){result.unshift(p);p=previous.get(key(p))??null;}
      // Remove pontos intermediarios na mesma direcao: o avatar percorre
      // segmentos maiores e nao parece parar a cada quadrante do grid.
      const smooth:Point[]=[];
      for(const point of result){
        if(smooth.length>=2){
          const a=smooth[smooth.length-2],b=smooth[smooth.length-1];
          const d1={x:b.x-a.x,y:b.y-a.y};
          const d2={x:point.x-b.x,y:point.y-b.y};
          if(d1.x===d2.x&&d1.y===d2.y){smooth[smooth.length-1]=point;continue;}
        }
        smooth.push(point);
      }
      return smooth;
    }
    closed.add(key(current));
    for(const [dx,dy,cost] of directions){
      const next={x:current.x+dx,y:current.y+dy};
      if(!inside(next.x,next.y)||blocked.has(key(next))||closed.has(key(next)))continue;
      if(dx!==0&&dy!==0&&(blocked.has(key({x:current.x+dx,y:current.y}))||blocked.has(key({x:current.x,y:current.y+dy}))))continue;
      const score=(scores.get(key(current))??Infinity)+cost;
      if(score<(scores.get(key(next))??Infinity)){
        previous.set(key(next),current);scores.set(key(next),score);
        if(!open.some(p=>key(p)===key(next)))open.push(next);
      }
    }
  }
  return [];
}
function furniture(item: Item, player: Point) {
  const { w, h } = dimensions(item);
  // Centro geometrico exato da area ocupada pela matriz.
  const p = iso(item.x + (w - 1) / 2, item.y + (h - 1) / 2);
  const halfW = (w + h) * 12;
  const halfH = (w + h) * 6;
  const top = [
    { x: p.x, y: p.y - halfH },
    { x: p.x + halfW, y: p.y },
    { x: p.x, y: p.y + halfH },
    { x: p.x - halfW, y: p.y }
  ];
  const floor = top.map(q => ({ x: q.x, y: q.y + 8 }));
  const height = item.kind === "shelf" ? 42 : item.kind === "portal" ? 40 : item.kind === "desk" ? 13 : 20;

  // Sombra e base acompanham toda a pegada do objeto.
  polygon(floor, "rgba(30,20,30,0.22)", "#4b3b43");

  if (item.kind === "shelf") {
    const upper = top.map(q => ({ x: q.x, y: q.y - height }));
    // Rotacao fixa do objeto: 0/2 e 1/3 alternam a face frontal.
    const frontA = item.rotation % 2 === 0 ? 1 : 0;
    const frontB = item.rotation % 2 === 0 ? 2 : 1;
    const backA = (frontA + 1) % 4;
    const backB = (frontB + 1) % 4;

    polygon([top[0], top[1], upper[1], upper[0]], "#81536a", "#30263b");
    polygon([top[1], top[2], upper[2], upper[1]], "#65435b", "#30263b");
    polygon(upper, "#b98766", "#30263b");

    const a = upper[frontA];
    const b = upper[frontB];
    const lowerA = top[frontA];
    const lowerB = top[frontB];
    polygon([a, b, lowerB, lowerA], "#ae765e", "#30263b");

    // Lombadas desenhadas dentro da face, respeitando o tamanho real.
    const dx = (b.x - a.x) / 5;
    const dy = (b.y - a.y) / 5;
    const palette = ["#e9c080", "#79b5ad", "#d889a3", "#e7db91", "#7e9ac7"];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const t = (col + 0.5) / 5;
        const x = a.x + dx * col + dx * 0.2;
        const y = a.y + dy * t + 5 + row * 10;
        rect(x, y, Math.max(2, Math.abs(dx) * 0.55), 7, palette[(col + row) % palette.length]);
      }
    }
  } else if (item.kind === "desk") {
    // Tampo ocupa a area completa de 2x2 ou a dimensao configurada.
    const legs = [
      { x: p.x, y: p.y - halfH + 5 },
      { x: p.x + halfW - 5, y: p.y },
      { x: p.x, y: p.y + halfH - 5 },
      { x: p.x - halfW + 5, y: p.y }
    ];
    for (const leg of legs) rect(leg.x - 2, leg.y + 4, 4, 19, "#68435a");
    polygon(top.map(q => ({ x: q.x, y: q.y - 9 })), "#d9a16d", "#49313f");
    polygon(
      [
        { x: top[1].x, y: top[1].y - 9 },
        { x: top[2].x, y: top[2].y - 9 },
        { x: top[2].x, y: top[2].y - 3 },
        { x: top[1].x, y: top[1].y - 3 }
      ],
      "#a86c60"
    );
  } else if (item.kind === "portal") {
    rect(p.x - 13, p.y - 42, 26, 42, "#382e53");
    rect(p.x - 10, p.y - 39, 20, 35, "#8a65ac");
    rect(p.x - 6, p.y - 34, 12, 27, "#65c3ba");
    rect(p.x - 3, p.y - 30, 6, 20, "#a0f2d8");
  } else {
    rect(p.x - 3, p.y - 6, 6, 16, "#8b6654");
    rect(p.x - 13, p.y - 25, 26, 21, "#376f60");
    rect(p.x - 9, p.y - 31, 18, 18, "#64a17b");
  }
}

function drawAvatar(pos:Point,face:Facing,phase:number) {
  const p=iso(pos.x,pos.y);
  // Pixel shadow attached to the same floor position.
  rect(p.x-11,p.y+11,22,4,"#6f626b");
  const frame=avatarFrame(face,phase);
  ctx.drawImage(frame,Math.round(p.x-20),Math.round(p.y-55),40,72);
}
export function startEngine(host:HTMLElement,onInteract:(item:Item)=>void) {
  host.appendChild(canvas);
  let player:Point={...START}, destination:Point={...START}, route:Point[]=[];
  let hover:Point|null=null, facing:Facing="se", moving=false;
  let selectedId:string|null=null;
  let placementKind:Item["kind"]|null=null;
  let distanceWalked=0, lastTime=0, raf=0, alive=true;
  function pick(clientX:number,clientY:number):Point {
    const bounds=canvas.getBoundingClientRect();
    const scale=Math.min(bounds.width/800,bounds.height/540);
    const ox=(bounds.width-800*scale)/2,oy=(bounds.height-540*scale)/2;
    const sx=(clientX-bounds.left-ox)/scale-ORIGIN.x;
    const sy=(clientY-bounds.top-oy)/scale-ORIGIN.y-12;
    const a=sx/24,b=sy/12;
    return {x:Math.floor((a+b)/2+0.5),y:Math.floor((b-a)/2+0.5)};
  }
  function walkTo(target:Point) {
    // Route from the next reserved tile, so mid-walk clicks never teleport.
    const start=moving?destination:{x:Math.round(player.x),y:Math.round(player.y)};
    const next=findPath(start,target);
    if (key(start)===key(target)) {route=[];return;}
    if (next.length) route=next;
  }
  function click(e:PointerEvent) {
    const p=pick(e.clientX,e.clientY);
    if(placementKind){
      const placed=addItemAt(placementKind,p.x,p.y);
      if(placed){selectedId=placed.id;placementKind=null;onInteract({...placed,title:"Objeto inserido",text:"O objeto foi colocado na posição escolhida."});}
      else{onInteract({id:"preview",x:p.x,y:p.y,kind:placementKind,width:1,depth:1,rotation:0,title:"Posição inválida",text:"A prévia vermelha indica uma área ocupada ou fora da sala."});}
      return;
    }
    const item=ITEMS.find(i=>cells(i).some(c=>c.x===p.x&&c.y===p.y));
    if(item){
      selectedId=item.id;
      if(e.shiftKey){const ok=rotateItem(item.id);onInteract({...item,title:ok?"Móvel girado":"Rotação bloqueada",text:ok?"Orientação atualizada.":"Não há espaço livre para girar."});return;}
      onInteract({...item,title:"Selecionado: "+item.title,text:"Móvel selecionado. Clique em outra casa do piso para movê-lo."});
      return;
    }
    if(selectedId){
      const ok=moveItem(selectedId,p.x,p.y);
      const selected=ITEMS.find(i=>i.id===selectedId);
      if(ok&&selected)onInteract({...selected,title:"Móvel movido",text:"Nova posição: "+p.x+", "+p.y});
      else if(selected)onInteract({...selected,title:"Posição inválida",text:"Esse espaço está ocupado ou fora da sala."});
      return;
    }
    walkTo(p);
  }
  function pointer(e:PointerEvent){hover=pick(e.clientX,e.clientY);}
  function keydown(e:KeyboardEvent) {
    if(["INPUT","TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
    const dirs:Record<string,Point>={ArrowUp:{x:0,y:-1},ArrowDown:{x:0,y:1},ArrowLeft:{x:-1,y:0},ArrowRight:{x:1,y:0},w:{x:0,y:-1},s:{x:0,y:1},a:{x:-1,y:0},d:{x:1,y:0}};
    if(e.key==="Escape"){placementKind=null;selectedId=null;return;}
    const d=dirs[e.key.toLowerCase()]??dirs[e.key];
    if(!d)return;
    e.preventDefault();
    const base=moving?destination:{x:Math.round(player.x),y:Math.round(player.y)};
    walkTo({x:base.x+d.x,y:base.y+d.y});
  }
  canvas.addEventListener("pointerdown",click);
  canvas.addEventListener("pointermove",pointer);
  window.addEventListener("keydown",keydown);
  function update(dt:number) {
    let remaining=dt*SPEED;
    while(remaining>0) {
      if(!moving) {
        const next=route.shift();
        if(!next)break;
        destination=next;
        const dx=destination.x-player.x,dy=destination.y-player.y;
        const screenX=dx-dy,screenY=dx+dy;
        facing=Math.abs(screenX)>Math.abs(screenY)?(screenX>0?"se":"nw"):(screenY>0?"sw":"ne");
        moving=true;
      }
      const dx=destination.x-player.x,dy=destination.y-player.y;
      const dist=Math.hypot(dx,dy);
      if(dist<0.0001){player={...destination};moving=false;continue;}
      const step=Math.min(remaining,dist);
      player.x+=dx/dist*step;
      player.y+=dy/dist*step;
      distanceWalked+=step;
      remaining-=step;
      if(step>=dist-0.0001){player={...destination};moving=false;}
    }
  }
  function draw(time:number) {
    if(!alive)return;
    raf=requestAnimationFrame(draw);
    const dt=Math.min((time-lastTime)/1000||0,0.05);
    lastTime=time;
    update(dt);
    ctx.clearRect(0,0,800,540);
    rect(0,0,800,540,"#19192b");
    rect(0,0,800,105,"#27263e");
    rect(0,105,800,4,"#d4a16f");
    ctx.font="bold 18px monospace";ctx.fillStyle="#f1d7aa";ctx.fillText("BIBLIOTECA CENTRAL",25,38);
    ctx.font="12px monospace";ctx.fillStyle="#a9a7c4";ctx.fillText("Um mundo de historias para explorar",25,60);
    drawRoomFloor();
    if(hover&&inside(hover.x,hover.y)&&!occupied().has(key(hover)))tile(hover.x,hover.y,"#d7c6a2");
    const selected=ITEMS.find(i=>i.id===selectedId);
    if(placementKind&&hover&&inside(hover.x,hover.y)){
      const ghost=previewItem(placementKind,hover.x,hover.y);
      const valid=canPlace(ghost);
      for(const c of cells(ghost)){const q=iso(c.x,c.y);polygon([{x:q.x,y:q.y},{x:q.x+24,y:q.y+12},{x:q.x,y:q.y+24},{x:q.x-24,y:q.y+12}],valid?"rgba(90,220,130,0.30)":"rgba(240,70,70,0.30)",valid?"#72ed9a":"#ff7777");}
      ctx.save();ctx.globalAlpha=0.62;furniture(ghost,player);ctx.restore();
    }
    if(selected){for(const c of cells(selected)){const q=iso(c.x,c.y);polygon([{x:q.x,y:q.y},{x:q.x+24,y:q.y+12},{x:q.x,y:q.y+24},{x:q.x-24,y:q.y+12}],"rgba(255,220,110,0.22)","#ffe08a");}}
    const entities=[
      ...ITEMS.map(item=>({depth:Math.max(...cells(item).map(c=>c.x+c.y))+0.01,render:()=>furniture(item,player)})),
      {depth:player.x+player.y+0.02,render:()=>drawAvatar(player,facing,moving?Math.floor(distanceWalked*7)%4:0)}
    ];
    entities.sort((a,b)=>a.depth-b.depth).forEach(e=>e.render());
    rect(0,498,800,42,"#242438");
    ctx.font="13px monospace";ctx.fillStyle="#e4d7c8";
    ctx.fillText("Andar: clique/WASD • Girar móvel: Shift+clique",18,523);
  }
  raf=requestAnimationFrame(draw);
  return {
    addFurniture(kind:Item["kind"]){placementKind=kind;selectedId=null;onInteract({id:"preview",x:0,y:0,kind,width:1,depth:1,rotation:0,title:"Escolha onde colocar",text:"Mova o cursor sobre o piso para ver a prévia. Clique para confirmar ou pressione Esc para cancelar."});return true;},
    cancelPlacement(){placementKind=null;},
    deleteSelected(){if(!selectedId)return false;const id=selectedId;selectedId=null;const ok=deleteItem(id);if(ok)onInteract({id,x:0,y:0,kind:"plant",width:1,depth:1,rotation:0,title:"Móvel removido",text:"O objeto foi removido da sala."});return ok;},
    clearSelection(){selectedId=null;placementKind=null;},
    getSelected(){return ITEMS.find(i=>i.id===selectedId)??null;},
    rotate(id:string){return rotateItem(id);},
    moveFurniture(id:string,x:number,y:number){return moveItem(id,x,y);},
    reset(){player={...START};destination={...START};route=[];moving=false;distanceWalked=0;},
    destroy(){alive=false;cancelAnimationFrame(raf);canvas.removeEventListener("pointerdown",click);canvas.removeEventListener("pointermove",pointer);window.removeEventListener("keydown",keydown);canvas.remove();}
  };
}
