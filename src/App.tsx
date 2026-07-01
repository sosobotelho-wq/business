import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import RoadmapView from './components/RoadmapView';
import TasksView from './components/TasksView';
import DecisionsView from './components/DecisionsView';
import IdeasView from './components/IdeasView';
import RisksView from './components/RisksView';
import ResearchView from './components/ResearchView';
import ProductView from './components/ProductView';
import MeetingsView from './components/MeetingsView';
import COOChatView from './components/COOChatView';
import { 
  CompanyState, 
  RoadmapPhase, 
  Task, 
  Decision, 
  Idea, 
  Risk, 
  ResearchItem, 
  ProductPiece, 
  Meeting 
} from './types';

// Pre-seeded roadmap phases matching high-quality startup guidelines
const defaultRoadmap: RoadmapPhase[] = [
  {
    number: 1,
    name: 'Pesquisa de Viabilidade',
    objective: 'Mapear insumos básicos, fornecedores de banho, mercado concorrente e validar o custo de fabricação estimado por peça.',
    owner: 'COO & Sócio Comercial',
    dependencies: [],
    status: 'Concluída',
    checklist: [
      { id: 'r1_1', text: 'Mapear resina epóxi de alta transparência com aditivos HALS', done: true },
      { id: 'r1_2', text: 'Identificar fornecedores nacionais de resina UV rápida', done: true },
      { id: 'r1_3', text: 'Analizar as top 5 marcas de joia botânica concorrentes', done: true },
      { id: 'r1_4', text: 'Mapear galvânicas para banhos de ouro 18k de alta camada (Limeira/SP)', done: true },
      { id: 'r1_5', text: 'Pesquisar impressoras 3D SLA/LCD (ex: Anycubic Photon)', done: true },
      { id: 'r1_6', text: 'Planilhar simulação de custo de produção versus preço de venda sugerido', done: true }
    ]
  },
  {
    number: 2,
    name: 'Prototipagem Técnica',
    objective: 'Realizar primeiras impressões 3D, validar tempos de cura UV, polimento básico e cura a frio das resinas selecionadas.',
    owner: 'Sócio Técnico',
    dependencies: ['Pesquisa de Viabilidade'],
    status: 'Em Progresso',
    checklist: [
      { id: 'r2_1', text: 'Adquirir primeiros lotes de teste de resina UV e epóxi', done: true },
      { id: 'r2_2', text: 'Encomendar moldes genéricos para testes iniciais de cura', done: true },
      { id: 'r2_3', text: 'Contratar modelador 3D para criar matriz do anel de estreia', done: false },
      { id: 'r2_4', text: 'Configurar fatiador e calentar tempos de exposição da impressora LCD', done: false },
      { id: 'r2_5', text: 'Montar câmara de pós-cura UV controlada por temperatura', done: false },
      { id: 'r2_6', text: 'Produzir o primeiro lote de 10 protótipos brutos para avaliação', done: false }
    ]
  },
  {
    number: 3,
    name: 'Testes de Qualidade',
    objective: 'Submeter os protótipos a testes rígidos de envelhecimento solar, resistência mecânica, alergia e durabilidade do metal.',
    owner: 'Sócio Técnico & COO',
    dependencies: ['Prototipagem Técnica'],
    status: 'Não Iniciada',
    checklist: [
      { id: 'r3_1', text: 'Expor peças à luz solar direta por 30 dias para checar amarelamento', done: false },
      { id: 'r3_2', text: 'Testar aderência de componentes de metal utilizando resina UV ou cola epóxi', done: false },
      { id: 'r3_3', text: 'Realizar teste de queda e impacto (resistência da resina curada)', done: false },
      { id: 'r3_4', text: 'Enviar protótipos para banho de teste e monitorar oxidação por 15 dias', done: false },
      { id: 'r3_5', text: 'Recrutar 10 usuárias voluntárias para reportar usabilidade e peso', done: false }
    ]
  },
  {
    number: 4,
    name: 'Coleção Inicial',
    objective: 'Definir os 5 modelos validados que comporão o catálogo de estreia, fechando escopo técnico e moldes definitivos.',
    owner: 'Designer & Comercial',
    dependencies: ['Testes de Qualidade'],
    status: 'Não Iniciada',
    checklist: [
      { id: 'r4_1', text: 'Selecionar os 5 designs de maior sucesso nos testes', done: false },
      { id: 'r4_2', text: 'Produzir moldes de silicone definitivos de alta fidelidade a partir de impressões 3D lixadas', done: false },
      { id: 'r4_3', text: 'Planilhar custo real unitário final das peças homologadas', done: false },
      { id: 'r4_4', text: 'Definir nomes comerciais das joias da coleção botânica de estreia', done: false }
    ]
  },
  {
    number: 5,
    name: 'Desenvolvimento de Branding',
    objective: 'Consolidar nome, logotipo, manifesto, posicionamento de luxo e caixas/embalagens personalizadas com o berço correto.',
    owner: 'Sócio Comercial',
    dependencies: ['Coleção Inicial'],
    status: 'Não Iniciada',
    checklist: [
      { id: 'r5_1', text: 'Registrar nome oficial da marca de joias', done: false },
      { id: 'r5_2', text: 'Desenvolver manual de identidade visual e paleta de cores', done: false },
      { id: 'r5_3', text: 'Criar textos de manifesto da marca e cartão de garantia', done: false },
      { id: 'r5_4', text: 'Encomendar caixas premium customizadas com berço em espuma EVA aveludada', done: false }
    ]
  },
  {
    number: 6,
    name: 'Produção em Lote Inicial',
    objective: 'Executar a fabricação e montagem do primeiro lote comercial de 100 peças com controle de qualidade absoluto de bolhas.',
    owner: 'Operações & Sócio Técnico',
    dependencies: ['Desenvolvimento de Branding'],
    status: 'Não Iniciada',
    checklist: [
      { id: 'r6_1', text: 'Adquirir insumos em escala comercial (lote de resinas, metais e flores secas homologadas)', done: false },
      { id: 'r6_2', text: 'Estabelecer fluxo de produção diária de lixamento fino e polimento mecânico', done: false },
      { id: 'r6_3', text: 'Executar banho galvânico final de grande camada em Limeira', done: false },
      { id: 'r6_4', text: 'Inspeção de qualidade: Descartar peças com bolhas, poeira interna ou desalinhamentos', done: false },
      { id: 'r6_5', text: 'Embalar e lacrar o estoque de estreia', done: false }
    ]
  },
  {
    number: 7,
    name: 'Campanha de Lançamento',
    objective: 'Produzir material audiovisual macro das joias, programar e-commerce e estruturar frete para iniciar vendas.',
    owner: 'Sócio Comercial',
    dependencies: ['Produção em Lote Inicial'],
    status: 'Não Iniciada',
    checklist: [
      { id: 'r7_1', text: 'Contratar fotógrafo especializado em joias para ensaio macro das peças', done: false },
      { id: 'r7_2', text: 'Configurar plataforma de e-commerce (Shopify ou Nuvemshop)', done: false },
      { id: 'r7_3', text: 'Integrar meios de pagamento e calculadora de frete (Melhor Envio)', done: false },
      { id: 'r7_4', text: 'Criar contas e aquecer perfis do Instagram e TikTok com vídeos do processo de cura', done: false },
      { id: 'r7_5', text: 'Disparar pré-venda para lista exclusiva de interessados', done: false }
    ]
  },
  {
    number: 8,
    name: 'Operações & Escalonamento',
    objective: 'Gerenciar os primeiros despachos, acompanhar reclamações pós-venda e preparar versão 2.0 com feedback prático.',
    owner: 'COO',
    dependencies: ['Campanha de Lançamento'],
    status: 'Não Iniciada',
    checklist: [
      { id: 'r8_1', text: 'Processar e postar pedidos em até 24h úteis', done: false },
      { id: 'r8_2', text: 'Disparar pesquisa de satisfação após 10 dias da entrega', done: false },
      { id: 'r8_3', text: 'Acompanhar margem de contribuição real e fluxo de caixa operacional', done: false },
      { id: 'r8_4', text: 'Definir cronograma de novos lançamentos baseando em dados de venda da coleção', done: false }
    ]
  }
];

