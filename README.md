# 🍹 Cocktail Merge

Cocktail Merge é um jogo casual de combinação de bebidas,
desenvolvido com JavaScript, Phaser 3 e Vite.

O objetivo é combinar bebidas iguais, criar drinks mais
complexos e cumprir missões sem ultrapassar a zona de perigo.

## Capturas de tela

![Menu inicial](docs/screenshots/menu.png)

![Gameplay](docs/screenshots/gameplay.png)

![Seleção de fases](docs/screenshots/levels.png)

## Funcionalidades

- Sistema de lançamento e ricochete.
- Combinação e evolução de bebidas.
- Pontuação com multiplicadores de combo.
- Oito fases planejadas e progressão automática posterior.
- Menu inicial e seleção de fases.
- Power-ups de troca e evolução.
- Recordes gerais e individuais por fase.
- Salvamento automático do progresso.
- Configuração persistente de áudio.
- Efeitos visuais e sonoros.
- Interface responsiva.

## Tecnologias utilizadas

- JavaScript (ES Modules)
- Phaser 3
- Matter.js
- Vite
- HTML5
- CSS3
- LocalStorage
- Node.js
- Git

## Como jogar

Clone ou baixe o projeto e instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra o endereço apresentado pelo Vite.

## Controles

- Mouse ou toque: mirar e soltar para lançar.
- TROCAR: troca a bebida atual pela próxima.
- EVOLUIR: evolui a bebida atual.
- MENU: retorna à tela inicial.
- REINICIAR: reinicia a tentativa atual.
- SOM: ativa ou desativa os efeitos sonoros.

## Testes automatizados

O projeto utiliza o sistema de testes do Node.js.

```bash
npm test
```

Os testes unitários verificam:

- Cálculo da pontuação.
- Multiplicadores de combo.
- Regras de combinação.
- Limites de evolução.
- Objetivos das fases.
- Isolamento do progresso das partidas.

## Build de produção

```bash
npm run build
```

Para visualizar a versão compilada:

```bash
npm run preview
```

Para atualizar a demonstração autônoma:

```bash
npm run demo
```

## Estrutura do projeto

```text
src/
├── assets/
├── art.js
├── audio.js
├── catalog.js
├── levels.js
├── main.js
├── menu.js
├── scoring.js
└── style.css

tests/
├── catalog.test.js
└── scoring.test.js
```

## Objetivo educacional

Este projeto integra meu portfólio de Análise e
Desenvolvimento de Sistemas, com foco em:

- Lógica de programação.
- Desenvolvimento front-end.
- Arquitetura modular.
- Desenvolvimento de jogos.
- Persistência de dados.
- Debugging.
- Testes automatizados.
- Versionamento de código.

O desenvolvimento foi realizado de forma prática,
com apoio de inteligência artificial no aprendizado
e na implementação incremental das funcionalidades.

## Limitações atuais

- O progresso é armazenado localmente no navegador.
- O áudio utiliza síntese de fala e sons do navegador.
- Os testes automatizados ainda não cobrem toda a interface.

## Autor

Wallas Gobira

Estudante de Análise e Desenvolvimento de Sistemas.
