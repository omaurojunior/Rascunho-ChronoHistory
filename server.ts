// Importação dos módulos necessários do Express para controle de rotas de servidor
import express from 'express';
// Biblioteca nativa do NodeJS para lidar com resolve e junção de caminhos do sistema de arquivos
import path from 'path';
// Importação do criador de servidor de desenvolvimento Vite para prover hot reloading e compilados dinâmicos
import { createServer as createViteServer } from 'vite';
// Módulo para carregar arquivos de configuração .env para o ambiente de execução local
import dotenv from 'dotenv';

// Efetua a leitura e acoplamento das chaves do arquivo local .env para variáveis de processo
dotenv.config();

// Verifica se o servidor está rodando em ambiente de produção consolidada
const isProduction = process.env.NODE_ENV === 'production';
// Define a porta do servidor web. Por determinação da infraestrutura de container, deve ser a porta 3000
const PORT = 3000;

// Método mestre para configurar middlewares, rotas servidoras e escuta do backend
async function startServer() {
  // Inicializa o motor do Express
  const app = express();
  // Configura o middleware para recepção e parseamento de requisições contendo corpo em JSON
  app.use(express.json());

  // --- ROTA DE SEGURANÇA 1: Verificação de saúde da API e status de conectividade ---
  app.get('/api/health', (req, res) => {
    // Retorna um objeto simplificado atestando que o servidor está rodando adequadamente
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'ChronoHistory Backend',
      aiEngine: 'local-only'
    });
  });

  // --- ROTA DE PROXY 2: Proxy CORS-Free para conectar com APIs externas da Vercel sem bloqueios ---
  // Esta ferramenta inteligente permite ao cliente burlar restrições de CORS ao encaminhar as requisições pelo servidor
  app.get('/api/proxy-vercel', async (req, res) => {
    // Captura o endereço de destino que foi repassado através da barra de pesquisa de consulta
    const targetUrl = req.query.url as string;
    // Caso a URL informada esteja nula ou vazia, rechaça com código de erro correspondente
    if (!targetUrl) {
      return res.status(400).json({ error: 'Parâmetro "url" é obrigatório no proxy.' });
    }

    try {
      // Reconstrói o link transformando o argumento em um objeto estruturado de URL
      const urlObj = new URL(targetUrl);
      // Percorre os outros filtros adicionais passados para reajustar a busca externa (ano, regiao, etc.)
      Object.keys(req.query).forEach(key => {
        // Ignora a chave identificadora da própria URL alvo
        if (key !== 'url') {
          // Acrescenta os filtros na busca
          urlObj.searchParams.append(key, req.query[key] as string);
        }
      });

      // Imprime o diagnóstico de roteamento no painel interno do servidor
      console.log(`[Proxy] Reencaminhando chamada para Vercel: ${urlObj.toString()}`);
      
      // Efetua a requisição assíncrona real de busca externa na API indicada
      const response = await fetch(urlObj.toString(), {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'ChronoHistory-Client-Proxy'
        }
      });

      // Se o servidor de destino retornar um erro do protocolo HTTP, reporta o mesmo ao cliente
      if (!response.ok) {
        return res.status(response.status).json({
          error: `Erro retornado pela API remota da Vercel: ${response.statusText}`,
          statusCode: response.status
        });
      }

      // Valida se o formato do cabeçalho de resposta realmente se trata de um JSON compatível
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Extrai o retorno em texto comum caso venha incorreto para auditoria rápida
        const textContent = await response.text();
        return res.status(415).json({
          error: 'A API informada não retornou um formato JSON válido.',
          preview: textContent.substring(0, 150)
        });
      }

      // Converte o arquivo recebido para formato JSON nativo e entrega para a aplicação cliente
      const data = await response.json();
      return res.json(data);
    } catch (err: any) {
      // Registra a falha no painel interno do sistema
      console.error('[Proxy Error] Falha de conexão:', err.message);
      // Entrega o erro de barreira de rede avisando sobre a falha na conexão física
      return res.status(502).json({
        error: 'Não foi possível conectar com a API inserida da Vercel.',
        details: err.message
      });
    }
  });

  // --- TRATAMENTO DE ASSETS: Mapeamento de Middleware Vite ou Servidor Estático de Produção ---
  if (!isProduction) {
    // No modo de Desenvolvimento, conecta e liga as rotas atreladas às atualizações de compilação automotivas
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Conecta como middleware do roteamento do express
    app.use(vite.middlewares);
    console.log('[Server] Rodando em modo DESENVOLVIMENTO com middleware do Vite ativo.');
  } else {
    // No modo de Produção consolidado, aponta o diretório raíz de saída dos arquivos compilados dist/
    const distPath = path.join(process.cwd(), 'dist');
    // Fornece de maneira automatizada todos os recursos e arquivos estáticos compilados
    app.use(express.static(distPath));
    // Fallback curinga das rotas SPA para que qualquer rota carregue o index.html principal
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('[Server] Rodando em modo PRODUÇÃO servindo arquivos estáticos de dist/.');
  }

  // Faz o servidor escutar em todas as interfaces de rede na porta especificada 3000
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ChronoHistory Server] Disponível em http://localhost:${PORT}`);
  });
}

// Inicializa a escuta real da esteira do backend do ChronoHistory
startServer();
