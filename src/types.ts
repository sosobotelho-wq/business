export type Priority = 'Alta' | 'Média' | 'Baixa';
export type TaskStatus = 'A Fazer' | 'Em Progresso' | 'Em Revisão' | 'Concluída';
export type RiskLevel = 'Muito Alto' | 'Alto' | 'Médio' | 'Baixo';
export type PhaseStatus = 'Não Iniciada' | 'Em Progresso' | 'Bloqueada' | 'Concluída';

export interface Task {
  id: string;
  title: string;
  description: string;
  owner: string;
  priority: Priority;
  deadline: string;
  dependencies: string[]; // List of task IDs or names
  status: TaskStatus;
  nextStep: string;
  createdAt: string;
}

export interface Decision {
  id: string;
  date: string;
  decision: string;
  motive: string;
  impact: string;
  decider: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  category: 'Produto' | 'Marca' | 'Materiais' | 'Coleções' | 'Marketing' | 'Conteúdo' | 'Fornecedores' | 'Experiência' | 'Packaging' | 'Eventos';
  createdAt: string;
  votes: number;
}

export interface Risk {
  id: string;
  category: 'Fornecedor' | 'Custo' | 'Prazo' | 'Tecnologia' | 'Qualidade' | 'Escalabilidade';
  title: string;
  probability: 'Alta' | 'Média' | 'Baixa';
  impact: 'Alto' | 'Médio' | 'Baixo';
  mitigation: string;
}

export interface ResearchItem {
  id: string;
  category: 'Materiais' | 'Resinas' | 'Impressoras' | 'Modeladores' | 'Fornecedores' | 'Banhos' | 'Embalagens' | 'Custos' | 'Concorrentes';
  title: string;
  content: string;
  author: string;
  links: string[];
  updatedAt: string;
}

export interface ProductPiece {
  id: string;
  tempName: string;
  version: string;
  status: 'Conceito' | 'Design 3D' | 'Impressão Teste' | 'Pós-cura/Polimento' | 'Protótipo Finalizado' | 'Descartado';
  materials: string[];
  sketchUrl: string; // URL or text description
  file3DName: string; // STL/OBJ filename or status
  supplier: string;
  testQuantity: number;
  problemsFound: string[];
  improvements: string[];
  currentVersion: string;
}

export interface Meeting {
  id: string;
  date: string;
  title: string;
  summary: string;
  decisions: string[];
  pendencies: string[];
  tasks: string[];
  risks: string[];
  nextQuestions: string[];
}

export interface RoadmapPhase {
  number: number;
  name: string;
  objective: string;
  checklist: { id: string; text: string; done: boolean }[];
  owner: string;
  dependencies: string[];
  status: PhaseStatus;
}

export interface CompanyState {
  currentPhase: number;
  nextBigGoal: string;
  criticalPendencies: string[];
  openDecisions: string[];
  lastDecisions: string[];
}
