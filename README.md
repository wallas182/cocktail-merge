# Cocktail Merge — versão 0.2

Protótipo de jogo casual de fusão de drinks, feito em Phaser 3 + JavaScript + Vite.

## O que mudou na versão 0.2
- Cenário tropical de praia com bancada de madeira em perspectiva.
- Área física trapezoidal para acompanhar a perspectiva da bancada.
- HUD renovado com fase, pontuação e painel de objetivos.
- Barras de progresso para cada missão.
- Drink atual posicionado na parte inferior da bancada; o jogador mira e lança de baixo para cima.
- Ilustrações dos drinks com mais brilho, gelo, frutas e detalhes de vidro.
- Efeitos de fusão com partículas e chamadas de combo maiores.
- Mantidas as regras de missão, colisão, fusão, vitória e derrota.

## Jogar
A demonstração autônoma `jogar.html` já inclui o cenário tropical e a nova interface. Abra no Chrome ou Edge.

Para ver a versão completa das artes e continuar desenvolvendo no VS Code:
1. Extraia o ZIP em uma pasta.
2. Abra a pasta no VS Code.
3. No terminal, execute `npm install`.
4. Execute `npm run dev` e abra o endereço mostrado pelo Vite.

## Controles
- Mouse ou toque: mire dentro da bancada e solte para lançar.
- Dois drinks iguais se fundem em um drink do nível seguinte.
- As fusões atualizam as metas da fase.
- Se um drink parar na zona de perigo, a fase termina.
- O botão de som ativa/desativa efeitos e voz.

## Estrutura
- `src/main.js`: cena, HUD, física, lançamento e regras.
- `src/catalog.js`: catálogo de drinks, fases e combos.
- `src/art.js`: ilustrações dos copos.
- `src/audio.js`: efeitos sonoros e narração sintetizados pelo navegador.
- `src/assets/tropical-board.webp`: cenário de fundo.
- `tests/catalog.test.js`: testes das regras do catálogo.

## Verificações
- `node --check src/main.js`
- `node --check src/art.js`
- `npm test`

A voz atual ainda usa a síntese de fala do navegador. A próxima etapa de áudio será escolher uma voz própria e substituir a narração provisória por gravações finais.
