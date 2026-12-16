export type Item = { x:number; y:number; kind:"shelf"|"desk"|"portal"|"plant"; title:string; text:string };
export const W=10, H=9;
export const START={x:5,y:6};
export const ITEMS:Item[]=[
 {x:1,y:1,kind:"shelf",title:"Estante de aventuras",text:"Em breve: desafios inspirados nos livros de aventura."},
 {x:2,y:1,kind:"shelf",title:"Estante de mistérios",text:"Em breve: enigmas e pistas literárias."},
 {x:7,y:1,kind:"shelf",title:"Estante de fantasia",text:"Em breve: portais para universos fantásticos."},
 {x:8,y:1,kind:"shelf",title:"Estante de histórias",text:"Em breve: encontros com personagens dos livros."},
 {x:4,y:4,kind:"desk",title:"Mesa de leitura",text:"Um espaço para descobrir novas leituras."},
 {x:7,y:5,kind:"plant",title:"Jardim de palavras",text:"Um cantinho para descansar entre aventuras."},
 {x:5,y:1,kind:"portal",title:"Portal dos livros",text:"As atividades literárias serão acessadas por aqui."}
];
export const blocked=new Set(ITEMS.map(i=>i.x+","+i.y));
export const inside=(x:number,y:number)=>x>=0&&y>=0&&x<W&&y<H;
