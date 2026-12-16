export type Point={x:number;y:number};
export type Direction=0|1|2|3;
export type Item={id:string;x:number;y:number;kind:"shelf"|"desk"|"portal"|"plant";width:number;depth:number;rotation:Direction;title:string;text:string};
export const W=10,H=9,START:Point={x:5,y:6};
export const ITEMS:Item[]=[
 {id:"adventure",x:1,y:1,kind:"shelf",width:2,depth:1,rotation:0,title:"Estante de aventuras",text:"Em breve: desafios de aventura."},
 {id:"mystery",x:4,y:1,kind:"shelf",width:2,depth:1,rotation:0,title:"Estante de mistérios",text:"Em breve: enigmas literários."},
 {id:"fantasy",x:8,y:2,kind:"shelf",width:2,depth:1,rotation:1,title:"Estante de fantasia",text:"Em breve: portais de fantasia."},
 {id:"stories",x:8,y:5,kind:"shelf",width:2,depth:1,rotation:1,title:"Estante de histórias",text:"Em breve: personagens dos livros."},
 {id:"table",x:4,y:4,kind:"desk",width:2,depth:2,rotation:0,title:"Mesa de leitura",text:"Um espaço para descobrir novas leituras."},
 {id:"garden",x:7,y:7,kind:"plant",width:1,depth:1,rotation:0,title:"Jardim de palavras",text:"Um cantinho para descansar."},
 {id:"portal",x:7,y:1,kind:"portal",width:1,depth:1,rotation:0,title:"Portal dos livros",text:"As atividades literárias serão acessadas por aqui."}
];
export const inside=(x:number,y:number)=>x>=0&&y>=0&&x<W&&y<H;
export function dimensions(item:Item){return item.rotation%2?{w:item.depth,h:item.width}:{w:item.width,h:item.depth};}
export function cells(item:Item):Point[]{const {w,h}=dimensions(item);const out:Point[]=[];for(let dx=0;dx<w;dx++)for(let dy=0;dy<h;dy++)out.push({x:item.x+dx,y:item.y+dy});return out;}
export function occupied(items:Item[]=ITEMS){return new Set(items.flatMap(i=>cells(i).map(p=>p.x+","+p.y)));}
export function canPlace(item:Item,items:Item[]=ITEMS){const other=occupied(items.filter(i=>i.id!==item.id));return cells(item).every(p=>inside(p.x,p.y)&&!other.has(p.x+","+p.y)&&!(p.x===START.x&&p.y===START.y));}
export function rotateItem(id:string){const item=ITEMS.find(i=>i.id===id);if(!item)return false;const old=item.rotation;item.rotation=((old+1)%4) as Direction;if(!canPlace(item)){item.rotation=old;return false;}return true;}
export function moveItem(id:string,x:number,y:number){const item=ITEMS.find(i=>i.id===id);if(!item)return false;const old={x:item.x,y:item.y};item.x=x;item.y=y;if(!canPlace(item)){Object.assign(item,old);return false;}return true;}

const PRESETS:Record<Item["kind"],{width:number;depth:number;title:string;text:string}>={
  shelf:{width:2,depth:1,title:"Nova estante",text:"Estante adicionada à biblioteca."},
  desk:{width:2,depth:2,title:"Nova mesa",text:"Mesa adicionada à biblioteca."},
  portal:{width:1,depth:1,title:"Novo portal",text:"Portal adicionado à biblioteca."},
  plant:{width:1,depth:1,title:"Nova planta",text:"Planta adicionada à biblioteca."}
};
export function previewItem(kind:Item["kind"],x:number,y:number):Item{
  return {id:"preview",x,y,kind,...PRESETS[kind],rotation:0};
}
export function addItemAt(kind:Item["kind"],x:number,y:number):Item|null{
  const item:Item={...previewItem(kind,x,y),id:"item-"+Date.now()+"-"+Math.random().toString(36).slice(2,7)};
  if(!canPlace(item))return null;
  ITEMS.push(item);
  return item;
}
export function addItem(kind:Item["kind"]):Item|null{
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const item=addItemAt(kind,x,y);
    if(item)return item;
  }
  return null;
}
export function deleteItem(id:string){
  const index=ITEMS.findIndex(i=>i.id===id);
  if(index<0)return false;
  ITEMS.splice(index,1);
  return true;
}
