# wasm-llm-lab

É um ambiente experimental para medir como a alocação de tensores e o gerenciamento de memória entre **WebAssembly** e a **engine V8** afetam o consumo de memória e o desempenho da inferência de LLMs executados localmente no navegador.

> **Status:** 🚧 MVP em desenvolvimento. Projeto de pesquisa em andamento, iniciado em 04 de nov. 2026. Criação do Repositório: 21 nov. 2026.

## Contexto
**Questão de Pesquisa:** Como a alocação de tensores e o gerenciamento de memória entre o WebAssembly e a engine V8 impactam o consumo de memória e o desempenho da inferência de LLMs locais no browser?

**Eixo:** Impacto de memória e GC em modelos de IA no navegador (WebAssembly / ONNX Runtime Web).

## Desenho Experimental

O estudo adota uma matriz fatorial $2 \times 2$ combinando **tamanho da janela de contexto** (`512` e `2.048` tokens) e **intervalo entre inferências** (`30s` e `5s`, contabilizado após o término de cada inferência, precedido por aquecimento do ambiente):

| Cenário | Janela de Contexto | Intervalo entre Inferências | Frequência |
| :--- | :---: | :---: | :---: |
| **C1** | 512 tokens | 30s | Baixa |
| **C2** | 2.048 tokens | 30s | Baixa |
| **C3** | 512 tokens | 5s | Alta |
| **C4** | 2.048 tokens | 5s | Alta |

## Stack
| Camada | Tecnologias |
|--------|-------------|
| Interface | React 19.3 + TypeScript 6.0.3 + CSS |
| Build | Vite 8.3.8 |
| Ferramentas | Node.js 24.20.0 + npm 11.19.0 |