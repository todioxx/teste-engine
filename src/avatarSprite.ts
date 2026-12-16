// Original 16x32 pixel-art avatar, drawn on a tiny offscreen canvas.
// Frames are generated procedurally to avoid image downloads and blurry scaling.
export type Facing="ne"|"nw"|"se"|"sw";
const C={outline:"#252438",hair:"#51394b",hairLight:"#765366",skin:"#e9b68e",skinShade:"#c68b73",shirt:"#4c91b0",shirtLight:"#76bbd0",shirtShade:"#326a89",pants:"#343b64",shoes:"#242637"};
const frames=new Map<string,HTMLCanvasElement>();
function pixel(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h);}
function create(facing:Facing,phase:number){const el=document.createElement("canvas");el.width=20;el.height=36;const c=el.getContext("2d")!;const back=facing==="ne"||facing==="nw";const left=facing==="nw"||facing==="sw";const stride=[0,2,0,-2][phase];const swing=[0,-2,0,2][phase];
 // Feet alternate across the four-frame walk cycle.
 pixel(c,5,25,5,8+stride,C.outline);pixel(c,11,25,5,8-stride,C.outline);
 pixel(c,6,25,3,7+stride,C.pants);pixel(c,12,25,3,7-stride,C.pants);
 pixel(c,4,31+stride,6,3,C.shoes);pixel(c,11,31-stride,6,3,C.shoes);
 // Torso and contrasting side shade.
 pixel(c,4,15,13,12,C.outline);pixel(c,5,16,11,10,C.shirt);
 pixel(c,left?5:13,17,3,8,C.shirtShade);
 if(!back)pixel(c,7,17,5,2,C.shirtLight);
 // Arms move opposite the legs.
 pixel(c,2,17+swing,3,10,C.outline);pixel(c,3,19+swing,2,7,C.skin);
 pixel(c,17,17-swing,2,10,C.outline);pixel(c,17,19-swing,1,7,C.skinShade);
 // Hair silhouette, face and directional features.
 pixel(c,5,3,11,14,C.outline);pixel(c,6,6,9,10,C.skin);
 pixel(c,5,3,11,6,C.hair);pixel(c,6,2,9,3,C.hairLight);
 pixel(c,left?5:14,7,2,7,C.hair);
 if(!back){pixel(c,left?8:12,11,2,2,C.outline);pixel(c,left?12:8,11,1,2,C.outline);pixel(c,9,14,3,1,C.skinShade);}
 else{pixel(c,6,8,9,5,C.hair);pixel(c,8,12,5,2,C.hairLight);}
 return el;
}
export function avatarFrame(facing:Facing,phase:number){const id=facing+":"+phase;let frame=frames.get(id);if(!frame){frame=create(facing,phase);frames.set(id,frame);}return frame;}