// Pre-seeded tasks for launch execution
const defaultTasks: Task[] = [
  {
    id: 'task_init_1',
    title: 'Mapear e cotar 3 fornecedores de banhos galvânicos em Limeira/SP',
    description: 'Entrar em contato, solicitar tabela de preços para banho de 10 milésimos de ouro 18k e ródio, e validar lote mínimo para lote teste.',
    owner: 'COO',
    priority: 'Alta',
    deadline: '5 dias',
    dependencies: [],
    status: 'Em Progresso',
    nextStep: 'Ligar para a Galvânica Limeira e solicitar orçamento por e-mail/WhatsApp',
    createdAt: '2026-07-01'
  },
  {
    id: 'task_init_2',
    title: 'Testar tempo de calibração na impressora LCD para resina transparente',
    description: 'Realizar testes de calibração em resina transparente 405nm em incrementos de 0.5s de exposição para evitar sobrecura e rachaduras no pós-cura.',
    owner: 'Sócio Técnico',
    priority: 'Alta',
    deadline: '3 dias',
    dependencies: [],
    status: 'A Fazer',
    nextStep: 'Preparar a cuba da impressora Anycubic e fatiar o modelo de teste de calibração (XP2)',
    createdAt: '2026-07-01'
  },
  {
    id: 'task_init_3',
    title: 'Orçar caixas acartonadas premium com berço de EVA customizado',
    description: 'Levantar custos de fabricação de caixas rígidas personalizadas 8x8x4cm com gravação em hotstamping em lotes de 100, 300 e 500 unidades.',
    owner: 'Sócio Comercial',
    priority: 'Média',
    deadline: '7 dias',
    dependencies: [],
    status: 'A Fazer',
    nextStep: 'Enviar e-mail para a gráfica Embalagens Premium solicitando tabela de orçamento',
    createdAt: '2026-07-01'
  }
];

