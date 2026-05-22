// Categoria dos Acontecimentos Históricos: política, ciência, arte, guerra, descobrimento ou outros.
export type EventCategory = 'politics' | 'science' | 'art' | 'war' | 'exploration' | 'other';

// Estrutura de dados que descreve cada Evento Histórico mapeado no tempo e no globo.
export interface HistoricalEvent {
  // Identificador exclusivo individual do evento (ex: para controlar seleção e chaves do React)
  id: string;
  // Ano de ocorrência do fato. Valores negativos correspondem a eventos do período antes de Cristo (a.C.)
  year: number;
  // Nome ou cabeçalho do acontecimento histórico (ex: "Tomada da Bastilha")
  title: string;
  // Breve introdução narrativa sobre o impacto do evento
  description: string;
  // Nome legível da localidade geográfica onde se deu o evento (ex: "Roma, Itália")
  location: string;
  // Região continental ou geopolítica (ex: Europa Feudal, Ásia Imperial, Oriente Médio)
  region: 'europe' | 'asia' | 'america' | 'africa' | 'oceania' | 'middle_east';
  // Categoria de classificação temática ligada à lista EventCategory
  category: EventCategory;
  // Posição de latitude geográfica necessária para posicionar os alfinetes nos mapas (-90 a 90)
  lat: number;
  // Posição de longitude geográfica para orientar a rota nos mapas (-180 a 180)
  lng: number;
  // Lista opcional com nomes dos personagens históricos que lideraram ou participaram do evento
  keyFigures?: string[];
  // Dossiê narrativo detalhado focado em análises das causas e rebatimentos do ocorrido
  details?: string;
}

// Estrutura de visualização (janela do mapa) para gerenciar o zoom de navegação e as posições X e Y.
export interface MapViewport {
  // Deslocamento horizontal em pixels para arrasto do mapa mundial
  x: number;
  // Deslocamento vertical em pixels para arrasto do mapa de coordenadas
  y: number;
  // Nível multiplicador de aproximação controlado pelas oculares de ampliação
  zoom: number;
}
