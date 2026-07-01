import React, { useState } from 'react';
import { 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Plus, 
  X,
  TrendingUp,
  FileText,
  AlertTriangle,
  Lightbulb,
  Gem,
  Edit2
} from 'lucide-react';
import { CompanyState, Decision, Task, Risk } from '../types';

interface DashboardViewProps {
  companyState: CompanyState;
  setCompanyState: React.Dispatch<React.SetStateAction<CompanyState>>;
  decisions: Decision[];
  tasks: Task[];
  risks: Risk[];
  ideasCount: number;
  productsCount: number;
  setActiveTab: (tab: string) => void;
}

export default function DashboardView({
  companyState,
  setCompanyState,
  decisions,
  tasks,
  risks,
  ideasCount,
  productsCount,
  setActiveTab
}: DashboardViewProps) {
  const [newPendency, setNewPendency] = useState('');
  const [newOpenDecision, setNewOpenDecision] = useState('');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(companyState.nextBigGoal);

  const phases = [
    'Pesquisa de Materiais & Viabilidade',
    'Prototipagem em Resina',
    'Testes de Qualidade & Durabilidade',
    'Planejamento da Coleção Inicial',
    'Desenvolvimento de Branding',
    'Produção em Lote Inicial',
    'Campanha de Lançamento',
    'Operações & Escalonamento'
  ];

  const handleAddPendency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPendency.trim()) return;
    setCompanyState(prev => ({
      ...prev,
      criticalPendencies: [...prev.criticalPendencies, newPendency.trim()]
    }));
    setNewPendency('');
  };

  const handleRemovePendency = (index: number) => {
    setCompanyState(prev => ({
      ...prev,
      criticalPendencies: prev.criticalPendencies.filter((_, i) => i !== index)
    }));
  };

  const handleAddOpenDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOpenDecision.trim()) return;
    setCompanyState(prev => ({
      ...prev,
      openDecisions: [...prev.openDecisions, newOpenDecision.trim()]
    }));
    setNewOpenDecision('');
  };

  const handleRemoveOpenDecision = (index: number) => {
    setCompanyState(prev => ({
      ...prev,
      openDecisions: prev.openDecisions.filter((_, i) => i !== index)
    }));
  };

  const handleSaveGoal = () => {
    setCompanyState(prev => ({
      ...prev,
      nextBigGoal: goalInput.trim() || 'Desenvolver protótipo de alta qualidade'
    }));
    setIsEditingGoal(false);
  };

  const activeTasks = tasks.filter(t => t.status !== 'Concluída');
  const highPriorityTasks = tasks.filter(t => t.priority === 'Alta' && t.status !== 'Concluída');
  const activeRisks = risks.filter(r => r.probability === 'Alta' || r.impact === 'Alto');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1">
            <span className="text-xs font-mono text-indigo-600 uppercase tracking-widest font-bold">Fase Zero &bull; Iniciando Operação</span>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sistema Operacional COO</h2>
            <p className="text-sm text-slate-500 max-w-2xl">
              Foco absoluto em organizar a empresa, otimizar a prototipagem de joias em resina, garantir fornecedores e validar o produto antes do lançamento comercial.
            </p>
          </div>
          <button 
            onClick={() => setActiveTab('chat')}
            className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md shadow-indigo-500/10 flex items-center gap-2 transition-all duration-200"
          >
            Falar com COO de IA
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Grid: 4 Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-mono text-slate-400 uppercase font-semibold">Tarefas Ativas</span>
            <p className="text-2xl font-bold text-slate-900">{activeTasks.length}</p>
            <p className="text-[11px] text-indigo-600 font-semibold font-mono">{highPriorityTasks.length} alta prioridade</p>
          </div>
          <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-mono text-slate-400 uppercase font-semibold">Riscos Críticos</span>
            <p className="text-2xl font-bold text-slate-900">{activeRisks.length}</p>
            <p className="text-[11px] text-slate-500 font-mono">Monitorando {risks.length} no total</p>
          </div>
          <div className="bg-red-50 p-3 rounded-xl text-red-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-mono text-slate-400 uppercase font-semibold">Protótipos de Joias</span>
            <p className="text-2xl font-bold text-slate-900">{productsCount}</p>
            <p className="text-[11px] text-slate-500 font-mono">No catálogo de testes</p>
          </div>
          <div className="bg-violet-50 p-3 rounded-xl text-violet-600">
            <Gem className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-mono text-slate-400 uppercase font-semibold">Banco de Ideias</span>
            <p className="text-2xl font-bold text-slate-900">{ideasCount}</p>
            <p className="text-[11px] text-slate-500 font-mono">Oportunidades mapeadas</p>
          </div>
          <div className="bg-yellow-50/50 p-3 rounded-xl text-yellow-600">
            <Lightbulb className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Main Core Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1 & 2: Operational States & Priorities */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Module 1: Etapa atual e Objetivo */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-indigo-600" />
                Status Estratégico
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Current Stage */}
              <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">ETAPA ATUAL DA STARTUP</span>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                    {companyState.currentPhase}
                  </div>
                  <h4 className="font-bold text-slate-800 text-base">{phases[companyState.currentPhase - 1]}</h4>
                </div>
                <p className="text-xs text-slate-500 pt-1">
                  A organização da empresa está alinhada às premissas e checklist desta fase.
                </p>
                <button 
                  onClick={() => setActiveTab('roadmap')} 
                  className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors duration-150"
                >
                  Ver checklists da fase
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Next Big Goal */}
              <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/60 relative">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">PRÓXIMO GRANDE OBJETIVO</span>
                {isEditingGoal ? (
                  <div className="space-y-2 pt-1">
                    <textarea 
                      value={goalInput}
                      onChange={(e) => setGoalInput(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-200 rounded-xl p-2 text-slate-800 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                      rows={2}
                    />
                    <div className="flex justify-end gap-1.5">
                      <button 
                        onClick={() => setIsEditingGoal(false)}
                        className="text-[10px] text-slate-500 hover:text-slate-800 px-2 py-1"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleSaveGoal}
                        className="text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-2.5 py-1 rounded-lg"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="font-semibold text-slate-800 text-sm leading-relaxed">{companyState.nextBigGoal}</p>
                    <button 
                      onClick={() => {
                        setGoalInput(companyState.nextBigGoal);
                        setIsEditingGoal(true);
                      }}
                      className="absolute right-3 bottom-3 p-1.5 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-600 transition-all"
                      title="Editar objetivo"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Module 2: Pendências Críticas */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              Pendências Críticas (Execução Imediata)
            </h3>

            <form onSubmit={handleAddPendency} className="flex gap-2">
              <input
                type="text"
                placeholder="Adicionar nova pendência operacional crítica..."
                value={newPendency}
                onChange={(e) => setNewPendency(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
              <button 
                type="submit"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl border border-slate-200 transition-all flex items-center justify-center shrink-0"
              >
                <Plus className="h-5 w-5" />
              </button>
            </form>

            {companyState.criticalPendencies.length === 0 ? (
              <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                <p className="text-xs text-slate-400">Nenhuma pendência crítica cadastrada. Excelente progresso operacional!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {companyState.criticalPendencies.map((pendency, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/60 border border-slate-200 hover:border-slate-300 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-1.5 rounded-full bg-red-500 shrink-0" />
                      <span className="text-sm text-slate-700 font-medium leading-relaxed">{pendency}</span>
                    </div>
                    <button 
                      onClick={() => handleRemovePendency(idx)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-slate-200 opacity-0 group-hover:opacity-100 transition-all duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Module 3: Decisões em Aberto */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              Decisões em Aberto (Aguardando Resolução)
            </h3>

            <form onSubmit={handleAddOpenDecision} className="flex gap-2">
              <input
                type="text"
                placeholder="Adicionar nova decisão estratégica pendente (ex: Qual resina escolher?)"
                value={newOpenDecision}
                onChange={(e) => setNewOpenDecision(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
              <button 
                type="submit"
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl border border-slate-200 transition-all flex items-center justify-center shrink-0"
              >
                <Plus className="h-5 w-5" />
              </button>
            </form>

            {companyState.openDecisions.length === 0 ? (
              <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                <p className="text-xs text-slate-400">Nenhuma decisão em aberto registrada. Fluxo decisório em dia!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {companyState.openDecisions.map((decision, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/60 border border-slate-200 hover:border-slate-300 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
                      <span className="text-sm text-slate-700 font-medium leading-relaxed">{decision}</span>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                      <button 
                        onClick={() => {
                          setActiveTab('decisions');
                        }}
                        className="text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-lg font-semibold transition-all shadow-sm"
                      >
                        Registrar Decisão
                      </button>
                      <button 
                        onClick={() => handleRemoveOpenDecision(idx)}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-slate-200"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Column 3: Últimas decisões tomadas */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 flex flex-col h-full space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <FileText className="h-4 w-4 text-emerald-600" />
                Últimas Decisões
              </h3>
              <button 
                onClick={() => setActiveTab('decisions')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                Histórico
              </button>
            </div>

            <div className="flex-1 space-y-3.5 overflow-y-auto max-h-[500px] scrollbar-thin">
              {decisions.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                  <p className="text-xs text-slate-400">Nenhuma decisão registrada ainda no banco.</p>
                </div>
              ) : (
                decisions.slice(-5).reverse().map((dec) => (
                  <div key={dec.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400">{dec.date}</span>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded-lg uppercase font-bold tracking-wider">
                        {dec.decider}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800 leading-snug">{dec.decision}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed italic">
                      &ldquo;{dec.motive}&rdquo;
                    </p>
                    <div className="pt-1.5 border-t border-slate-200/60 flex flex-col gap-1">
                      <span className="text-[10px] text-slate-400">
                        <strong className="text-slate-500 font-medium">Impacto:</strong> {dec.impact}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="pt-2">
              <div className="bg-indigo-50/50 rounded-2xl p-3.5 border border-indigo-100/80 text-[11px] text-slate-600 leading-relaxed flex gap-2">
                <AlertCircle className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>
                  O banco de decisões serve de <strong>memória rígida</strong> da startup. Conflitos com novas propostas serão detectados automaticamente.
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