// Pre-seeded registered decisions (Memória)
const defaultDecisions: Decision[] = [
  {
    id: 'dec_init_1',
    date: '2026-06-25',
    decision: 'Focar inicialmente em joias de resina com encapsulamento botânico e pigmentos perolados',
    motive: 'Análise de concorrência indicou alta demanda por biojoias feitas à mão com flores naturais, permitindo margens de lucro elevadas e forte apelo visual nas redes sociais.',
    impact: 'Direciona toda a pesquisa de insumos para flores secas tratadas, estufas e resinas epóxi de altíssima transparência com proteção UV.',
    decider: 'Alinhamento de Sócios'
  },
  {
    id: 'dec_init_2',
    date: '2026-06-28',
    decision: 'Utilizar a impressora Anycubic Photon Mono M5s (SLA/LCD 12K) para confecção das matrizes físicas',
    motive: 'Resolução extrema de microdetalhes indispensável para encaixe perfeito nas bases metálicas de anéis e pingentes, reduzindo significativamente o pós-processamento manual.',
    impact: 'Definição de Capex inicial e necessidade de homologar operador técnico para calibrar arquivos fatiados.',
    decider: 'Sócio Técnico'
  }
];

// Pre-seeded ideas (Ideas Bank)
const defaultIdeas: Idea[] = [
  {
    id: 'idea_init_1',
    title: 'Coleção Mística com pigmentação fosforescente em pó',
    description: 'Adicionar pó fosforescente encapsulado que brilha no escuro em formatos celestes (estrelas, lua), ideal para marketing de Halloween.',
    category: 'Coleções',
    createdAt: '2026-07-01',
    votes: 3
  },
  {
    id: 'idea_init_2',
    title: 'QR Code gravado a laser no metal com manifesto da peça',
    description: 'Gravar micro QR Code na parte traseira do anel direcionando para a história botânica por trás daquela flor específica.',
    category: 'Experiência',
    createdAt: '2026-07-01',
    votes: 5
  },
  {
    id: 'idea_init_3',
    title: 'Caixa de madeira reflorestada rústica para lote de luxo',
    description: 'Testar embalagem rústica de pinus gravada a fogo para peças mais exclusivas que usem ouro 24k.',
    category: 'Packaging',
    createdAt: '2026-07-01',
    votes: 2
  }
];

// Pre-seeded risks
const defaultRisks: Risk[] = [
  {
    id: 'risk_init_1',
    category: 'Qualidade',
    title: 'Amarelamento precoce da resina epóxi transparente devido à radiação solar',
    probability: 'Alta',
    impact: 'Alto',
    mitigation: 'Utilizar exclusivamente resinas epóxi aditivadas com estabilizadores UV (HALS) e instruir o cliente a evitar armazenamento exposto à luz direta.'
  },
  {
    id: 'risk_init_2',
    category: 'Fornecedor',
    title: 'Atraso na entrega do lote de matrizes 3D personalizadas por modelador freelancer',
    probability: 'Média',
    impact: 'Médio',
    mitigation: 'Fatiar as entregas do modelador em marcos semanais com aprovação de rascunhos, estabelecendo multa contratual ou bônus por entrega antecipada.'
  },
  {
    id: 'risk_init_3',
    category: 'Tecnologia',
    title: 'Surgimento excessivo de microbolhas na resina epóxi de alta viscosidade',
    probability: 'Alta',
    impact: 'Alto',
    mitigation: 'Pré-aquecer a resina a 35°C em banho-maria antes da mistura, despejar lentamente e utilizar mesa vibratória ou soprador térmico rápido para expulsão das bolhas.'
  }
];

