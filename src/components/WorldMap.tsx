// Importação das utilidades do React necessárias para manipular estados, referências físicas de DOM e efeitos colaterais
import React, { useState, useRef, useEffect } from 'react';
// Recursos de animação importados do motor motion para controlar as transições de marcação de alfinetes
import { motion, AnimatePresence } from 'motion/react';
// Interfaces reativas com as definições de Tipagem e Viewport de Zoom
import { HistoricalEvent, MapViewport } from '../types';
// Coleção estilizada de ícones vetoriais da biblioteca Lucide
import { 
  Plus, 
  Minus, 
  Maximize, 
  Compass, 
  MapPin, 
  Sparkles,
  Anchor
} from 'lucide-react';

// Atributos repassados pelo componente pai para renderizar as conexões e interatividades do mapa
interface WorldMapProps {
  // Lista com os fatos históricos recolhidos que devem ser plotados no globo
  events: HistoricalEvent[];
  // Evento específico que o usuário clicou e está lendo relatos ativamente
  selectedEvent: HistoricalEvent | null;
  // Função sinalizadora enviada para o pai ao clicar em algum selo do mapa
  onSelectEvent: (event: HistoricalEvent | null) => void;
  // Região continental filtradora de reinos atualmente selecionada
  selectedRegion: string;
}

// Largura oficial do desenho plano do mapa em pixels virtuais (coordenada X mestre)
const MAP_WIDTH = 1000;
// Altura oficial do desenho plano do mapa em pixels de renderização (coordenada Y mestre)
const MAP_HEIGHT = 500;

// Polígonos de referências geográficas desenhados à mão para ilustrar continentes estilizados da Carta Marina
const CONTINENTS = [
  {
    name: 'América do Norte',
    points: [
      [33, 69], [120, 60], [180, 50], [250, 45], [300, 30], [350, 25], [377, 40], [330, 80],
      [310, 110], [295, 130], [305, 150], [285, 175], [290, 195], [260, 215], [240, 240], 
      [225, 235], [210, 195], [175, 190], [150, 170], [180, 140], [155, 120], [115, 130], 
      [80, 115], [52, 95]
    ]
  },
  {
    name: 'Gronelândia',
    points: [
      [360, 25], [390, 20], [420, 35], [410, 60], [385, 65], [365, 45]
    ]
  },
  {
    name: 'América do Sul',
    points: [
      [250, 245], [280, 260], [330, 275], [370, 290], [388, 310], [375, 340], [345, 380], 
      [325, 420], [315, 455], [300, 450], [305, 410], [285, 380], [268, 335], [258, 305], 
      [248, 280]
    ]
  },
  {
    name: 'África',
    points: [
      [475, 152], [500, 150], [530, 158], [565, 170], [585, 170], [590, 185], [575, 215], 
      [610, 230], [630, 245], [642, 265], [620, 295], [605, 320], [595, 355], [575, 395], 
      [560, 402], [545, 385], [540, 345], [505, 315], [475, 290], [450, 265], [442, 248], 
      [430, 225], [445, 195], [460, 170]
    ]
  },
  {
    name: 'Madagascar',
    points: [
      [635, 340], [648, 348], [640, 382], [628, 375]
    ]
  },
  {
    name: 'Eurasia (Europa + Ásia)',
    points: [
      [470, 140], [478, 120], [465, 105], [480, 85], [500, 60], [515, 55], [525, 70], 
      [540, 50], [570, 48], [610, 52], [660, 45], [720, 40], [790, 35], [860, 42], 
      [910, 48], [940, 55], [942, 85], [925, 110], [928, 135], [908, 148], [900, 172], 
      [875, 180], [868, 205], [878, 222], [842, 240], [810, 242], [792, 235], [785, 248], 
      [770, 252], [755, 235], [725, 240], [710, 250], [690, 235], [680, 205], [665, 198], 
      [640, 205], [615, 208], [605, 195], [592, 172], [570, 158], [558, 135], [538, 130], 
      [512, 125], [498, 138]
    ]
  },
  {
    name: 'Índia (Península)',
    points: [
      [675, 200], [688, 215], [700, 238], [712, 225], [718, 205]
    ]
  },
  {
    name: 'Reino Unido e Irlanda',
    points: [
      [465, 95], [475, 85], [485, 90], [478, 105], [468, 102]
    ]
  },
  {
    name: 'Escandinávia',
    points: [
      [530, 50], [550, 40], [562, 50], [550, 75], [535, 78]
    ]
  },
  {
    name: 'Japão',
    points: [
      [918, 130], [928, 140], [915, 165], [910, 155]
    ]
  },
  {
    name: 'Filipinas e Indonésia',
    points: [
      [825, 225], [840, 235], [845, 255], [830, 270], [810, 268], [795, 255]
    ]
  },
  {
    name: 'Austrália',
    points: [
      [810, 350], [840, 325], [870, 320], [895, 335], [910, 350], [922, 385], [915, 410], 
      [880, 415], [830, 408], [815, 385]
    ]
  },
  {
    name: 'Nova Zelândia',
    points: [
      [935, 420], [945, 435], [938, 450], [928, 440]
    ]
  }
];

