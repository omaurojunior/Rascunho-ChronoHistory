# 📜 ChronoHistory — Códice de Eras e Portulano Ativo

> Um atlas interativo e compêndio histórico imersivo e elegante, projetado para mapear e celebrar os momentos basilares da jornada humana através do tempo e do espaço.

O **ChronoHistory** é uma aplicação web full-stack de alta performance desenvolvida em **TypeScript**, **React 18+**, **Vite** e **Express.js**. O projeto combina um visual gótico e medieval altamente refinado (semelhante aos manuscritos iluminados e cartas marinas do século XV) com tecnologia web moderna, interações fluidas com `motion` e um design completamente responsivo e inclusivo.

---

## 🗺️ Recursos Principais

### 1. **Mappa Mundi (Portulano Ativo)**
*   Efetua projeções de coordenadas geográficas reais (Latitude e Longitude) convertidas em pontos cartesianos em uma carta náutica ricamente ilustrada.
*   Contém **linhas loxodrômicas de ventos**, astrolábios decorativos circulares no oceano e controle de ampliação por fole de lente telescópica (**Zoom dinâmico**).
*   Seletor reativo de eventos com efeitos de lacre real de cera, pulsação luminosa e popups inteligentes.

### 2. **Compêndio de Filtro e Busca de Eras**
*   Permite analisar e viajar no tempo através de uma linha temporal interativa destacando quatro grandes divisões históricas: **Antiguidade Clássica**, **Idade Média**, **Idade Moderna** e **Idade Contemporânea**.
*   Apresenta atalhos de botões rápidos para momentos marcantes da história (como a Fundação da República Romana em *509 a.C.* até a Queda do Muro de Berlim em *1989*).
*   Filtros integrados por regência de continentes e reinos geopolíticos.

### 3. **O Desafio do Escriba (Quiz Didático)**
*   Um jogo de perguntas e respostas integrado, focado em alta teologia, conflitos e conquistas históricas.
*   Possui **sistema de pontuação local persistente** de moedas de ouro medievais, aumento de títulos heráldicos reais (desde *Aprendiz do Monastério* até *Conselheiro Secreto do Rei*) e multiplicadores de combos por sequência de vitórias (*Streak*).
*   Fornece explicações profundas das respostas para enriquecer o aprendizado pedagógico.

### 4. **Crônicas do Escriba (Notas de Próprio Punho)**
*   Área para o usuário redigir livremente anotações, pensamentos ou crônicas referentes a cada ano selecionado.
*   Carregamento e gravação instantânea utilizando `localStorage` para persistência integral local offline.

### 5. **Gárgula Vercel (Integração e Handshake com API)**
*   Permite acoplar a URL de um endpoint externo próprio hospedado na Vercel de forma dinâmica.
*   **Proxy Seguro CORS-Free**: O servidor Express local atua como intermediário transparente, contornando travas de CORS diretamente do navegador.
*   Fornece console de logs interativo demonstrando as etapas e retornos de testes de handshake de rede.
*   Visualizador do trecho de código padrão (*Boilerplate*) disponível para copiar e colar diretamente no projeto de API Vercel de destino.

---

## 🛠️ Tecnologias Utilizadas

*   **Frontend**: React (v18+), Vite, Tailwind CSS (estilização utilitária clássica de alto contraste e ambientação histórica), Framer Motion (`motion` para transições e micro-animações heráldicas), Lucide React (pacote iconográfico completo de alta fidelidade).
*   **Backend**: Node.js com Express, TypeScript, roteador e parser nativo, canais proxies HTTP dinâmicos e middleware Vite acoplado no modo desenvolvimento.

---

## 📂 Estrutura de Arquivos

O projeto é modularizado de forma elegante e limpa para facilitar o entendimento de cada desenvolvedor:

```bash
├── server.ts                  # Servidor Express de produção e middleware de dev do Vite com proxy Vercel
├── package.json               # Configurações de desenvolvimento, builds automatizados de CJS com esbuild e dependências
├── tsconfig.json              # Configurações estritas de compilação TS para servidor e cliente
├── vite.config.ts             # Configuração do bundler Vite
├── .env.example               # Exemplo de variáveis de ambiente configuradas em português brasileiro
│
├── src/
│   ├── main.tsx               # Ponto de entrada de renderização React do cliente
│   ├── App.tsx                # Fluxo principal de telas, lógica heráldica de filtros, notas e estados principais
│   ├── index.css              # CSS Global aplicando fontes góticas medievais elegantes e diretrizes Tailwind CSS (@import)
│   ├── types.ts               # Tipagens estritas das Eras Históricas, Coordenadas de Portulanos e Viewports
│   │
│   ├── data/
│   │   └── defaultEvents.ts   # Banco de dados nativo de eventos históricos em Português-BR
│   │
│   └── components/
│       ├── WorldMap.tsx       # Componente mestre do Portulano SVG com transições matemáticas telescópicas
│       ├── ScribeChallenge.tsx# O quiz didático com controle de saldos heráldicos e explicações
│       └── ApiPanel.tsx       # Tela de configuração de URLs da Vercel, console de depuração e boilerplate de copy-paste
```

---

## 🚀 Como Executar Localmente

### Pré-requisitos
Certifique-se de possuir o **Node.js** (versão 18 ou superior) e o gerenciador de pacotes **npm** instalados em sua máquina.

### Passos para Inicialização

1.  **Clonar o Repositório**
    ```bash
    git clone https://github.com/seu-usuario/chrono-history.git
    cd chrono-history
    ```

2.  **Instalar todas as dependências necessárias**
    ```bash
    npm install
    ```

3.  **Configurar Variáveis de Ambiente**
    Crie um arquivo `.env` na raiz do projeto com base no modelo `.env.example`:
    ```bash
    cp .env.example .env
    ```

4.  **Iniciar o Servidor em Ambiente de Desenvolvimento**
    Executa o backend de alta fidelidade utilizando `tsx` em conjunto com os middlewares dinâmicos de renderização rápida:
    ```bash
    npm run dev
    ```
    O terminal acusará que a aplicação estará ativa em: `http://localhost:3000`.

5.  **Compilar e Rodar o Ambiente em Produção**
    Para testar o pacote consolidado de alta performance com empacotamento das rotas por `esbuild`:
    ```bash
    npm run build
    npm start
    ```

---

## 📜 Licença

Este compilado de códigos e designs está sob licença exclusiva do Reino de ChronoHistory. Sinta-se livre para ramificar, traduzir, propor decretos imperiais ou utilizar para enriquecer trabalhos acadêmicos de história e computação.

*“Que a bússola dos tempos guie vossos passos através das Eras!”* 🧭👑