// Pre-seeded research items
const defaultResearch: ResearchItem[] = [
  {
    id: 'res_init_1',
    category: 'Resinas',
    title: 'Diferença operacional: Resina Epóxi Rígida de Cura Fria vs Resina UV Rápida',
    content: '1. Resina Epóxi (ex: Redelease 2004): Cura lenta de 24h, baixíssimo encolhimento, altíssima transparência, ideal para peças espessas. Requer ambiente livre de umidade.\n2. Resina UV (ex: Anycubic 405nm): Cura em minutos sob cabine UV, alta produtividade para matrizes, mas apresenta maior encolhimento e tendência a amarelar se superexposta.',
    author: 'Sócio Técnico',
    links: ['redelease.com.br', 'anycubic.com'],
    updatedAt: '2026-06-29'
  },
  {
    id: 'res_init_2',
    category: 'Banhos',
    title: 'Camadas galvânicas e durabilidade em contato com a resina',
    content: 'O banho para anéis deve possuir camada mínima de 10 milésimos (ouro 18k) para evitar desgaste rápido pelo suor. Brincos aceitam 5 milésimos. O ródio é excelente barreira protetora física, mas eleva o custo em 35%. A resina epóxi adere perfeitamente a metais banhados limpos com álcool isopropílico.',
    author: 'COO',
    links: ['galvanicalimeira.com.br'],
    updatedAt: '2026-06-30'
  }
];

// Pre-seeded prototype products
const defaultProducts: ProductPiece[] = [
  {
    id: 'prod_init_1',
    tempName: 'Anel Botânico Violeta Silvestre',
    version: 'v1.0',
    status: 'Design 3D',
    materials: ['Resina Epóxi de Alta Transparência', 'Aro de Bronze Banhado a Ouro 18k (10 milésimos)', 'Flor de Violeta Desidratada'],
    sketchUrl: 'Violeta centralizada em cúpula hemisférica transparente sobre aro fino com micro garras metálicas',
    file3DName: 'anel_botanico_violeta_v1_alta_res.stl',
    supplier: 'Galvânica Limeira & Modelador Freelancer',
    testQuantity: 2,
    problemsFound: [
      'Violeta natural flutuou para a superfície durante o vazamento da resina epóxi lenta.',
      'Surgimento de névoa esbranquiçada na base do aro por umidade na flor.'
    ],
    improvements: [
      'Aplicar uma micro camada de resina UV rápida na flor botânica antes de inseri-la para selar e fixar no fundo do aro.',
      'Garantir estufa de desidratação em sílica gel por no mínimo 48h antes do encapsulamento.'
    ],
    currentVersion: 'v1.0'
  }
];

