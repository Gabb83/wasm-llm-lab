# wasm-llm-lab

É um ambiente experimental para medir como a alocação de tensores e o gerenciamento de memória entre **WebAssembly** e a **engine V8** afetam o consumo de memória e o desempenho da inferência de LLMs executados localmente no navegador.

> **Status:** 🚧 MVP em desenvolvimento. Projeto de pesquisa em andamento, iniciado em 04 de nov. 2026. Criação do Repositório: 21 nov. 2026.

## Contexto
**Questão de Pesquisa:** Como a alocação de tensores e o gerenciamento de memória entre o WebAssembly e a engine V8 impactam o consumo de memória e o desempenho da inferência de LLMs locais no browser?

**Eixo:** Impacto de memória e GC em modelos de IA no navegador (WebAssembly / ONNX Runtime Web).


## Stack
| Camada | Tecnologias |
|--------|-------------|
| Interface | React 19.3 + TypeScript 6.0.3 + CSS |
| Build | Vite 8.3.8 |
| Ferramentas | Node.js 24.20.0 + npm 11.19.0 |