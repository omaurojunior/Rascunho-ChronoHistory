// Importa bibliotecas essenciais do ecossistema React para controle de estados locais de interação
import React, { useState } from 'react';
// Importação dos ícones estilizados da biblioteca lucide-react para dar contexto visual clássico/decorativo
import { 
  Database, 
  Link2, 
  CheckCircle, 
  XCircle, 
  Terminal, 
  Copy, 
  Check, 
  Info, 
  CloudLightning,
  HelpCircle
} from 'lucide-react';
// Importa o tipo do evento para validação e representação dos registros recebidos das Eras
import { HistoricalEvent } from '../types';

// Propriedades recebidas pelo painel de controle e integração remota
interface ApiPanelProps {
  // Endereço de endpoint da API que o usuário deseja acoplar dinamicamente
  apiUrl: string;
  // Função callback disparada ao alterar a caixa de texto de URL
  onUrlChange: (url: string) => void;
  // Método assíncrono para iniciar a sincronização com o endereço fornecido
  onSync: () => Promise<void>;
  // Estado que monitora o andamento do carregamento e sincronização dos registros remotos
  syncStatus: 'idle' | 'loading' | 'success' | 'error';
  // Histórico de mensagens de erro capturadas se a sincronização falhar
  errorMessage: string;
  // Total de eventos atualmente carregados na base da aplicação
  eventsCount: number;
}