// Pre-seeded meetings
const defaultMeetings: Meeting[] = [
  {
    id: 'meet_init_1',
    date: '2026-06-28',
    title: 'Alinhamento Técnico Inicial e Setup de Prototipagem',
    summary: 'Reunião estratégica para definir as premissas físicas e Capex da fase zero de prototipagem, aprovando compra de insumos iniciais.',
    decisions: [
      'Compra imediata da impressora LCD Anycubic Photon 12K.',
      'Homologação preliminar das resinas Redelease com filtro UV.'
    ],
    pendencies: [
      'Definição da gráfica parceira para orçamento de caixas premium.',
      'Assinatura do contrato de modelagem com o freelancer.'
    ],
    tasks: [
      'Mapear e cotar fornecedores de banhos galvânicos em Limeira',
      'Testar tempo de exposição na impressora LCD para resina'
    ],
    risks: [
      'Surgimento excessivo de bolhas na mistura da resina'
    ],
    nextQuestions: [
      'Qual será o investimento final para o primeiro lote de moldes de silicone sob medida?'
    ]
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Application State backed by localStorage for long-term persistence (Memória)
  const [companyState, setCompanyState] = useState<CompanyState>(() => {
    const saved = localStorage.getItem('coo_company_state');
    return saved ? JSON.parse(saved) : {
      currentPhase: 2,
      nextBigGoal: 'Desenvolver e validar os primeiros protótipos de anéis e brincos botânicos de alta qualidade técnica em resina',
      criticalPendencies: [
        'Homologar fornecedor local para banho de ouro 18k e prata 925 em Limeira/SP',
        'Adquirir primeiro lote de resina epóxi transparente com proteção HALS contra amarelamento solar',
        'Modelar os microencaixes físicos em 3D para as bases de anéis'
      ],
      openDecisions: [
        'Qual resina utilizar para as peças finais (Epóxi cura lenta vs Resina UV rápida)?',
        'Trabalhar com anéis reguláveis de tamanho único ou grade de tamanhos padronizados?',
        'Qual será o berço ideal de proteção interna na nossa embalagem comercial?'
      ],
      lastDecisions: []
    };
  });

  const [roadmap, setRoadmap] = useState<RoadmapPhase[]>(() => {
    const saved = localStorage.getItem('coo_roadmap');
    return saved ? JSON.parse(saved) : defaultRoadmap;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('coo_tasks');
    return saved ? JSON.parse(saved) : defaultTasks;
  });

  const [decisions, setDecisions] = useState<Decision[]>(() => {
    const saved = localStorage.getItem('coo_decisions');
    return saved ? JSON.parse(saved) : defaultDecisions;
  });

  const [ideas, setIdeas] = useState<Idea[]>(() => {
    const saved = localStorage.getItem('coo_ideas');
    return saved ? JSON.parse(saved) : defaultIdeas;
  });

  const [risks, setRisks] = useState<Risk[]>(() => {
    const saved = localStorage.getItem('coo_risks');
    return saved ? JSON.parse(saved) : defaultRisks;
  });

  const [research, setResearch] = useState<ResearchItem[]>(() => {
    const saved = localStorage.getItem('coo_research');
    return saved ? JSON.parse(saved) : defaultResearch;
  });

  const [products, setProducts] = useState<ProductPiece[]>(() => {
    const saved = localStorage.getItem('coo_products');
    return saved ? JSON.parse(saved) : defaultProducts;
  });

  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    const saved = localStorage.getItem('coo_meetings');
    return saved ? JSON.parse(saved) : defaultMeetings;
  });

  // Save changes automatically to localStorage (Memória)
  useEffect(() => {
    localStorage.setItem('coo_company_state', JSON.stringify(companyState));
  }, [companyState]);

  useEffect(() => {
    localStorage.setItem('coo_roadmap', JSON.stringify(roadmap));
  }, [roadmap]);

  useEffect(() => {
    localStorage.setItem('coo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('coo_decisions', JSON.stringify(decisions));
  }, [decisions]);

  useEffect(() => {
    localStorage.setItem('coo_ideas', JSON.stringify(ideas));
  }, [ideas]);

  useEffect(() => {
    localStorage.setItem('coo_risks', JSON.stringify(risks));
  }, [risks]);

  useEffect(() => {
    localStorage.setItem('coo_research', JSON.stringify(research));
  }, [research]);

  useEffect(() => {
    localStorage.setItem('coo_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('coo_meetings', JSON.stringify(meetings));
  }, [meetings]);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView 
            companyState={companyState}
            setCompanyState={setCompanyState}
            decisions={decisions}
            tasks={tasks}
            risks={risks}
            ideasCount={ideas.length}
            productsCount={products.length}
            setActiveTab={setActiveTab}
          />
        );
      case 'roadmap':
        return (
          <RoadmapView 
            roadmap={roadmap}
            setRoadmap={setRoadmap}
            companyState={companyState}
            setCompanyState={setCompanyState}
          />
        );
      case 'tasks':
        return (
          <TasksView 
            tasks={tasks}
            setTasks={setTasks}
          />
        );
      case 'decisions':
        return (
          <DecisionsView 
            decisions={decisions}
            setDecisions={setDecisions}
            tasks={tasks}
            setTasks={setTasks}
          />
        );
      case 'ideas':
        return (
          <IdeasView 
            ideas={ideas}
            setIdeas={setIdeas}
          />
        );
      case 'risks':
        return (
          <RisksView 
            risks={risks}
            setRisks={setRisks}
          />
        );
      case 'research':
        return (
          <ResearchView 
            research={research}
            setResearch={setResearch}
          />
        );
      case 'product':
        return (
          <ProductView 
            products={products}
            setProducts={setProducts}
          />
        );
      case 'meetings':
        return (
          <MeetingsView 
            meetings={meetings}
            setMeetings={setMeetings}
            setDecisions={setDecisions}
            setTasks={setTasks}
            setRisks={setRisks}
          />
        );
      case 'chat':
        return (
          <COOChatView 
            companyState={companyState}
          />
        );
      default:
        return <div className="text-slate-400">Página em construção...</div>;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 font-sans overflow-hidden text-slate-900">
      {/* Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentPhase={companyState.currentPhase} 
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50 text-slate-900 overflow-y-auto">
        <div className="p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Active View Router */}
          {renderActiveView()}
        </div>
      </main>
    </div>
  );
}
