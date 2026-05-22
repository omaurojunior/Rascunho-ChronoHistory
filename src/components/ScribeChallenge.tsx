// Importação dos módulos principais do React para prover controle de estados de componentes
import React, { useState } from 'react';
// Recursos de animação importados para transições de menus e elementos em cascata
import { motion, AnimatePresence } from 'motion/react';
// Coleção de ícones vetoriais elegantes em formato SVG fornecidos pela Lucide
import { 
  Award, 
  HelpCircle, 
  Sparkles, 
  RefreshCw, 
  Scroll, 
  Coins, 
  ShieldCheck, 
  Trophy,
  Flame,
  Swords,
  BookOpen
} from 'lucide-react';

// Interface que detalha os tipos exigidos para construção de cada pergunta do quiz didático
interface Question {
  // Identificador da pergunta
  id: number;
  // Pergunta formulada em português
  question: string;
  // Lista com as quatro opções de respostas possíveis
  options: string[];
  // Índice (de 0 a 3) correspondente à escolha correta na lista
  correctIdx: number;
  // Explicação profunda sobre a resposta correta trazendo curiosidades de história
  explanation: string;
  // Ano focado na pergunta para contextualização temporal
  year: number;
}

// Banco interno contendo as perguntas históricas oficiais do Desafio do Escriba
const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    question: "Quem derrotou o rei persa Dario III na famosa Batalha de Gaugamela em -331 a.C.?",
    options: [
      "Alexandre, o Grande",
      "Júlio César",
      "Gêngis Khan",
      "Leônidas de Esparta"
    ],
    correctIdx: 0,
    explanation: "Alexandre, o Grande, usou de táticas militares geniais para contornar a superioridade numérica persa, selando o colapso do Império Aquemênida.",
    year: -331
  },
  {
    id: 2,
    question: "A queda de Constantinopla sob o cerco liderado pelo Sultão Mehmed II ocorreu em qual ano, definindo tradicionalmente o fim da Idade Média?",
    options: [
      "1066 d.C.",
      "1347 d.C.",
      "1453 d.C.",
      "1492 d.C."
    ],
    correctIdx: 2,
    explanation: "A tomada de Constantinopla em 1453 bloqueou as rotas terrestres de comércio com as Índias, forçando as potências a tentarem rotas marítimas na Era dos Descobrimentos.",
    year: 1453
  },
  {
    id: 3,
    question: "Que figura histórica fixou as 95 Teses contra as indulgências na porta da Igreja de Wittenberg em 1517?",
    options: [
      "Erasmo de Roterdã",
      "Martinho Lutero",
      "João Calvino",
      "Papa Leão X"
    ],
    correctIdx: 1,
    explanation: "O monge Martinho Lutero iniciou a Reforma Protestante, cindindo a cristandade ocidental e readequando o cenário político europeu do século XVI.",
    year: 1517
  },
  {
    id: 4,
    question: "Quem conquistou a coroa da Inglaterra na icônica Batalha de Hastings no ano medieval de 1066 d.C.?",
    options: [
      "Ricardo Coração de Leão",
      "Guilherme, o Conquistador",
      "Harold Godwinson",
      "Carlos Magno"
    ],
    correctIdx: 1,
    explanation: "Guilherme, o Conquistador (Duque da Normandia), derrotou o exército saxão de Harold Godwinson, amalgamando dialetos franceses com saxônicos na formação da língua inglesa.",
    year: 1066
  },
  {
    id: 5,
    question: "Em qual cidade colonial foi assinada e proclamada a Declaração de Independência das Treze Colônias frente aos britânicos no ano de 1776?",
    options: [
      "Boston",
      "Filadélfia",
      "Nova Iorque",
      "Washington D.C."
    ],
    correctIdx: 1,
    explanation: "A Declaração foi formulada por Thomas Jefferson e assinada na Filadélfia, tornando-se o primeiro marco de regime republicano e iluminista prático nas Américas.",
    year: 1776
  },
  {
    id: 6,
    question: "Estima-se que a Peste Negra tenha dizimado entre 30% a 60% da população da Europa no século XIV. Em que ano a praga aportou formalmente no sul da Itália?",
    options: [
      "1347 d.C.",
      "1206 d.C.",
      "1517 d.C.",
      "1066 d.C."
    ],
    correctIdx: 0,
    explanation: "A bordo de galés genovesas do Mar Negro infectadas com pulgas de ratos, o patógeno chegou à Sicília em 1347, alterando drasticamente salários e minando a vassalagem feudal.",
    year: 1347
  },
  {
    id: 7,
    question: "Qual famosa artista esculpiu e pintou de forma transcendental o teto da Capela Sistina no Vaticano no ano de 1508?",
    options: [
      "Leonardo da Vinci",
      "Michelangelo Buonarroti",
      "Donatello",
      "Rafael Sanzio"
    ],
    correctIdx: 1,
    explanation: "Michelangelo pintou as capelas e abóbadas a pedido do Papa Júlio II, preparando algumas das maiores obras-primas da renascença clássica.",
    year: 1508
  },
  {
    id: 8,
    question: "Em que ano a União Soviética causou assombro geopolítico ao lançar o Sputnik 1, o primeiro objeto artificial feito pelo homem no espaço?",
    options: [
      "1957 d.C.",
      "1961 d.C.",
      "1969 d.C.",
      "1991 d.C."
    ],
    correctIdx: 0,
    explanation: "O lançamento do Sputnik em 1957 marcou o alvorecer da tecnologia espacial satélite e iniciou a Corrida Espacial militar entre EUA e URSS.",
    year: 1957
  }
];

