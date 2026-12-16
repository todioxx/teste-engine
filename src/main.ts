import { startEngine } from "./engine";
import type { Item } from "./world";
import "./style.css";

const root = document.querySelector<HTMLDivElement>("#app")!;
root.innerHTML = `
<main>
  <header>
    <div>
      <span class="eyebrow">TESTE ENGINE / EDITOR DE SALA</span>
      <h1>Biblioteca Central</h1>
      <p>Selecione, adicione, mova e remova móveis.</p>
    </div>
    <button id="reset" type="button">Reiniciar avatar</button>
  </header>
  <nav class="editor-toolbar" aria-label="Ferramentas de decoração">
    <span class="toolbar-label">ADICIONAR</span>
    <button data-add="shelf" type="button">+ Estante</button>
    <button data-add="desk" type="button">+ Mesa</button>
    <button data-add="plant" type="button">+ Planta</button>
    <button data-add="portal" type="button">+ Portal</button>
    <span class="toolbar-divider"></span>
    <button id="rotate" type="button">Girar selecionado</button>
    <button id="delete" class="danger" type="button">Excluir</button>
    <button id="cancel" type="button">Cancelar seleção</button>
  </nav>
  <section class="stage"><div id="game" aria-label="Sala isométrica interativa"></div></section>
  <section class="panel" aria-live="polite">
    <strong id="item-title">Bem-vindo à Biblioteca!</strong>
    <p id="item-description">Clique em um móvel para selecioná-lo. Depois clique em outra casa do piso para movê-lo.</p>
  </section>
  <footer>Editor local • Decorações ainda não são salvas permanentemente</footer>
</main>`;

const title = document.querySelector<HTMLElement>("#item-title")!;
const description = document.querySelector<HTMLElement>("#item-description")!;
const notify = (item: Item) => {
  title.textContent = item.title;
  description.textContent = item.text;
};
const engine = startEngine(
  document.querySelector<HTMLElement>("#game")!,
  notify
);

document.querySelectorAll<HTMLButtonElement>("[data-add]").forEach(button => {
  button.addEventListener("click", () => {
    const kind = button.dataset.add as Item["kind"];
    const item = engine.addFurniture(kind);
    if (!item) {
      title.textContent = "Sala sem espaço";
      description.textContent = "Não há área livre suficiente para esse móvel.";
    }
  });
});

document.querySelector<HTMLButtonElement>("#rotate")!.addEventListener("click", () => {
  const selected = engine.getSelected();
  if (!selected) {
    title.textContent = "Nenhum móvel selecionado";
    description.textContent = "Clique em um móvel antes de girá-lo.";
    return;
  }
  const ok = engine.rotate(selected.id);
  notify({
    ...selected,
    title: ok ? "Móvel girado" : "Rotação bloqueada",
    text: ok ? "Orientação atualizada." : "Não há espaço livre para essa rotação."
  });
});

document.querySelector<HTMLButtonElement>("#delete")!.addEventListener("click", () => {
  if (!engine.deleteSelected()) {
    title.textContent = "Nenhum móvel selecionado";
    description.textContent = "Selecione um objeto para removê-lo.";
  }
});

document.querySelector<HTMLButtonElement>("#cancel")!.addEventListener("click", () => {
  engine.clearSelection();
  title.textContent = "Seleção cancelada";
  description.textContent = "Clique em um móvel para selecioná-lo.";
});

document.querySelector<HTMLButtonElement>("#reset")!.addEventListener("click", () => {
  engine.reset();
  title.textContent = "Bem-vindo à Biblioteca!";
  description.textContent = "Avatar reiniciado. Escolha um local para explorar.";
});