// Representação do componente que permite injetar dados customizados por meio de funções servidoras Vercel
export default function ApiPanel({
  apiUrl,
  onUrlChange,
  onSync,
  syncStatus,
  errorMessage,
  eventsCount
}: ApiPanelProps) {
  // Estado local para notificar visualmente por alguns segundos que o código-fonte foi copiado de forma bem-sucedida
  const [copied, setCopied] = useState(false);
  // Lista de registros de logs cronológicos exibidos na tela simuladora do terminal
  const [logs, setLogs] = useState<string[]>([]);

  // Modelo didático de código de função servidora para colar em plataformas sem necessidade de criar o zero
  const serverlessCode = `/**
 * Cole este arquivo em "/api/events.js" no seu projeto Vercel
 * Certifique-se de configurar a resposta de CORS se necessário ou utilizar o proxy do ChronoHistory.
 */

const eventsPath = [
  {
    "id": "v1",
    "year": 1789,
    "title": "A Tomada da Bastilha",
    "description": "Início emblemático da Revolução Francesa contra o absolutismo de Luís XVI.",
    "location": "Paris, França",
    "region": "europe",
    "category": "politics",
    "lat": 48.8534,
    "lng": 2.3488,
    "keyFigures": ["Luís XVI", "Robespierre"]
  },
  {
    "id": "v2",
    "year": 1492,
    "title": "Descobrimento do Novo Mundo",
    "description": "Colombo atraca nas Bahamas iniciando a expansão colonial espanhola.",
    "location": "Bahamas, Caribe",
    "region": "america",
    "category": "exploration",
    "lat": 24.0250,
    "lng": -74.5244,
    "keyFigures": ["Colombo"]
  }
];

export default function handler(request, response) {
  // Ativa as configurações de cabeçalhos de CORS para permitir requisições sem bloqueio de navegadores
  response.setHeader('Access-Control-Allow-Credentials', true);
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (request.method === 'OPTIONS') {
    return response.status(200).end();
  }

  const { year, region } = request.query;
  let filtered = [...eventsPath];

  // Filtra de forma inteligente por ano correspondente se passado
  if (year) {
    filtered = filtered.filter(e => e.year === parseInt(year));
  }

  // Filtra por região específica se não for indicado todos os continentes
  if (region && region !== 'all') {
    filtered = filtered.filter(e => e.region === region);
  }

  return response.status(200).json(filtered);
}`;

  // Copia o corpo do boilerplate de código servidor para a área de transferência do usuário
  const copyToClipboard = () => {
    // Escreve os dados usando a API nativa de clipboards do navegador
    navigator.clipboard.writeText(serverlessCode);
    // Firma o estado de cópia bem-sucedida para o botão mudar de cor e texto
    setCopied(true);
    // Reseta o indicador de sucesso após 2 segundos
    setTimeout(() => setCopied(false), 2000);
  };

  // Método disparador do handshake físico e teste de recebimento de resposta do endpoint
  const handleTestConnection = async () => {
    // Registra o marcador de horário da postagem das mensagens
    const timestamp = new Date().toLocaleTimeString();
    // Preenche os registros iniciais simulando as etapas de conexão de sockets
    setLogs([
      `[${timestamp}] Iniciando teste de handshake com a Vercel...`,
      `[${timestamp}] Desviando de CORS via canal proxy seguro...`,
      `[${timestamp}] Requisitando endpoint: ${apiUrl || 'Localhost'}`
    ]);

    try {
      // Inicia a função callback assíncrona herdada do componente superior
      await onSync();
      // Registra o tempo final
      const endTimestamp = new Date().toLocaleTimeString();
      // Valida se houve erros em cascata
      if (syncStatus === 'error' || errorMessage) {
        setLogs(prev => [
          ...prev,
          `[${endTimestamp}] ❌ Erro de handshake: ${errorMessage || 'Falha ao processar resposta da API Vercel.'}`
        ]);
      } else {
        setLogs(prev => [
          ...prev,
          `[${endTimestamp}] 🗸 Conexão bem-sucedida!`,
          `[${endTimestamp}] 🗸 Recebidos com sucesso do servidor.`
        ]);
      }
    } catch (e: any) {
      // Imprime retorno de erro imprevisto
      setLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] ❌ Erro inesperado: ${e.message}`
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. SEÇÃO EXPOSITIVA DA INTEGRAÇÃO DE ARQUIVOS SERVIDORES DA VERCEL */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm">
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-amber-500/10 p-2.5 text-amber-500 shrink-0">
            {/* Ícone clássico de banco de dados */}
            <Database className="h-6 w-6" id="api-panel-db-icon" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              Integração de Eventos com API Vercel
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Desenvolveu uma API própria na Vercel? Configure o ChronoHistory para consumir os seus registros dinamicamente! O ChronoHistory reencaminhará as consultas através de um canal proxy CORS-Free para garantir estabilidade imediata.
            </p>
          </div>
        </div>
      </div>

      {/* 2. CAIXA DE CONFIGURAÇÃO DE INPUT E BOTÕES DE DISPARO */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
        <div>
          <label className="block text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
            URL do seu Endpoint na Vercel
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-3 flex items-center text-slate-500 pointer-events-none">
                {/* Ícone de elo de link */}
                <Link2 className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => onUrlChange(e.target.value)}
                placeholder="https://exemplo-api.vercel.app/api/events"
                className="w-full rounded-lg border border-slate-800 bg-slate-900/80 py-2.5 pl-10 pr-4 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                id="input-vercel-url"
              />
            </div>
            <button
              onClick={handleTestConnection}
              disabled={syncStatus === 'loading' || !apiUrl}
              className="rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 px-5 py-2.5 font-bold text-xs inline-flex items-center justify-center gap-1.5 active:scale-98 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
              id="btn-sync-api"
            >
              {/* Ícone animado disparador de conexão mística */}
              <CloudLightning className="h-3.5 w-3.5 shrink-0" />
              {syncStatus === 'loading' ? 'Sincronizando...' : 'Conectar e Sincronizar'}
            </button>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
            <Info className="h-3 w-3 shrink-0" />
            Deixe este campo em branco para continuar explorando a base de dados padrão integrada da aplicação.
          </p>
        </div>

        {/* 3. SIMULADOR DE CONSOLE/TERMINAL DE REGISTROS DE HANDSHAKE */}
        {logs.length > 0 && (
          <div className="rounded-lg border border-slate-850 bg-slate-900/40 p-4">
            <div className="flex items-center gap-2 border-b border-slate-850 pb-2 mb-2 text-slate-400">
              {/* Ícone do console ativo */}
              <Terminal className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase">Retorno do Terminal Chronos</span>
            </div>
            <div className="font-mono text-[10px] space-y-1 text-slate-300 max-h-24 overflow-y-auto">
              {/* Mapeamento e renderização colorida de cada log gravado */}
              {logs.map((log, i) => (
                <div key={i} className={log.includes('❌') ? 'text-red-400' : (log.includes('🗸') ? 'text-green-400' : '')}>
                  {log}
                </div>
              ))}
              {syncStatus === 'success' && (
                <div className="text-green-400 mt-1 font-bold">
                  ✓ Sincronização Concluída: {eventsCount} acontecimentos mapeados com êxito!
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. GUIA INFORMATIVO COM BOILERPLATE COPY-PASTE */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/20 p-5 space-y-4">
        <div>
          <h4 className="text-xs font-mono font-bold text-amber-500 flex items-center gap-2">
            <HelpCircle className="h-4 w-4" />
            COMO FORMATAR O RETORNO DA SUA API?
          </h4>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Sua API Vercel deve retornar uma lista de objetos JSON seguindo estritamente a tipagem exigida para que sejam ilustrados no globo e na linha do tempo. Veja a estrutura esperada:
          </p>
        </div>

        {/* Bloco contendo código boiler para cópia imediata */}
        <div className="relative">
          <div className="absolute top-2.5 right-2.5 z-10">
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 font-mono text-[10px] font-bold text-slate-300 transition-colors"
              title="Copiar Boilerplate"
              id="btn-copy-boilerplate"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-green-400" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copiar Código
                </>
              )}
            </button>
          </div>
          <pre className="rounded-lg bg-slate-950 border border-slate-850 p-4 pt-12 overflow-x-auto text-[10px] font-mono text-slate-300 leading-normal max-h-52">
            <code>{serverlessCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
