import {startEngine} from "./engine";
import "./style.css";
const root=document.querySelector<HTMLDivElement>("#app")!;
root.innerHTML=`<main><header><div><span class="eyebrow">TESTE ENGINE / PROTÓTIPO 0.1</span><h1>Biblioteca Central</h1><p>Explore o primeiro ambiente do nosso mundo literário.</p></div><button id="reset" type="button">Reiniciar avatar</button></header><section class="stage"><div id="game" aria-label="Sala isométrica interativa"></div></section><section class="panel" aria-live="polite"><strong id="item-title">Bem-vindo à Biblioteca!</strong><p id="item-description">Clique em uma estante, mesa ou portal para descobrir suas futuras atividades.</p></section><footer>Protótipo single-player • Pixel art provisório • Funciona com mouse, toque e teclado</footer></main>`;
const title=document.querySelector<HTMLElement>("#item-title")!;
const description=document.querySelector<HTMLElement>("#item-description")!;
const engine=startEngine(document.querySelector<HTMLElement>("#game")!,item=>{title.textContent=item.title;description.textContent=item.text;});
document.querySelector("#reset")!.addEventListener("click",()=>{engine.reset();title.textContent="Bem-vindo à Biblioteca!";description.textContent="Avatar reiniciado. Escolha um local para explorar.";});