// Transforma as coordenadas globais de latitude e longitude reais em coordenadas cartesianas X/Y bidimensionais para repousar na tela
export function latLngToXY(lat: number, lng: number): { x: number; y: number } {
  // Conversão horizontal simples: as longitudes vão de -180 a 180, mapeadas para a largura total do mapa SVG (1000 pixels)
  const x = ((lng + 180) / 360) * MAP_WIDTH;
  // Conversão vertical clássica: as latitudes vão de -90 a 90, mapeadas de cima para baixo na altura total (500 pixels)
  const y = ((90 - lat) / 180) * MAP_HEIGHT;
  // Retorna os pontos calculados de intersecção cartesiana
  return { x, y };
}

// Formata coordenadas cartográficas geográficas seguindo nomenclatura mística dos astrolábios das Caravelas medievais em PT-BR
function formatMedievalCoordinates(lat: number, lng: number): string {
  // Define o hemisfério Norte ou Sul
  const ns = lat >= 0 ? 'N' : 'S';
  // Define a direção Leste ou Oeste usando o termo medieval 'O'
  const eo = lng >= 0 ? 'L' : 'O'; 
  // Captura o valor modular físico das variáveis com 2 casas de precisão astrolábica
  const absLat = Math.abs(lat).toFixed(2);
  const absLng = Math.abs(lng).toFixed(2);
  // Retorna o rótulo formatado legível em PT-BR
  return `${absLat}° ${ns} • ${absLng}° ${eo}`;
}

