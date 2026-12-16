import { startEngine } from "./engine";
import type { Item } from "./world";
import "./style.css";

const root=document.querySelector<HTMLDivElement>("#app")!;
root.innerHTML=`
<main>
  <header>
    <div>
      <span class="eyebrow">TESTE ENGINE / EDITOR DE SALA</span>
      <h1>Biblioteca Central</h1>
      <p>Monte sua sala escolhendo objetos e posicionando-os no mapa.</p>
    </div>
    <button id="reset" type="button">Reiniciar avatar</button>
  </header>
  <div class="editor-tabs">
    <button class="tab active" data-tab="objects" type="button">▦ Objetos</button>
    <button class="tab" data-tab="help" type="button">Como usar</button>
  </div>
  <section id="objects-panel" class="asset-panel">
    <div class="asset-heading"><div><strong>Catálogo de objetos</strong><p>Escolha um item para visualizar a posição antes de inserir.</p></div><span class="asset-count">4 OBJETOS</span></div>
    <div class="asset-grid">
      <button class="asset-card" data-add="shelf" type="button"><span class="asset-preview shelf-preview">▤</span><strong>Estante</strong><small>2 × 1 • Livros</small></button>
      <button class="asset-card" data-add="desk" type="button"><span class="asset-preview desk-preview">▱</span><strong>Mesa</strong><small>2 × 2 • Leitura</small></button>
      <button class="asset-card" data-add="plant" type="button"><span class="asset-preview plant-preview">♣</span><strong>Planta</strong><small>1 × 1 • Decoração</small></button>
      <button class="asset-card" data-add="portal" type="button"><span class="asset-preview portal-preview">▯</span><strong>Portal</strong><small>1 × 1 • Acesso</small></button>
    </div>
    <div class="placement-hint">Selecione um objeto e mova o cursor sobre o piso. Verde = disponível; vermelho = ocupado. Clique para colocar.</div>
  </section>
  <section id="help-panel" class="asset-panel hidden">
    <strong>Como decorar</strong>
    <p>1. Escolha um objeto no catálogo.</p>
    <p>2. Veja a prévia fantasma diretamente no mapa.</p>
    <p>3. Clique em uma área verde para inserir.</p>
    <p>4. Selecione um objeto para movê-lo. Use Girar ou Excluir.</p>
    <p>Pressione Esc para cancelar a colocação.</p>
  </section>
  <nav class="editor-toolbar" aria-label="Ferramentas de decoração">
    <button id="rotate" type="button">↻ Girar selecionado</button>
    <button id="delete" class="danger" type="button">Excluir</button>
    <button id="cancel" type="button">Cancelar</button>
  </nav>
  <section class="stage"><div id="game" aria-label="Sala isométrica interativa"></div></section>
  <section class="panel" aria-live="polite">
    <strong id="item-title">Bem-vindo à Biblioteca!</strong>
    <p id="item-description">Escolha um objeto no catálogo para começar a decorar.</p>
  </section>
  <footer>Editor local • As alterações ainda não são salvas permanentemente</footer>
</main>`;

const title=document.querySelector<HTMLElement>("#item-title")!;
const description=document.querySelector<HTMLElement>("#item-description")!;
const notify=(item:Item)=>{title.textContent=item.title;description.textContent=item.text;};
const engine=startEngine(document.querySelector<HTMLElement>("#game")!,notify);

document.querySelectorAll<HTMLButtonElement>("[data-add]").forEach(button=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll(".asset-card").forEach(card=>card.classList.remove("active"));
    button.classList.add("active");
    const kind=button.dataset.add as Item["kind"];
    engine.addFurniture(kind);
  });
});

document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach(button=>{
  button.addEventListener("click",()=>{
    document.querySelectorAll(".tab").forEach(tab=>tab.classList.remove("active"));
    button.classList.add("active");
    document.querySelector("#objects-panel")!.classList.toggle("hidden",button.dataset.tab!=="objects");
    document.querySelector("#help-panel")!.classList.toggle("hidden",button.dataset.tab!=="help");
  });
});

document.querySelector<HTMLButtonElement>("#rotate")!.addEventListener("click",()=>{
  const selected=engine.getSelected();
  if(!selected){title.textContent="Nenhum objeto selecionado";description.textContent="Clique em um objeto no mapa.";return;}
  const ok=engine.rotate(selected.id);
  notify({...selected,title:ok?"Objeto girado":"Rotação bloqueada",text:ok?"Orientação atualizada.":"Não existe espaço livre para girar."});
});

document.querySelector<HTMLButtonElement>("#delete")!.addEventListener("click",()=>{
  if(!engine.deleteSelected()){title.textContent="Nenhum objeto selecionado";description.textContent="Selecione um objeto para excluir.";}
  document.querySelectorAll(".asset-card").forEach(card=>card.classList.remove("active"));
});

document.querySelector<HTMLButtonElement>("#cancel")!.addEventListener("click",()=>{
  engine.clearSelection();
  document.querySelectorAll(".asset-card").forEach(card=>card.classList.remove("active"));
  title.textContent="Seleção cancelada";
  description.textContent="Escolha outro objeto no catálogo.";
});

document.querySelector<HTMLButtonElement>("#reset")!.addEventListener("click",()=>{
  engine.reset();title.textContent="Bem-vindo à Biblioteca!";
  description.textContent="Avatar reiniciado. Escolha um local para explorar.";
});
