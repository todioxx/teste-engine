# Teste Engine — Biblioteca Central

Protótipo funcional de sala isométrica em pixel art para experiências literárias no navegador.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. Para gerar a versão estática: `npm run build`.

## Controles

- Clique/toque em um piso para caminhar até ele (busca de caminho BFS).
- Setas ou WASD para mover um tile.
- Clique/toque em um móvel ou estante para interagir.
- Botão **Reiniciar** restaura a posição inicial.

## Arquitetura inicial

- `src/main.ts`: bootstrap, interface e entrada.
- `src/engine.ts`: renderização Canvas 2D em baixa resolução, projeção isométrica, avatar, pathfinding, colisão e interações.
- `src/world.ts`: dados da Biblioteca Central e pontos interativos.

Sem dependências de runtime, sprites externos ou servidor. Os objetos são desenhados por código como arte provisória para validar o protótipo; a próxima fase poderá substituir os desenhos por spritesheets autorais.

## Integração ao site

A saída `dist/` pode ser hospedada em um caminho do mesmo domínio, como `/jogo/`. Também pode ser incorporada em um iframe responsivo. Para montar em um subcaminho, ajuste `base` no Vite conforme o destino de publicação.

**Estado:** protótipo local single-player. Não inclui autenticação, multiplayer, persistência, dados reais dos livros ou integração de produção.