// Desenha o contâiner visual místico do Mapa das Eras
export default function WorldMap({ events, selectedEvent, onSelectEvent, selectedRegion }: WorldMapProps) {
  // Referência do contêiner físico para acoplar capturas de dimensões e movimentos
  const containerRef = useRef<HTMLDivElement>(null);
  // Controla o posicionamento bidimensional do zoom nas lentes das lunetas virtuais
  const [viewport, setViewport] = useState<MapViewport>({ x: 0, y: 0, zoom: 1 });
  // Controla se o usuário está arrastando fisicamente o mapa com o cursor clicado
  const [isDragging, setIsDragging] = useState(false);
  // Guarda temporariamente os pontos X/Y originais onde se deu início ao clique de arraste
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  // Monitora qual pin de acontecimento está com o mouse pairando em cima
  const [hoveredEvent, setHoveredEvent] = useState<HistoricalEvent | null>(null);

  // Efeito reativo disparado ao selecionar um evento na lateral, movendo as lentes das lunetas para focar no respectivo sêlo
  useEffect(() => {
    if (selectedEvent) {
      // Converte as latitudes em pontos numéricos bidimensionais cartesianas
      const { x, y } = latLngToXY(selectedEvent.lat, selectedEvent.lng);
      // Foca ampliação de zoom médio-avançado no local focalizado
      const zoomLevel = 1.8;
      
      // Ajusta o foco cartesiano calculando o centro do mapa para direcioná-lo até lá
      const nextX = MAP_WIDTH / 2 - x * zoomLevel;
      const nextY = MAP_HEIGHT / 2 - y * zoomLevel;
      
      // Estabelece limites espaciais para que o mapa não extrapole e desapareça da tela de visão do usuário
      const limitX = MAP_WIDTH * (zoomLevel - 1);
      const limitY = MAP_HEIGHT * (zoomLevel - 1);

      // Atualiza o estado da Viewport de visualização do mapa para engatar o movimento animado
      setViewport({
        zoom: zoomLevel,
        x: Math.min(Math.max(nextX, -limitX), 0),
        y: Math.min(Math.max(nextY, -limitY), 0),
      });
    }
  }, [selectedEvent]);

  // Função disparada pelo botão "Aproximar Luneta" para ampliar o nível de detalhe
  const handleZoomIn = () => {
    setViewport(prev => {
      // Amplia o nível de zoom até o teto máximo de 4x de aproximação
      const nextZoom = Math.min(prev.zoom + 0.4, 4);
      // Calcula o multiplicador matemático proporcional de redimensionamento
      const scaleChange = nextZoom / prev.zoom;
      // Pega o ponto âncora central do mapa para basear a ampliação telescópica
      const centerX = MAP_WIDTH / 2;
      const centerY = MAP_HEIGHT / 2;
      
      // Realinha as variáveis posicionais de arraste X e Y proporcionalmente ao centro
      const newX = centerX - (centerX - prev.x) * scaleChange;
      const newY = centerY - (centerY - prev.y) * scaleChange;
      
      // Aplica barreiras limites
      const limitX = MAP_WIDTH * (nextZoom - 1);
      const limitY = MAP_HEIGHT * (nextZoom - 1);

      // Devolve o novo estado de visualização
      return {
        zoom: nextZoom,
        x: Math.min(Math.max(newX, -limitX), 0),
        y: Math.min(Math.max(newY, -limitY), 0),
      };
    });
  };

  // Função acionada pelo controle "Afastar Luneta" reduzindo a imagem telescópica
  const handleZoomOut = () => {
    setViewport(prev => {
      // Reduz o nível de zoom respeitando o limite mínimo padrão de 1x (visão total da orbe marítima)
      const nextZoom = Math.max(prev.zoom - 0.4, 1);
      // Se retornar à visão padrão sem zoom, reseta as deflexões X/Y para zero absoluto
      if (nextZoom === 1) {
        return { zoom: 1, x: 0, y: 0 };
      }
      // Calcula a distorção proporcional
      const scaleChange = nextZoom / prev.zoom;
      const centerX = MAP_WIDTH / 2;
      const centerY = MAP_HEIGHT / 2;
      
      // Recalcula o reposicionamento X/Y com base no recuo da escala
      const newX = centerX - (centerX - prev.x) * scaleChange;
      const newY = centerY - (centerY - prev.y) * scaleChange;
      
      // Define os limites máximos de arraste da orbe física
      const limitX = MAP_WIDTH * (nextZoom - 1);
      const limitY = MAP_HEIGHT * (nextZoom - 1);

      // Devolve o estado de arraste atualizado
      return {
        zoom: nextZoom,
        x: Math.min(Math.max(newX, -limitX), 0),
        y: Math.min(Math.max(newY, -limitY), 0),
      };
    });
  };

  // Reseta por completo as distorções lunares de escala e limpa as seleções de pontos do compêndio
  const handleReset = () => {
    setViewport({ x: 0, y: 0, zoom: 1 });
    onSelectEvent(null);
  };

  // Disparado no clique do botão esquerdo inicial para preparar a engrenagem de arraste manual do pergaminho do mapa
  const handleMouseDown = (e: React.MouseEvent) => {
    // Se o zoom estiver em 1x, impede o arraste pois a proporção se casa perfeitamente com a moldura
    if (viewport.zoom <= 1) return;
    // Marca o gatilho ativo
    setIsDragging(true);
    // Grava as coordenadas iniciais subtraindo o fator estático atual de scroll do viewport
    setDragStart({ x: e.clientX - viewport.x, y: e.clientY - viewport.y });
  };

  // Processado continuamente conforme o usuário desloca o cursor pelo contâiner do mapa de coordenadas
  const handleMouseMove = (e: React.MouseEvent) => {
    // Interrompe se o arraste mestre não estiver ativo
    if (!isDragging) return;
    // Calcula as novas posições resultantes comparando o deslocamento físico do mouse de arraste
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;

    // Calcula os limites de borda estendendo a renderização baseada na largura fictícia do zoom estendido
    const limitX = MAP_WIDTH * (viewport.zoom - 1);
    const limitY = MAP_HEIGHT * (viewport.zoom - 1);

    // Ajusta as posições X e Y garantindo que o mapa não saia das bordas
    setViewport(prev => ({
      ...prev,
      x: Math.min(Math.max(newX, -limitX), 0),
      y: Math.min(Math.max(newY, -limitY), 0),
    }));
  };

  // Reseta o gatilho de segurar e arrastar ao soltar o mouse correspondente
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Renderiza no SVG as Linhas Loxodrômicas de Direção (Roteamento de portulanos clássicos de Carta Marina)
  const renderLoxodromicLines = () => {
    const lines = [];
    // Define pontos centrais e astrolábios de onde irradiam as linhas de vento medievais espirituais
    const centers = [
      { cx: 250, cy: 120 },
      { cx: 750, cy: 380 },
      { cx: 500, cy: 250 }
    ];

    // Desenha as irradiâncias geométricas para cada astrolábio desenhado na água
    centers.forEach((center, idx) => {
      for (let angle = 0; angle < 360; angle += 45) {
        // Converte graus para unidades de radianos cartesianos
        const rad = (angle * Math.PI) / 180;
        // Irradia a linha de rumo esticando-a por uma projeção limite de raio
        const x2 = center.cx + Math.cos(rad) * 450;
        const y2 = center.cy + Math.sin(rad) * 450;
        lines.push(
          <line
            key={`rumo-${idx}-${angle}`}
            x1={center.cx}
            y1={center.cy}
            x2={x2}
            y2={y2}
            stroke="rgba(115, 88, 48, 0.12)"
            strokeWidth="0.8"
          />
        );
      }
    });

    // Adiciona círculos de astrolábios pontilhados nas bases focais
    centers.forEach((center, idx) => {
      lines.push(
        <circle
          key={`astrolabe-circ-${idx}`}
          cx={center.cx}
          cy={center.cy}
          r="60"
          fill="none"
          stroke="rgba(115, 88, 48, 0.15)"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
      );
    });

    // Retorna todos os componentes de vetores de caminhos geográficos desenhados
    return lines;
  };

  // Seleciona a cor do pergaminho do continente realçando territórios dependendo do filtro reativo regional selecionado
  const getContinentColor = (name: string) => {
    // Efeito pergaminho clássico cor de palha com contornos amadeirados
    const baseParchment = "fill-[#ded3b6] stroke-[#8e764a] hover:fill-[#d2c4a3] transition-all duration-300";

    // Se o filtro estiver em "todos", deixa todos os continentes na visualização de cor de linho antiga
    if (selectedRegion === 'all') return baseParchment;

    // Verde floresta para continentes destacados na região de foco geográfico ativa no momento
    const highlightGreen = "fill-[#9ebe81] stroke-[#4f6735] hover:fill-[#a4c487] transition-all duration-300";

    // Destaca Europa
    if (selectedRegion === 'europe' && (name.includes('Eurasia') || name.includes('Reino') || name.includes('Escandinávia'))) {
      return highlightGreen;
    }
    // Destaca Américas
    if (selectedRegion === 'america' && (name.includes('América') || name.includes('Gronelândia'))) {
      return highlightGreen;
    }
    // Destaca África
    if (selectedRegion === 'africa' && (name.includes('África') || name.includes('Madagascar'))) {
      return highlightGreen;
    }
    // Destaca Ásia
    if (selectedRegion === 'asia' && (name.includes('Eurasia') || name.includes('Índia') || name.includes('Japão') || name.includes('Filipinas'))) {
      return highlightGreen;
    }
    // Destaca Oceania
    if (selectedRegion === 'oceania' && (name.includes('Austrália') || name.includes('Nova'))) {
      return highlightGreen;
    }

    // Apaga ligeiramente os continentes que não são o foco da pesquisa para maior ênfase visual
    return "fill-[#bfaf95]/40 stroke-[#87785a]/25 transition-all duration-300 opacity-35";
  };

  return (
    <div className="relative w-full overflow-hidden rounded-2xl border-2 border-[#8a7243] bg-[#eae1ca] text-stone-850 shadow-2xl p-0.5">
      {/* Molduras de latão fundidas nos cantos do artefato cartográfico */}
      <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#816a41] rounded-tl-xs pointer-events-none z-10" />
      <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#816a41] rounded-tr-xs pointer-events-none z-10" />
      <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#816a41] rounded-bl-xs pointer-events-none z-10" />
      <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#816a41] rounded-br-xs pointer-events-none z-10" />

      {/* Rótulo de título clássico com a Rosa dos Ventos flutuante de navegação */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 pointer-events-none select-none">
        <div className="flex items-center gap-2 rounded-lg bg-[#fbf9f4]/95 border-2 border-[#a78b54] px-4 py-2 shadow-xl">
          <Compass className="h-5 w-5 text-[#937443] animate-spin-slow" />
          <span className="text-xs font-display font-black tracking-wider text-[#735830] uppercase">Mappa Mundi</span>
        </div>
        {viewport.zoom > 1 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-[#a78b54]/10 border border-[#a78b54]/30 px-3 py-1 bg-white/70 backdrop-blur-xs">
            {/* Âncora naval indicadora de lente de zoom fixada */}
            <Anchor className="h-4 w-4 text-[#937443]" />
            <span className="text-[10px] font-mono text-[#6b512a] font-black tracking-wider uppercase">
              Lupa: {viewport.zoom.toFixed(1)}x
            </span>
          </div>
        )}
      </div>

      {/* Botões suspensos de Controle de ampliação e recuo do fole telescópico */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <div className="flex flex-col gap-1 rounded-[#b59e75] border-2 border-[#a78b54] bg-[#fbf9f4]/95 p-1 shadow-md">
          <button
            onClick={handleZoomIn}
            className="flex h-8 w-8 items-center justify-center rounded bg-[#ece2cb]/45 hover:bg-[#d8cba9] text-[#6b512a] hover:text-[#937443] active:scale-95 transition-all cursor-pointer border border-[#c5ad7d]/40"
            title="Aproximar Luneta"
          >
            <Plus className="h-4.5 w-4.5 stroke-[2.5]" />
          </button>
          <button
            onClick={handleZoomOut}
            disabled={viewport.zoom <= 1}
            className="flex h-8 w-8 items-center justify-center rounded bg-[#ece2cb]/45 text-[#6b512a] hover:text-[#937443] hover:bg-[#d8cba9] disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer border border-[#c5ad7d]/40"
            title="Afastar Luneta"
          >
            <Minus className="h-4.5 w-4.5 stroke-[2.5]" />
          </button>
          <button
            onClick={handleReset}
            className="flex h-8 w-8 items-center justify-center rounded bg-[#ece2cb]/45 hover:bg-[#d8cba9] text-[#6b512a] hover:text-[#937443] active:scale-95 transition-all cursor-pointer border border-[#c5ad7d]/40"
            title="Ver Todas as Orbes"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Janela de renderização reativa do mapa SVG plano */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`relative h-[330px] md:h-[460px] w-full select-none overflow-hidden bg-[#ded4b7] ${
          viewport.zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="h-full w-full bg-[#ebdcb5] transition-transform duration-100 ease-out"
          style={{
            // Aplica os deslocamentos X, Y e escala recebidos do viewport
            transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
            transformOrigin: '0 0',
          }}
        >
          {/* Renderização das loxodromias cartográficas medievais decorativas na água */}
          {renderLoxodromicLines()}

          {/* Equador imaginário e o Meridiano central pontilhados das cartas marinas */}
          <line
            x1="0"
            y1={MAP_HEIGHT / 2}
            x2={MAP_WIDTH}
            y2={MAP_HEIGHT / 2}
            stroke="#a1885b"
            strokeWidth="0.8"
            strokeDasharray="6 4"
            opacity="0.4"
          />
          <line
            x1={MAP_WIDTH / 2}
            y1="0"
            x2={MAP_WIDTH / 2}
            y2={MAP_HEIGHT}
            stroke="#a1885b"
            strokeWidth="0.8"
            strokeDasharray="6 4"
            opacity="0.4"
          />

          {/* Desenho do vetor dos polígonos dos continentes */}
          <g>
            {CONTINENTS.map((continent, idx) => (
              <polygon
                key={`${continent.name}-${idx}`}
                points={continent.points.map(p => p.join(',')).join(' ')}
                className={`transition-all duration-300 ${getContinentColor(continent.name)}`}
                stroke="#8c7750"
                strokeWidth="1.2"
                filter="drop-shadow(1px 2px 2px rgba(139, 94, 26, 0.1))"
              />
            ))}
          </g>

          {/* Desenho dos alfinetes sagrados para cada fato histórico cadastrado */}
          <g>
            {events.map((event) => {
              // Aplica a conversão cartesiana estática de lat/lng para coordenadas na tela
              const { x, y } = latLngToXY(event.lat, event.lng);
              const isSelected = selectedEvent?.id === event.id;
              const isHovered = hoveredEvent?.id === event.id;

              // Retorna a cor característica dependendo da classificação doutrinária do evento
              const getCategoryColor = (cat: string) => {
                switch (cat) {
                  case 'politics': return '#cc2222';   // Escarlate da coroa / Alianças
                  case 'science': return '#1a5c38';    // Verde monástico / Alquimia
                  case 'art': return '#800080';        // Roxo eclesiástico / Belas-Artes
                  case 'war': return '#1d1d1d';        // Metal escuro das armaduras de guerra
                  case 'exploration': return '#af7d2d';// Ouro Imperial / Descoberta oceânica
                  default: return '#5c381a';
                }
              };

              const pinColor = getCategoryColor(event.category);

              return (
                <g 
                  key={`pin-group-${event.id}`}
                  className="cursor-pointer group"
                  onClick={(e) => {
                    // Impede bolhas de disparos aninhados nos painéis de fundo
                    e.stopPropagation();
                    // Sinaliza seleção mestre
                    onSelectEvent(event);
                  }}
                  onMouseEnter={() => setHoveredEvent(event)}
                  onMouseLeave={() => setHoveredEvent(null)}
                >
                  {/* Sêlo reativo piscante para capturar olhares no mapa */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 18 : 10}
                    fill="none"
                    stroke={pinColor}
                    strokeWidth="1.2"
                    opacity={isSelected ? "0.9" : "0.3"}
                    className="animate-ping"
                    style={{ animationDuration: isSelected ? '1.5s' : '3.5s' }}
                  />

                  {/* Círculo invisível grande para facilitar cliques com os dedos em aparelhos menores */}
                  <circle
                    cx={x}
                    cy={y}
                    r="22"
                    fill="transparent"
                  />

                  {/* Símbolo de Lacre Real dourado estrelado se o ponto estiver ativamente focado */}
                  {isSelected && (
                    <polygon
                      points={`${x},${y-12} ${x+2.5},${y-2.5} ${x+12},${y} ${x+2.5},${y+2.5} ${x},${y+12} ${x-2.5},${y+2.5} ${x-12},${y} ${x-2.5},${y-2.5}`}
                      fill="#ffd700"
                      stroke="#800000"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Miolo central de cera do sêlo colorido */}
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected ? 5.5 : (isHovered ? 5 : 3.5)}
                    fill={isHovered ? '#fffdf7' : pinColor}
                    stroke={isSelected ? '#630000' : '#ebdcaa'}
                    strokeWidth={isSelected ? 2 : 1}
                    className="transition-all duration-300"
                  />

                  {/* Contorno Imperial protetor em relevo de cera */}
                  {(isSelected || isHovered) && (
                    <circle
                      cx={x}
                      cy={y}
                      r={isSelected ? 9 : 7}
                      fill="none"
                      stroke="#bf8b2a"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Caixa de diálogo (Tooltip) flutuante com as iniciais do evento em PT-BR */}
        <AnimatePresence>
          {hoveredEvent && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              style={{
                // Projeta os deslocamentos virtuais multiplicados pelo zoom real de visualização da viewport
                left: `${latLngToXY(hoveredEvent.lat, hoveredEvent.lng).x * viewport.zoom + viewport.x}px`,
                top: `${latLngToXY(hoveredEvent.lat, hoveredEvent.lng).y * viewport.zoom + viewport.y - 12}px`,
              }}
              className="absolute z-20 -translate-x-1/2 -translate-y-full rounded-lg border-2 border-[#816a41] bg-[#fbf9f4] p-3 shadow-xl pointer-events-none cursor-default select-none text-[#2b2210] max-w-xs"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#ebdcaa] pb-1.5 mb-1.5">
                <span className="text-[10px] font-mono tracking-wider font-extrabold text-[#cc2222] uppercase">
                  {hoveredEvent.year < 0 ? `${Math.abs(hoveredEvent.year)} a.C.` : `${hoveredEvent.year} d.C.`}
                </span>
                <span className="text-[9px] font-gothic px-2 py-0.5 rounded bg-[#ebdcb5] text-[#4f381c] font-bold uppercase tracking-wider">
                  {hoveredEvent.category}
                </span>
              </div>
              <p className="text-xs font-display font-bold text-stone-900 tracking-tight leading-snug">{hoveredEvent.title}</p>
              <p className="text-[10px] text-[#7a5e3a] mt-1.5 flex items-center gap-1 font-mono">
                {/* Indicador heráldico de localização */}
                <MapPin className="h-3 w-3 text-[#937443] inline shrink-0" />
                {hoveredEvent.location}
              </p>
              <p className="text-[9px] text-[#816a41] font-mono font-medium mt-1">
                {formatMedievalCoordinates(hoveredEvent.lat, hoveredEvent.lng)}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Menu explicativo heráldico das cores atreladas aos pins das eras */}
      <div className="border-t border-[#816a41] bg-[#ebdcaa]/30 p-3.5 px-5 flex flex-wrap justify-between items-center gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 select-none">
          <span className="text-[10px] font-display font-extrabold tracking-wider text-[#735830] uppercase">Estandartes:</span>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#cc2222] border border-stone-800" />
            <span className="text-[11px] text-stone-800 font-bold font-gothic">Res Publica (Política)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1a5c38] border border-stone-800" />
            <span className="text-[11px] text-stone-800 font-bold font-gothic">Alquimia / Ciência</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#800080] border border-stone-800" />
            <span className="text-[11px] text-stone-800 font-bold font-gothic">Sacro / Artes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1c1c1c] border border-stone-800" />
            <span className="text-[11px] text-stone-800 font-bold font-gothic">Lança de Guerra</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#af7d2d] border border-stone-800" />
            <span className="text-[11px] text-stone-800 font-bold font-gothic">Novos Rumos / Ouro</span>
          </div>
        </div>
        <div className="text-[10px] text-[#735830] font-display font-bold flex items-center gap-1.5 select-none">
          {/* Efeito centelha decorativa */}
          <Sparkles className="h-3 w-3 text-[#af7d2d]" />
          Astrolábio Portulano Ativo
        </div>
      </div>
    </div>
  );
}