// Componente principal contendo as regras e visuais do Desafio do Escriba
export default function ScribeChallenge() {
  // Estado que gerencia a pergunta atual que está no foco do usuário
  const [currentIdx, setCurrentIdx] = useState(0);
  // Estado que armazena qual opção (A, B, C, D) foi clicada pelo candidato antes de testar
  const [selectedAns, setSelectedAns] = useState<number | null>(null);
  // Controla se a questão atual já foi respondida e julgada, bloqueando novas seleções
  const [isAnswered, setIsAnswered] = useState(false);
  
  // Estado das moedas de ouro ganhas, carregado a partir do armazenamento local para persistência de dados
  const [scoreCoins, setScoreCoins] = useState(() => {
    return Number(localStorage.getItem('medieval_coins') || '0');
  });
  // Pontos de prestígio ganhas para promoção de títulos do Reino, persistido no navegador
  const [scoreSagePoints, setScoreSagePoints] = useState(() => {
    return Number(localStorage.getItem('medieval_sage_points') || '10');
  });
  // Racha de acertos contínuos (streak). Quanto maior, maior é o multiplicador de ouro recebido
  const [streak, setStreak] = useState(0);

  // Seleciona o objeto de pergunta atualmente ativo
  const activeQuestion = QUIZ_QUESTIONS[currentIdx];

  // Disparado ao clicar em alguma das opções A, B, C ou D
  const handleSelectOption = (idx: number) => {
    // Impede alteração caso o julgamento de resposta já tenha acontecido
    if (isAnswered) return;
    // Salva o índice no estado de seleção temporária do usuário
    setSelectedAns(idx);
  };

  // Efetua a checagem da opção escolhida e atribui premiação imperial correspondente
  const handleVerify = () => {
    // Retorna se o usuário não efetuou escolha ou a questão já foi resolvida
    if (selectedAns === null || isAnswered) return;
    // Fixa o estado travando novas edições
    setIsAnswered(true);

    // Valida se a alternativa clicada condiz com a propriedade de resposta configurada
    const isCorrect = selectedAns === activeQuestion.correctIdx;
    let earnedCoins = 0;
    let earnedPoints = 0;

    if (isCorrect) {
      // Atribui pontuação bônus calculada baseada em combo de vitórias multiplicadas
      earnedCoins = 15 + streak * 5;
      earnedPoints = 20 + streak * 5;
      // Eleva o streak consecutivo do guerreiro de conhecimento
      setStreak(prev => prev + 1);
    } else {
      // Caso erre, volta o contador consecutiva ao zero inicial
      setStreak(0);
    }

    // Calcula os novos saldos acumulativos
    const newCoins = scoreCoins + earnedCoins;
    const newPoints = scoreSagePoints + earnedPoints;

    // Atualiza os estados reativos
    setScoreCoins(newCoins);
    setScoreSagePoints(newPoints);

    // Salva as moedas no armazenamento permanente do navegador do Escriba
    localStorage.setItem('medieval_coins', String(newCoins));
    localStorage.setItem('medieval_sage_points', String(newPoints));
  };

  // Passa para a próxima pergunta da lista de questionários didáticos
  const handleNext = () => {
    // Limpa a resposta selecionada do estado
    setSelectedAns(null);
    // Destrava a questão para que possa responder a nova que entrará
    setIsAnswered(false);
    // Aplica matemática modular simples para rotacionar as perguntas de forma infinita
    setCurrentIdx((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  };

  // Permite apagar a pontuação acumulada para recomeçar o jogo do zero
  const handleResetProgress = () => {
    // Alerta místico de confirmação em português brasileiro
    if (window.confirm("Desejas zerar tuas moedas de ouro e títulos reais?")) {
      setScoreCoins(0);
      setScoreSagePoints(10);
      setStreak(0);
      localStorage.setItem('medieval_coins', '0');
      localStorage.setItem('medieval_sage_points', '10');
    }
  };

  // Classifica dinamicamente em português o título de honraria monástica baseado nos pontos de sabedoria
  const getScribeRank = (points: number) => {
    if (points < 40) return { title: 'Aprendiz do Monastério', color: 'text-stone-500', bg: 'bg-stone-500/10 border-stone-450' };
    if (points < 100) return { title: 'Copista de Manuscritos', color: 'text-emerald-700', bg: 'bg-emerald-600/10 border-emerald-500/30' };
    if (points < 200) return { title: 'Mestre Súdito das Artes', color: 'text-blue-700', bg: 'bg-blue-600/10 border-blue-500/30' };
    if (points < 350) return { title: 'Guerreiro de Teologia', color: 'text-indigo-700', bg: 'bg-indigo-600/10 border-indigo-500/30' };
    if (points < 500) return { title: 'Grande Escriba Imperial', color: 'text-amber-700', bg: 'bg-amber-600/10 border-amber-500/30' };
    return { title: 'Conselheiro Secreto do Rei', color: 'text-[#9c3030]', bg: 'bg-red-650/15 border-red-500/40' };
  };

  // Captura o título baseado na estimativa reluzida
  const rank = getScribeRank(scoreSagePoints);

  // Configuração das animações staggered (efeito dominó em cascata) das opções de escolha no container
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  // Efeito mola amortecida individual para cada opção de alternativa renderizada
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="rounded-2xl border-2 border-[#a78b54]/50 bg-[#120e0a]/90 gothic-glass p-5 md:p-6 shadow-2xl relative overflow-hidden select-none"
    >
      {/* Detalhe de iluminação difusa decorativa estilo medieval */}
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#a78b54]/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Selo oficial de honra ao reinar coroado */}
      <motion.div 
        whileHover={{ scale: 1.05 }}
        className="absolute top-0 right-6 -translate-y-1/3 bg-gradient-to-r from-[#cc2222] to-[#990000] border-2 border-[#d4af37] px-3 py-1.5 text-[9px] font-display font-black text-white rounded shadow-lg tracking-widest flex items-center gap-1.5"
      >
        {/* Espadas cruzadas piscantes em combate */}
        <Swords className="h-3.5 w-3.5 animate-pulse" />
        DESAFIO REAL
      </motion.div>

      {/* Caixa de cabeçalho do quiz */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#a78b54]/20 pb-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-[#a78b54]/15 p-2.5 border border-[#a78b54]/40 text-[#ca9f56] shadow-[0_0_15px_rgba(167,139,84,0.1)]">
            {/* Pergaminho medieval saltitante da sabedoria */}
            <Scroll className="h-5.5 w-5.5 animate-bounce" style={{ animationDuration: '3s' }} />
          </div>
          <div>
            <h3 className="text-sm font-display font-black text-[#ca9f56] tracking-wider uppercase flex items-center gap-1.5">
              O Desafio do Escriba <Sparkles className="h-4 w-4 text-[#d4af37]" />
            </h3>
            <p className="text-[11px] text-stone-400 italic">
              Demonstrai vosso conhecimento histórico para receber a herança do rei.
            </p>
          </div>
        </div>

        {/* Quadro medieval com relatórios de Moedas, Título Nobre e reinicialização */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Caixa de Ouro */}
          <motion.div 
            animate={streak > 0 ? { scale: [1, 1.05, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="rounded-lg bg-amber-500/10 border-2 border-amber-500/30 p-1.5 px-3 flex items-center gap-2 text-stone-150 backdrop-blur-xs"
          >
            {/* Moedinhas douradas decorativas */}
            <Coins className="h-5 w-5 text-amber-500 fill-amber-500/20 shadow-md" />
            <div>
              <p className="text-[8px] font-mono font-bold leading-none text-amber-400">TESOURO DO REINO</p>
              <p className="text-xs font-display font-black text-amber-500 tracking-wider font-extrabold">{scoreCoins} <span className="text-[10px] text-amber-600">Ouro</span></p>
            </div>
          </motion.div>

          {/* Insígnia do Título Nobre */}
          <div className={`rounded-lg border p-1.5 px-3 flex flex-col justify-center backdrop-blur-xs ${rank.bg} border-amber-500/35`}>
            <span className="text-[8px] font-mono font-black text-[#ca9f56] leading-none uppercase tracking-wide">INSÍGNIA DE SÁBIO</span>
            <span className={`text-[11px] font-display font-black tracking-wide ${rank.color}`}>{rank.title}</span>
          </div>

          {/* Botão para purgar progresso */}
          <motion.button 
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleResetProgress}
            className="p-2 rounded-lg bg-stone-900 border border-stone-800 hover:border-red-500/40 text-stone-400 hover:text-red-400 transition-colors cursor-pointer"
            title="Safar Progresso"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </div>

      {/* Caixa contendo o quiz do desafio atual */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] font-mono font-black uppercase text-[#ca9f56] bg-stone-900/90 px-3 py-1.5 rounded-lg border border-[#a78b54]/30 shadow-md">
            <HelpCircle className="h-3.5 w-3.5 text-[#d4af37]" />
            Questão de Era: {activeQuestion.year < 0 ? `${Math.abs(activeQuestion.year)} a.C. (Antes de Cristo)` : `${activeQuestion.year} d.C. (Anno Domini)`}
          </div>
          <p className="text-xs md:text-sm text-stone-100 font-display font-bold leading-relaxed tracking-wide">
            {activeQuestion.question}
          </p>
        </div>

        {/* Grupo de alternativas em cascata reativa */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          key={currentIdx}
          className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1.5"
        >
          {activeQuestion.options.map((option, idx) => {
            const isSelected = selectedAns === idx;
            const isCorrect = idx === activeQuestion.correctIdx;
            
            // Definição reativa das cores dos botões baseada em acerto, erro ou sem seleção
            let btnStyle = "border-[#a78b54]/20 bg-[#1a1410] hover:bg-[#2c2016] text-stone-200 hover:border-[#ca9f56]/50 shadow-[0_4px_12px_rgba(0,0,0,0.15)]";
            if (isAnswered) {
              if (isCorrect) {
                btnStyle = "border-emerald-500 bg-emerald-950/40 text-emerald-300 font-bold shadow-[0_0_15px_rgba(16,185,129,0.2)]";
              } else if (isSelected) {
                btnStyle = "border-red-500 bg-red-950/40 text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.2)]";
              } else {
                btnStyle = "border-stone-900 bg-stone-950 text-stone-600 opacity-40";
              }
            } else if (isSelected) {
              btnStyle = "border-[#d4af37] bg-stone-900 text-[#ca9f56] font-bold shadow-[0_0_15px_rgba(212,175,55,0.15)]";
            }

            return (
              <motion.button
                key={`opt-${idx}`}
                variants={itemVariants}
                whileHover={!isAnswered ? { scale: 1.015, y: -2 } : {}}
                whileTap={!isAnswered ? { scale: 0.99 } : {}}
                onClick={() => handleSelectOption(idx)}
                disabled={isAnswered}
                className={`rounded-xl border-2 p-3 text-left text-xs transition-all flex items-center justify-between gap-3 ${
                  !isAnswered ? 'cursor-pointer' : 'cursor-default'
                } ${btnStyle}`}
              >
                <div className="flex items-center gap-3">
                  {/* Letras de indicação A, B, C, D estruturadas */}
                  <span className={`w-5.5 h-5.5 flex items-center justify-center rounded-full text-[10px] font-mono font-black border uppercase transition-colors ${
                    isSelected ? 'bg-[#ca9f56] text-stone-950 border-[#ca9f56]' : 'bg-stone-900 text-stone-400 border-stone-800'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="font-display font-medium tracking-wide">{option}</span>
                </div>

                {isAnswered && isCorrect && (
                  // Escudo sagrado atestando veracidade
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 animate-pulse" />
                )}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Rodapé e botões de avanço do pergaminho místico */}
        <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#a78b54]/20">
          <div>
            {streak > 0 && (
              <motion.div 
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="flex items-center gap-2 text-orange-400 text-[10px] font-mono uppercase font-black"
              >
                {/* Ícone de fogo correspondente ao multiplicador em chamas */}
                <Flame className="h-4.5 w-4.5 shrink-0 fill-orange-500/20" />
                Racha de Vitórias: bônus de {streak}x ativo!
              </motion.div>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            {!isAnswered ? (
              <motion.button
                whileHover={selectedAns !== null ? { scale: 1.03, boxShadow: "0 0 15px rgba(167,139,84,0.3)" } : {}}
                whileTap={selectedAns !== null ? { scale: 0.97 } : {}}
                onClick={handleVerify}
                disabled={selectedAns === null}
                className="rounded-xl bg-[#ca9f56] hover:bg-[#d5ad66] text-stone-950 p-2.5 px-6 text-xs font-display font-black tracking-widest uppercase transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-[#ca9f56]/15"
              >
                PROVAR SABER
              </motion.button>
            ) : (
              <motion.button
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleNext}
                className="rounded-xl bg-gradient-to-r from-[#2c2016] to-[#120e0a] hover:from-[#36271c] hover:to-[#1a1410] border border-[#a78b54]/40 text-[#ca9f56] p-2.5 px-6 text-xs font-display font-black tracking-widest uppercase transition-all cursor-pointer shadow-lg flex items-center gap-2"
              >
                PRÓXIMO DESAFIO <ArrowRight className="h-3.5 w-3.5 text-[#ca9f56]" />
              </motion.button>
            )}
          </div>
        </div>

        {/* Retorno explicativo do monastério destravado após o chute responder */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: 10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 10 }}
              className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs font-sans text-stone-300 mt-3 overflow-hidden"
            >
              <div className="flex items-start gap-3">
                <div className="rounded bg-amber-500/10 p-2 text-[#ca9f56] border border-[#ca9f56]/20 shrink-0">
                  {/* Livro monástico ilustrando a razão histórica */}
                  <BookOpen className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="font-display font-black text-[#ca9f56] uppercase tracking-wide text-[10px] mb-1">
                    Ensinamento de História
                  </h4>
                  <p className="text-stone-350 leading-relaxed italic pr-1">
                    "{activeQuestion.explanation}"
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

    </motion.div>
  );
}

// Elementos auxiliares locais
interface ArrowRightProps {
  className?: string;
}

// Desenho vetorial da seta de avanço
function ArrowRight({ className }: ArrowRightProps) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} style={{ width: '1em', height: '1em' }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
    </svg>
  );
}
