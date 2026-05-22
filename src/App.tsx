// Importação dos módulos essenciais do React para gerenciamento de estados reativos e ciclos de efeitos colaterais
import React, { useState, useEffect } from 'react';
// Recursos de animação importados para polimento de transições visuais e estados de exibição das abas
import { motion, AnimatePresence } from 'motion/react';
// Importação de ícones vetoriais heráldicos do Lucide para enriquecer o visual gótico medieval da interface
import { 
  Compass, 
  Clock, 
  MapPin, 
  Sparkles, 
  Filter, 
  Layers, 
  Server, 
  ArrowRight, 
  Info, 
  Calendar, 
  X, 
  BookOpen, 
  HelpCircle,
  Award,
  Globe,
  PenTool,
  Bookmark,
  ChevronRight,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';

// Importa a tipagem oficial estruturada dos acontecimentos históricos
import { HistoricalEvent } from './types';
// Importa o banco nativo integrado contendo os 29 fatos históricos basilares da humanidade
import { DEFAULT_EVENTS } from './data/defaultEvents';
// Importação do astrolábio e mapa de linhas de vento clássicas (Carta Marina)
import WorldMap from './components/WorldMap';
// Importação do painel de controle e handshake com endpoints da Vercel
import ApiPanel from './components/ApiPanel';
// Importação do Desafio do Escriba (Quiz educativo integrado sem consumo de tokens extras)
import ScribeChallenge from './components/ScribeChallenge';

// Lista de anos memoráveis documentados na nossa base para buscas rápidas e cliques fáceis pelo usuário
const FAMOUS_YEARS = [
  { label: '509 a.C.', value: -509, desc: 'A Fundação da República Romana' },
  { label: '44 a.C.', value: -44, desc: 'O Assassinato de Júlio César nos Idos de Março' },
  { label: '79 d.C.', value: 79, desc: 'A Erupção do Monte Vesúvio que soterrou Pompeia' },
  { label: '1066 d.C.', value: 1066, desc: 'A Batalha de Hastings e conquista saxã' },
  { label: '1206 d.C.', value: 1206, desc: 'A Ascensão de Gêngis Khan e do Império Mongol' },
  { label: '1347 d.C.', value: 1347, desc: 'A Chegada arrasadora da Peste Negra à Sicília' },
  { label: '1453 d.C.', value: 1453, desc: 'A Queda do Império Bizantino e Tomada de Constantinopla' },
  { label: '1492 d.C.', value: 1492, desc: 'A Viagem de Cristóvão Colombo e chegada às Bahamas' },
  { label: '1508 d.C.', value: 1508, desc: 'Michelangelo Buonarroti é encomendado na Capela Sistina' },
  { label: '1687 d.C.', value: 1687, desc: 'Isaac Newton publica os Principia da Gravitação Universal' },
  { label: '1789 d.C.', value: 1789, desc: 'A Revolução Francesa e Invasão Popular da Bastilha' },
  { label: '1822 d.C.', value: 1822, desc: 'A Proclamação de Independência do Império do Brasil' },
  { label: '1914 d.C.', value: 1914, desc: 'O Assassinato de Sarajevo e início da Primeira Guerra' },
  { label: '1945 d.C.', value: 1945, desc: 'O Fim da Segunda Guerra e assinatura da Carta de Criação da ONU' },
  { label: '1969 d.C.', value: 1969, desc: 'A Missão Apollo 11 e os primeiros passos do homem na Lua' },
  { label: '1989 d.C.', value: 1989, desc: 'A Redesestruturação Comunista e Queda do Muro de Berlim' }
];

// Utilitário para determinar as Eras Históricas dependendo da posição numérica do ano consultado
const getEraDetails = (year: number) => {
  if (year <= 476) {
    return {
      name: "Antiguidade Clássica",
      desc: "Idade de ascensão das grandes cidades-estado, códigos de leis, filosofia grega e o Império Romano.",
      span: "Até 476 d.C. (Início com a queda de Roma do Ocidente)",
      color: "bg-[#7c2d12]/15 text-[#7c2d12] border-[#7c2d12]/30"
    };
  } else if (year <= 1453) {
    return {
      name: "Idade Média",
      desc: "Era de senhores feudais, fortalecimento de mosteiros, cavalaria militar, castelos de pedra e a Peste Negra.",
      span: "476 d.C. a 1453 d.C. (Início com a Tomada de Constantinopla)",
      color: "bg-[#854d0e]/15 text-[#854d0e] border-[#854d0e]/30"
    };
  } else if (year <= 1789) {
    return {
      name: "Idade Moderna",
      desc: "Séculos do Renascimento cultural, reforma protestante, expansão oceânica colonial e o auge absolutista régio.",
      span: "1453 d.C. a 1789 d.C. (Início com a Queda da Bastilha)",
      color: "bg-[#164e63]/15 text-[#164e63] border-[#164e63]/30"
    };
  } else {
    return {
      name: "Idade Contemporânea",
      desc: "Séculos das revoluções industriais, grandes guerras, consolidamento científico de vanguarda e a corrida tecnológica espacial.",
      span: "1789 d.C. aos dias de Hoje",
      color: "bg-[#065f46]/15 text-[#065f46] border-[#065f46]/30"
    };
  }
};

// Fluxo Reativo Principal do Aplicativo ChronoHistory
export default function App() {
  // Controle do banco de dados reativo geral carregado na orbe terrestre
  const [events, setEvents] = useState<HistoricalEvent[]>(DEFAULT_EVENTS);
  // Controla se o usuário está visualizando o mapa geral ('explorer') ou as conexões Vercel ('api-settings')
  const [activeTab, setActiveTab] = useState<'explorer' | 'api-settings'>('explorer');
  
  // Detêm o valor numérico do ano pesquisado. Inicializado no ano medieval emblemático de 1066 d.C.
  const [filterYear, setFilterYear] = useState<number>(1066);
  // Detêm a região selecionada para filtrar no mapa cartográfico ('all' no padrão mestre)
  const [filterRegion, setFilterRegion] = useState<string>('all');
  
  // Vetor reativo contendo somente os eventos filtrados que se chocam com o ano de pesquisa
  const [filteredEvents, setFilteredEvents] = useState<HistoricalEvent[]>(
    DEFAULT_EVENTS.filter(e => e.year === 1066)
  );

  // Guarda qual evento foi ativamente clicado para mostrar as informações e consequências adicionais do tomo
  const [selectedEvent, setSelectedEvent] = useState<HistoricalEvent | null>(
    DEFAULT_EVENTS.find(e => e.id === '3') || DEFAULT_EVENTS[0]
  );

  // Notas textuais registradas de próprio punho pelo usuário para o ano em voga
  const [scribeNotes, setScribeNotes] = useState<string>('');
  // Gatilho que controla o formulário de redação dos pergaminhos de notas
  const [isEditingNotes, setIsEditingNotes] = useState<boolean>(false);

  // Variável que armazena o canal do endpoint customizado fornecido pelo usuário
  const [vercelUrl, setVercelUrl] = useState<string>('');
  // Monitora o andamento do carregamento assíncrono do banco remoto
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  // Detêm o retorno descritivo de erro caso ocorram bloqueios físicos ou de rede na sincronização externa
  const [vercelErrorMessage, setVercelErrorMessage] = useState<string>('');
  // Identifica para a interface se estamos utilizando os registros da Vercel ou o banco nativo
  const [isUsingCustomApi, setIsUsingCustomApi] = useState<boolean>(false);

  // Cycle Effect disparado sempre que o Ano muda para resgatar as anotações do Escriba do localStorage
  useEffect(() => {
    const key = `medieval_notes_yr_${filterYear}`;
    const saved = localStorage.getItem(key) || '';
    setScribeNotes(saved);
  }, [filterYear]);

  // Registra as notas editadas na estante persistente do navegador do usuário
  const handleSaveNotes = () => {
    const key = `medieval_notes_yr_${filterYear}`;
    localStorage.setItem(key, scribeNotes);
    setIsEditingNotes(false);
  };

  // Paga as anotações registradas e limpa o banco local reativo para aquele período específico
  const handleEraseNotes = () => {
    if (window.confirm("Desejas apagar este pergaminho de crônicas personalizadas?")) {
      const key = `medieval_notes_yr_${filterYear}`;
      localStorage.removeItem(key);
      setScribeNotes('');
      setIsEditingNotes(false);
    }
  };

  // Efetua a conexão e recepção remota de novos fatos históricos mapeados em rotas livres de CORS de servidor
  const handleSyncVercelApi = async () => {
    // Se o usuário limpar o campo, desfaz as alterações e reata as parcerias padrões locais
    if (!vercelUrl) {
      setEvents(DEFAULT_EVENTS);
      setIsUsingCustomApi(false);
      setSyncStatus('idle');
      return;
    }

    setSyncStatus('loading');
    setVercelErrorMessage('');

    try {
      // Dispara a requisição para a nossa rota servidora local proxy que resolve os cabeçalhos de CORS
      const response = await fetch(`/api/proxy-vercel?url=${encodeURIComponent(vercelUrl)}`);
      
      // Lança erro caso o status retorne negativo
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `Servidor retornou status ${response.status}`);
      }

      // Converte a carga útil recebida para formato nativo de Array
      const remoteData = await response.json();

      // Validações formais do vetor recebido antes de acoplá-lo às lentes cartográficas
      if (!Array.isArray(remoteData)) {
        throw new Error('A resposta do servidor Vercel deve ser uma lista de eventos (Array).');
      }

      // Constrói e padroniza cada propriedade garantindo o correto processamento dos alfinetes no mapa
      const validatedData: HistoricalEvent[] = remoteData.map((item: any, idx: number) => {
        if (!item.title || !item.year) {
          throw new Error(`O bloco na posição ${idx} está inválido (falta 'title' ou 'year').`);
        }
        return {
          id: item.id || `remote-${idx}`,
          year: Number(item.year),
          title: item.title,
          description: item.description || '',
          location: item.location || 'Local Não Especificado',
          region: item.region || 'europe',
          category: item.category || 'other',
          lat: Number(item.lat) || 0,
          lng: Number(item.lng) || 0,
          keyFigures: Array.isArray(item.keyFigures) ? item.keyFigures : [],
          details: item.details || ''
        };
      });

      // Salva os dados no banco central da aplicação
      setEvents(validatedData);
      setIsUsingCustomApi(true);
      setSyncStatus('success');
      
      // Filtra de forma inteligente usando a lista de carregamentos remota com os parâmetros ativos do compêndio
      const matched = validatedData.filter(e => e.year === filterYear && (filterRegion === 'all' || e.region === filterRegion));
      setFilteredEvents(matched);
      if (matched.length > 0) {
        setSelectedEvent(matched[0]);
      } else {
        setSelectedEvent(null);
      }

    } catch (err: any) {
      console.error('[Vercel Client Sync Error]', err.message);
      // Registra o erro na tela do usuário
      setVercelErrorMessage(err.message);
      setSyncStatus('error');
    }
  };

  // Atualiza as buscas unindo ano e limites geográficos escolhidos pelo cronologista
  const triggerFilters = (year: number, region: string) => {
    // Grava as novas seleções reativas
    setFilterYear(year);
    setFilterRegion(region);

    // Mapeia e resgata do vetor global quais registros se casam perfeitamente com a busca
    const matches = events.filter(e => {
      const matchesYear = e.year === year;
      const matchesRegion = region === 'all' || e.region === region;
      return matchesYear && matchesRegion;
    });

    // Atualiza a esteira de renderização da interface
    setFilteredEvents(matches);

    // Foca automaticamente no primeiro resultado da busca caso retorne registros
    if (matches.length > 0) {
      setSelectedEvent(matches[0]);
    } else {
      setSelectedEvent(null);
    }
  };

  // Callback de interatividade disparado ao clicar de forma cirúrgica em algum evento
  const handleSelectEvent = (event: HistoricalEvent | null) => {
    setSelectedEvent(event);
  };

  // Reanalisa a Era de visualização com base na mutação do ano de consulta
  const era = getEraDetails(filterYear);

  return (
    <div className="min-h-screen bg-[#070504] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#1d150e] via-[#070504] to-[#030202] text-stone-200 flex flex-col font-sans relative overflow-x-hidden p-1.5 md:p-4">
      {/* Molduras imperiais e filete gótico dourado de topo de página */}
      <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#816a41] via-[#ca9f56] to-[#816a41]" />
      
      {/* 1. CABEÇALHO MANUSCRITO ESTILO CÓDICE MEDIEVAL */}
      <header className="rounded-2xl border border-[#a78b54]/40 bg-[#120e0a]/95 gothic-glass p-4.5 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-3.5 z-40 max-w-7xl w-full mx-auto shadow-2xl relative">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.08, rotate: 360 }}
            transition={{ duration: 1, type: "spring" }}
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#816a41] to-[#ca9f56] flex items-center justify-center text-stone-900 border-2 border-[#ffd700]/30 shadow-lg cursor-pointer"
          >
            {/* Rosa dos Ventos flutuante mística */}
            <Compass className="h-6 w-6 stroke-[2.5]" id="app-logo-icon" />
          </motion.div>
          <div>
            <h1 className="text-2xl font-display font-black tracking-widest text-white uppercase leading-none">
              Chrono<span className="text-[#ca9f56] font-gothic italic">History</span>
            </h1>
            <p className="text-[10px] font-mono text-stone-400 tracking-wider uppercase mt-1">
              📜 Crônicas Universais Medievais e Portulano Ativo
            </p>
          </div>
        </div>

        {/* Chaves e seletores das abas principais (Explorar vs Configurações de API Vercel) */}
        <div className="flex items-center gap-3 select-none">
          <div className="inline-flex rounded-xl bg-stone-950/80 border border-[#a78b54]/30 p-1 shadow-inner">
            <button
              onClick={() => setActiveTab('explorer')}
              className={`rounded-lg px-4 py-1.5 text-xs font-display font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'explorer' 
                  ? 'bg-gradient-to-r from-[#ca9f56] to-[#b58c44] text-stone-950 shadow-lg font-black' 
                  : 'text-stone-400 hover:text-stone-100 hover:bg-stone-900/60'
              }`}
              id="tab-explorer-toggle"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Códice de Eras</span>
            </button>
            <button
              onClick={() => setActiveTab('api-settings')}
              className={`rounded-lg px-4 py-1.5 text-xs font-display font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'api-settings' 
                  ? 'bg-gradient-to-r from-[#ca9f56] to-[#b58c44] text-stone-950 shadow-lg font-black' 
                  : 'text-stone-400 hover:text-stone-100 hover:bg-stone-900/60'
              }`}
              id="tab-api-settings-toggle"
            >
              <Server className="h-3.5 w-3.5" />
              <span>Gárgula Vercel</span>
              {isUsingCustomApi && (
                <span className="h-2 w-2 rounded-full bg-red-600 animate-ping inline-block" />
              )}
            </button>
          </div>

          {/* Indicador heráldico de conexão flutuante visível somente em desktop */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-stone-900 border border-stone-800 px-3.5 py-1 text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-mono font-bold uppercase text-[#ca9f56]">
              API: {isUsingCustomApi ? 'VERCEL ATIVA' : 'LOCAL'}
            </span>
          </div>
        </div>
      </header>

      {/* 2. AREA CENTRAL DE CONTEÚDO DINÂMICO */}
      <main className="flex-1 max-w-7xl w-full mx-auto pt-4 space-y-4">

        <AnimatePresence mode="wait">
          {activeTab === 'explorer' ? (
            <motion.div
              key="explorer-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              
              {/* COLUNA DA ESQUERDA: MAPA PORTULANO DE COORDENADAS + FORMULÁRIOS DE FILTRAGEM (8 DE 12 COLUNAS) */}
              <div className="lg:col-span-8 flex flex-col gap-4">

                {/* PAINEL DE CONTROLE DE FILTRAGEM E ATALHOS HISTÓRICOS */}
                <div className="rounded-2xl border border-[#a78b54]/40 bg-[#120e0a]/90 gothic-glass p-5 md:p-6 space-y-5 shadow-2xl relative overflow-hidden">
                  
                  {/* Decorativo sutil de espada cruzada de fundo */}
                  <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none opacity-5 font-black font-display text-[80px] text-[#ca9f56] select-none">
                    ⚔
                  </div>

                  {/* Topo do painel de controle de busca de pergaminhos */}
                  <div className="flex items-center justify-between border-b border-[#a78b54]/20 pb-3">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4.5 w-4.5 text-[#ca9f56]" />
                      <h2 className="text-xs font-display font-black tracking-widest text-[#ca9f56] uppercase">Compêndio de Filtro e Busca</h2>
                    </div>
                    <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-widest bg-red-950/20 px-3 py-1 rounded border border-red-900/30">
                      EXPLORADOR DE HISTÓRIA
                    </span>
                  </div>

                  {/* FORMULÁRIO DE SELEÇÃO BILATERAL */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    
                    {/* Filtro: Campo numérico dinâmico de Ano */}
                    <div className="md:col-span-5 space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-mono font-black uppercase text-stone-400 flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-red-400" />
                          Cronômetro de Ano
                        </label>
                        <span className="text-xs bg-stone-950 text-[#ca9f56] rounded-xl border border-[#a78b54]/30 px-3 py-0.5 font-mono font-black shadow-inner">
                          {filterYear < 0 ? `${Math.abs(filterYear)} a.C. (A.C.)` : `${filterYear} d.C. (A.D.)`}
                        </span>
                      </div>
                      
                      <div className="flex gap-2">
                        <input
                          type="number"
                          value={filterYear}
                          onChange={(e) => setFilterYear(Number(e.target.value))}
                          placeholder="Ex: 1066 d.C. ou -331 a.C."
                          className="w-full rounded-lg border-2 border-stone-850 bg-stone-950/80 px-3.5 py-2 text-xs text-stone-100 font-bold focus:border-[#ca9f56] focus:outline-none focus:ring-1 focus:ring-[#ca9f56]/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none transition-all duration-300 shadow-inner"
                          id="input-year-filter"
                        />
                      </div>
                    </div>

                    {/* Filtro: Seletor territorial geográfico */}
                    <div className="md:col-span-4 space-y-2">
                      <label className="text-[10px] font-mono font-black uppercase text-stone-400 flex items-center gap-1.5">
                        <Compass className="h-3.5 w-3.5 text-[#ca9f56] inline" />
                        Reinos & Continentes
                      </label>
                      <select
                        value={filterRegion}
                        onChange={(e) => setFilterRegion(e.target.value)}
                        className="w-full rounded-lg border-2 border-stone-850 bg-stone-950/85 p-2 px-3 text-xs text-stone-100 focus:border-[#ca9f56] focus:outline-none focus:ring-1 focus:ring-[#ca9f56]/30 cursor-pointer font-bold transition-all duration-300 shadow-inner"
                        id="select-region-filter"
                      >
                        <option value="all" className="bg-[#120e0a] text-stone-100">Todas as Regiões Mundiais</option>
                        <option value="europe" className="bg-[#120e0a] text-stone-100">Europa Feudal</option>
                        <option value="america" className="bg-[#120e0a] text-stone-100">América Indígena / Descoberta</option>
                        <option value="asia" className="bg-[#120e0a] text-stone-100">Ásia Imperial & Dinástica</option>
                        <option value="africa" className="bg-[#120e0a] text-stone-100">África de Ouro e Mansa Musa</option>
                        <option value="oceania" className="bg-[#120e0a] text-stone-100">Territórios de Oceania</option>
                        <option value="middle_east" className="bg-[#120e0a] text-stone-100">Oriente Médio & Califado</option>
                      </select>
                    </div>

                    {/* Botão de disparo para efetuar as filtragens físicas */}
                    <div className="md:col-span-3">
                      <motion.button
                        whileHover={{ scale: 1.03, boxShadow: "0 0 15px rgba(202,159,86,0.25)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => triggerFilters(filterYear, filterRegion)}
                        className="w-full h-10 rounded-lg bg-[#a13d2d] hover:bg-[#b03d29] text-white border-2 border-[#a13d2d]/10 font-display font-black text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
                        id="btn-trigger-filters"
                      >
                        <Sparkles className="h-4 w-4 shrink-0" />
                        Consultar Pergaminhos
                      </motion.button>
                    </div>

                  </div>

                  {/* Atalhos rápidos de Anos com Rolagem de lado responsiva no Celular */}
                  <div className="space-y-2.5 border-t border-[#a78b54]/20 pt-3.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-stone-400 font-extrabold uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#ca9f56]" />
                      Atalhos rápidos das Eras (Deslize de lado se estiver no celular):
                    </div>
                    
                    {/* Grid fluido que se torna linha rolável horizontalmente em telas pequenas */}
                    <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-none sm:grid sm:grid-cols-4 md:grid-cols-8">
                      {FAMOUS_YEARS.map((shortcut) => {
                        const isActive = filterYear === shortcut.value;
                        return (
                          <motion.button
                            key={shortcut.value}
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => triggerFilters(shortcut.value, filterRegion)}
                            className={`rounded-lg border p-2 px-3 text-[10px] font-mono leading-none transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer min-w-[78px] shrink-0 ${
                              isActive 
                                ? 'bg-gradient-to-b from-[#ca9f56] to-[#b58c44] text-stone-950 border-[#ca9f56] font-black shadow-[0_0_12px_rgba(202,159,86,0.3)]' 
                                : 'bg-stone-950/70 border-stone-850 text-stone-300 hover:bg-stone-900 hover:border-[#ca9f56]/40'
                            }`}
                            title={shortcut.desc}
                            id={`shortcut-${shortcut.value}`}
                          >
                            <span className="font-bold">{shortcut.label.replace(' d.C.', '').replace(' a.C.', '')}</span>
                            <span className={`text-[8.5px] font-display scale-90 truncate w-full mt-0.5 opacity-90 ${isActive ? 'text-stone-900' : 'text-stone-500'}`}>
                              {shortcut.label.includes('a.C.') ? 'a.C.' : 'd.C.'}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* RÉGUA DA ERA HISTÓRICA DO COMPÊNDIO */}
                  <div className="border-t border-[#a78b54]/20 pt-3.5 space-y-2.5 select-none font-sans">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-stone-400 font-extrabold uppercase flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-[#ca9f56] inline shrink-0" />
                        Mapeador da Era Universal
                      </span>
                      <span className={`text-[10px] px-2.5 py-1 rounded font-display font-black uppercase text-xs border ${era.color}`}>
                        {era.name}
                      </span>
                    </div>

                    {/* Barra visual horizontal representando as 4 divisões históricas clássicas */}
                    <div className="relative w-full h-8 rounded-lg bg-stone-950/80 border-2 border-stone-850 flex items-center p-0.5 overflow-hidden">
                      <div className="absolute top-0 bottom-0 left-0 w-[35%] bg-[#7c2d12]/15 border-r border-[#7c2d12]/20 flex items-center justify-center">
                        <span className="text-[8px] font-mono font-extrabold text-[#7c2d12]/80 uppercase">Antiguidade</span>
                      </div>
                      <div className="absolute top-0 bottom-0 left-[35%] w-[35%] bg-[#854d0e]/15 border-r border-[#854d0e]/20 flex items-center justify-center">
                        <span className="text-[8px] font-mono font-extrabold text-amber-500/80 uppercase">Idade Média</span>
                      </div>
                      <div className="absolute top-0 bottom-0 left-[70%] w-[15%] bg-[#164e63]/15 border-r border-[#164e63]/20 flex items-center justify-center">
                        <span className="text-[8px] font-mono font-extrabold text-cyan-400/80 uppercase">Moderna</span>
                      </div>
                      <div className="absolute top-0 bottom-0 left-[85%] w-[15%] bg-[#065f46]/15 flex items-center justify-center">
                        <span className="text-[8px] font-mono font-extrabold text-emerald-400/80 uppercase">Contemp.</span>
                      </div>

                      {/* Marcador deslizador físico indicando a posição do ano pesquisado */}
                      <motion.div 
                        layout
                        className="absolute w-4 h-[90%] bg-gradient-to-b from-[#ca9f56] to-[#b58c44] border border-[#ffd700] rounded-sm flex items-center justify-center shadow-[0_0_15px_rgba(202,159,86,0.6)] transition-all duration-500"
                        style={{
                          left: `${
                            filterYear <= 476 
                              ? Math.max(2, ( (filterYear + 1000) / 1476 ) * 33) 
                              : filterYear <= 1453 
                                ? 35 + ( (filterYear - 476) / 977 ) * 33
                                : filterYear <= 1789 
                                  ? 70 + ( (filterYear - 1453) / 336 ) * 14
                                  : Math.min(96, 85 + ( (filterYear - 1789) / 250 ) * 11)
                          }%`
                        }}
                      >
                        {/* Ping de brilho central ativo */}
                        <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                      </motion.div>
                    </div>
                    <p className="text-[10px] text-stone-300 leading-normal italic bg-stone-950/60 p-3 rounded-lg border border-stone-850">
                      "{era.desc} ({era.span})"
                    </p>
                  </div>

                </div>

                {/* AREA DE CONSTRUÇÃO DO MAPA MUNDI PORTULANO */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-mono text-stone-400 font-extrabold uppercase flex items-center gap-1.5 select-none">
                      <Layers className="h-3.5 w-3.5 text-[#ca9f56]" />
                      Mapa Portulano de Territórios Historicamente Documentados
                    </span>
                    <span className="text-[10px] text-stone-500 select-none font-bold italic">
                      Dica: Clique e arraste nas lentes se tiver zoom ativo
                    </span>
                  </div>
                  
                  {/* Entrega do componente do mapa plano com as loxodromias */}
                  <WorldMap
                    events={filteredEvents}
                    selectedEvent={selectedEvent}
                    onSelectEvent={handleSelectEvent}
                    selectedRegion={filterRegion}
                  />
                </div>

                {/* COMPONENTE DO DESAFIO DO ESCRIBA INTEGRADO */}
                <ScribeChallenge />

              </div>
              
              {/* COLUNA DA DIREITA: DETALHAMENTO DE EVENTOS + NOTAS CUSTOMIZADAS + HISTÓRICO DE CADASTROS (4 COLS) */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                
                {/* EXIBIÇÃO DE DETALHES DE EVENTOS (DOSSÍE HISTÓRICO) */}
                <div className="rounded-2xl border border-[#a78b54]/40 bg-[#120e0a]/90 gothic-glass p-5 space-y-4.5 shadow-2xl flex-1 flex flex-col justify-between select-none relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none opacity-5 font-display text-[40px] text-[#ca9f56]">📜</div>
                  
                  <div>
                    {selectedEvent ? (
                      <div className="space-y-4">
                        
                        {/* Tags temporais e Rótulos Temáticos do evento selecionado */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="rounded bg-red-950/40 border border-[#a13d2d]/40 px-2.5 py-1 text-[10px] font-mono text-red-400 font-extrabold uppercase tracking-wide">
                              {selectedEvent.year < 0 ? `${Math.abs(selectedEvent.year)} a.C. (A.C.)` : `${selectedEvent.year} d.C. (Anno Domini)`}
                            </span>
                            <span className="rounded bg-[#ca9f56]/10 border border-[#ca9f56]/30 px-2.5 py-0.5 text-[9px] font-mono text-[#ca9f56] uppercase tracking-wider font-extrabold">
                              {selectedEvent.category}
                            </span>
                          </div>
                          
                          <h3 className="text-lg font-display font-black text-white tracking-wide uppercase leading-snug">
                            {selectedEvent.title}
                          </h3>
                        </div>

                        {/* Coordenadas e Região Territorial */}
                        <div className="rounded-xl bg-stone-950/70 border border-stone-850 p-3 flex items-center gap-2.5 text-stone-200">
                          <MapPin className="h-4.5 w-4.5 text-red-500 shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-[9px] uppercase font-mono font-black text-stone-500 tracking-wider">Território & Latitude</p>
                            <p className="text-xs truncate font-display font-bold text-white">{selectedEvent.location} ({selectedEvent.lat.toFixed(2)}°, {selectedEvent.lng.toFixed(2)}°)</p>
                          </div>
                        </div>

                        {/* Texto descritivo básico do acontecido */}
                        <p className="text-xs text-stone-300 leading-relaxed bg-stone-950/40 p-3.5 rounded-xl border border-stone-850 font-display font-medium shadow-inner">
                          {selectedEvent.description}
                        </p>

                        {/* Lista de personagens fundamentais associados ao evento */}
                        {selectedEvent.keyFigures && selectedEvent.keyFigures.length > 0 && (
                          <div className="space-y-1.5">
                            <p className="text-[10px] font-mono font-black uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                              <Award className="h-3.5 w-3.5 text-[#ca9f56]" />
                              Personagens Envolvidos:
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedEvent.keyFigures.map((fig, idx) => (
                                <span 
                                  key={`fig-${idx}`}
                                  className="rounded-lg bg-stone-900 border border-[#a78b54]/25 px-2.5 py-1 text-[10px] font-display font-black text-[#ca9f56]"
                                >
                                  {fig}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Análise das Consequências e Desdobramentos (Dossiê de Fundo) */}
                        {selectedEvent.details && (
                          <div className="border-t border-[#a78b54]/25 pt-4 mt-2 space-y-2">
                            <h4 className="text-[10px] font-mono font-black uppercase tracking-wider text-[#ca9f56] flex items-center gap-1.5">
                              <BookOpen className="h-3.5 w-3.5 text-[#ca9f56]" />
                              Compêndio Histórico e Consequências
                            </h4>
                            <p className="text-xs text-stone-300 leading-relaxed bg-stone-950/65 p-4 rounded-xl border-2 border-dashed border-stone-850 font-serif shadow-inner">
                              "{selectedEvent.details}"
                            </p>
                          </div>
                        )}

                      </div>
                    ) : (
                      // Caixa de fallback se a busca regional estiver vazia
                      <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                        <div className="rounded-full bg-stone-900 border border-[#a78b54]/30 p-4 text-[#ca9f56]">
                          <BookOpen className="h-8 w-8 animate-pulse" />
                        </div>
                        <div>
                          <p className="text-xs font-display font-black text-white uppercase tracking-wider">Pergaminho de Dossiê</p>
                          <p className="text-[11px] text-stone-400 mt-1.5 leading-relaxed font-sans">
                            Selecione um acontecimento na lista das Eras ou clique diretamente nos sêlos lacrados do astrolábio para ler o tomo de crônicas.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Informações básicas estáticas rodapés */}
                  {selectedEvent && (
                    <div className="border-t border-stone-850 pt-3 flex items-center justify-between text-[9px] font-mono text-stone-500 uppercase font-black">
                      <span>Index identificador: #{selectedEvent.id}</span>
                      <span>Análise Chronos</span>
                    </div>
                  )}

                </div>

                {/* CRÔNICAS INTERATIVAS DO REINO (NOTAS PERSISTENTES DO ESCRIBA) */}
                <div className="rounded-2xl border border-[#a78b54]/30 bg-[#120e0a]/80 gothic-glass p-5 space-y-3.5 shadow-2xl relative text-stone-200">
                  <div className="absolute top-2 right-4 text-[#ca9f56] opacity-15">
                    {/* Ícone dótilo com caneta tinteiro */}
                    <PenTool className="h-7 w-7" />
                  </div>

                  <div className="flex items-center gap-2 border-b border-[#a78b54]/20 pb-1.5 mb-1">
                    <PenTool className="h-4.5 w-4.5 text-[#ca9f56] shrink-0" />
                    <h3 className="text-xs font-display font-black uppercase tracking-wider text-white">
                      Vossas Notas neste Ano ({filterYear})
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {isEditingNotes ? (
                      // Form de escrita com botões de deletar, cancelar e salvar
                      <div className="space-y-2">
                        <textarea
                          value={scribeNotes}
                          onChange={(e) => setScribeNotes(e.target.value)}
                          placeholder="Tu és o Escriba do Reino. Registra tuas crônicas ou anotações históricas para este ano..."
                          className="w-full h-32 rounded-lg border border-stone-800 bg-stone-950 p-2.5 text-xs text-white focus:outline-none focus:border-[#ca9f56] font-sans leading-relaxed shadow-inner"
                          id="text-scribe-chronicle"
                        />
                        <div className="flex gap-1.5 justify-end">
                          <button
                            onClick={handleEraseNotes}
                            className="p-1 px-3 text-[10px] rounded bg-red-950 text-red-400 border border-red-500/30 font-bold transition-all cursor-pointer"
                          >
                            Destruir
                          </button>
                          <button
                            onClick={() => setIsEditingNotes(false)}
                            className="p-1 px-3 text-[10px] rounded bg-stone-900 text-stone-400 border border-stone-800 font-bold transition-all cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={handleSaveNotes}
                            className="p-1.5 px-4.5 text-[10px] rounded bg-[#ca9f56] hover:bg-[#b08442] text-stone-950 font-black tracking-wider uppercase transition-all cursor-pointer shadow-md"
                          >
                            Selar Notas
                          </button>
                        </div>
                      </div>
                    ) : (
                      // Exibição reativa das notas escritas ou convite para escrevê-las
                      <div className="space-y-3">
                        {scribeNotes ? (
                          <div className="bg-stone-950/40 p-3.5 rounded-lg border border-stone-850 relative">
                            <p className="text-[11px] text-stone-300 leading-relaxed italic break-words">
                              "{scribeNotes}"
                            </p>
                            <div className="mt-3.5 flex justify-end">
                              <button
                                onClick={() => setIsEditingNotes(true)}
                                className="text-[10px] text-[#ca9f56] font-black underline hover:text-white flex items-center gap-1 cursor-pointer"
                              >
                                Reescrever Pergaminho →
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center p-5 rounded-lg border border-stone-850/60 bg-stone-950/40">
                            <p className="text-[10px] text-stone-500 leading-normal mb-2.5">
                              Nenhuma crônica tua escrita no pergaminho do ano {filterYear}.
                            </p>
                            <button
                              onClick={() => setIsEditingNotes(true)}
                              className="p-1.5 px-4 text-[10.5px] rounded border border-[#ca9f56]/30 hover:border-[#ca9f56] bg-stone-950 text-[#ca9f56] font-display font-black tracking-wider uppercase transition-all cursor-pointer shadow-sm flex items-center gap-1.5 mx-auto"
                            >
                              <PenTool className="h-3.5 w-3.5" /> Registrar Notas
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* LISTA LATERAL DE ANAIS DAS ERAS (EVENTOS FILTRADOS DISPONÍVEIS) */}
                <div className="rounded-2xl border border-[#a78b54]/30 bg-[#120e0a]/80 gothic-glass p-5 space-y-4 shadow-2xl max-h-[400px] overflow-y-auto flex flex-col select-none">
                  <div className="flex items-center gap-2 border-b border-stone-800 pb-2 mb-1">
                    <Clock className="h-4.5 w-4.5 text-[#ca9f56] shrink-0" />
                    <h3 className="text-xs font-display font-black uppercase tracking-wider text-white">
                      Anais das Eras ({filteredEvents.length})
                    </h3>
                  </div>

                  <div className="flex-1 space-y-3">
                    {filteredEvents.length > 0 ? (
                      // Exibe os alfinetes se houver registros válidos
                      <div className="relative border-l-2 border-stone-850 pl-4 space-y-4 py-1.5">
                        {filteredEvents.map((event, idx) => {
                          const isSelected = selectedEvent?.id === event.id;
                          return (
                            <motion.div 
                              key={`timeline-${event.id}`}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.2, delay: idx * 0.05 }}
                              className="relative cursor-pointer transition-all"
                              onClick={() => handleSelectEvent(event)}
                            >
                              {/* Bolinha dourada ou preta indicadora da trilha temporal */}
                              <span className={`absolute -left-[22.5px] top-1.5 h-3.5 w-3.5 rounded-full border-2 transition-all flex items-center justify-center ${
                                isSelected 
                                  ? 'bg-gradient-to-r from-[#ca9f56] to-[#b58c44] border-amber-300 shadow-[0_0_10px_rgba(202,159,86,0.5)]' 
                                  : 'bg-stone-900 border-stone-850'
                              }`} />

                              <div className={`p-4 rounded-xl border transition-all duration-300 ${
                                isSelected 
                                  ? 'bg-[#1c140e] border-[#ca9f56]/50 shadow-lg' 
                                  : 'bg-stone-950/20 border-transparent hover:bg-stone-900/40 hover:border-[#ca9f56]/20'
                              }`}>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[10px] font-mono font-black text-[#ca9f56]">
                                    {event.year < 0 ? `${Math.abs(event.year)} a.C.` : `${event.year} d.C.`}
                                  </span>
                                  <span className="text-[9px] font-mono text-stone-500 flex items-center gap-1 font-bold uppercase">
                                    <MapPin className="h-3 w-3 text-stone-600" />
                                    {event.location.split(',')[0]}
                                  </span>
                                </div>
                                <h4 className={`text-xs font-display font-black leading-snug tracking-wider uppercase ${
                                  isSelected ? 'text-[#ca9f56]' : 'text-stone-200'
                                }`}>
                                  {event.title}
                                </h4>
                                <p className="text-[11px] text-stone-400 mt-1.5 line-clamp-2 leading-relaxed">
                                  {event.description}
                                </p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      // Mensagem vazia de recomendação com atalhos históricos recomendados
                      <div className="text-center py-6 space-y-3.5">
                        <div className="rounded-full bg-stone-950 border border-stone-850 p-3.5 text-stone-500 inline-flex">
                          <Info className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-display font-black text-white uppercase tracking-wider">Pergaminho Vazio</p>
                          <p className="text-[10px] text-stone-500 leading-normal max-w-[240px] mx-auto">
                            Nenhum acontecimento registrado neste ano ({filterYear}) nesta região histórica.
                          </p>
                        </div>
                        
                        {/* Seção com teleportes rápidos de recomendação */}
                        <div className="border-t border-stone-850 pt-3.5 space-y-2">
                          <p className="text-[9px] font-mono font-black tracking-wider uppercase text-stone-500">Mudar Rota de Viagem:</p>
                          <div className="flex flex-col gap-2 items-center">
                            <button
                              onClick={() => triggerFilters(1492, 'america')}
                              className="text-[10.5px] text-[#ca9f56] hover:text-white font-display font-black hover:underline flex items-center gap-1.5 cursor-pointer"
                              id="btn-teleport-america"
                            >
                              Caravelas em 1492 <ArrowRight className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => triggerFilters(1789, 'europe')}
                              className="text-[10.5px] text-[#ca9f56] hover:text-white font-display font-black hover:underline flex items-center gap-1.5 cursor-pointer"
                              id="btn-teleport-french"
                            >
                              Revolução em Paris em 1789 <ArrowRight className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => triggerFilters(1066, 'europe')}
                              className="text-[10.5px] text-[#ca9f56] hover:text-white font-display font-black hover:underline flex items-center gap-1.5 cursor-pointer"
                              id="btn-teleport-rome"
                            >
                              Normandos em Hastings em 1066 <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </motion.div>
          ) : (
            // ABA DE CONFIGURAÇÕES DE INTERFACE DO HANDSHAKE DA VERCEL
            <motion.div
              key="api-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-3xl mx-auto"
            >
              <div className="flex items-center gap-2 mb-4">
                <button
                  onClick={() => setActiveTab('explorer')}
                  className="rounded-xl bg-stone-900 border border-stone-800 hover:border-[#ca9f56]/40 text-stone-300 hover:text-white p-2 px-5 text-xs font-display font-black tracking-widest uppercase inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                  id="btn-back-to-explorer"
                >
                  ← Voltar ao Pergaminho Central
                </button>
              </div>

              <div className="rounded-2xl border border-stone-850 bg-stone-950 p-5 shadow-2xl">
                {/* Repassa as propriedades dinâmicas e o callback de proxy livre de CORS do server.ts */}
                <ApiPanel
                  apiUrl={vercelUrl}
                  onUrlChange={setVercelUrl}
                  onSync={handleSyncVercelApi}
                  syncStatus={syncStatus}
                  errorMessage={vercelErrorMessage}
                  eventsCount={events.length}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* 3. RODAPÉ ESTILIZADO DE CASTELO */}
      <footer className="border-t border-[#a78b54]/25 bg-[#0a0806] py-7 px-6 text-center text-xs text-stone-500 shrink-0 mt-6 rounded-2xl max-w-7xl w-full mx-auto shadow-inner relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-[#ca9f56]/5 rounded-full blur-2xl pointer-events-none" />
        
        <p className="font-mono text-[9px] tracking-widest uppercase text-stone-600 font-bold">
          ChronoHistory Timeline Medieval Engine &bull; Mappa Mundi Regesta
        </p>
        <p className="mt-2 font-display text-stone-400 text-[11px] tracking-wide">
          Google AI Studio &bull; Criado em React com CSS Loxodrômico. Desenvolvido para Alta Interação de Aprendizado sem Consumo de Tokens.
        </p>
      </footer>
      
    </div>
  );
}
