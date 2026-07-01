import React, { useState } from 'react';
import { 
  Scale, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  RefreshCw,
  Clock,
  User,
  Info
} from 'lucide-react';
import { Decision, Task } from '../types';

interface DecisionsViewProps {
  decisions: Decision[];
  setDecisions: React.Dispatch<React.SetStateAction<Decision[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export default function DecisionsView({
  decisions,
  setDecisions,
  tasks,
  setTasks
}: DecisionsViewProps) {
  // Form states
  const [decisionText, setDecisionText] = useState('');
  const [motive, setMotive] = useState('');
  const [impact, setImpact] = useState('');
  const [decider, setDecider] = useState('');

  // Conflict warning state
  const [conflictWarning, setConflictWarning] = useState<{
    conflictingDecisions: Decision[];
    pendingDecision: Omit<Decision, 'id'>;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');

  // Sane keywords to check for collision
  const getKeywords = (text: string) => {
    const commonWords = ['o', 'a', 'os', 'as', 'de', 'do', 'da', 'em', 'um', 'uma', 'para', 'com', 'que', 'se', 'como', 'na', 'no'];
    return text
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
      .split(/\s+/)
      .filter(w => w.length > 3 && !commonWords.includes(w));
  };

  const handleVerifyAndAddDecision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionText.trim() || !decider.trim()) return;

    const newDecisionData = {
      date: new Date().toLocaleDateString('pt-BR'),
      decision: decisionText.trim(),
      motive: motive.trim() || 'Nenhum motivo detalhado cadastrado',
      impact: impact.trim() || 'Impacto operacional não detalhado',
      decider: decider.trim()
    };

    // Check conflict (Memória)
    const newKeywords = getKeywords(newDecisionData.decision);
    const conflicting = decisions.filter(oldDec => {
      const oldKeywords = getKeywords(oldDec.decision);
      // Check intersection
      return newKeywords.some(keyword => oldKeywords.includes(keyword));
    });

    if (conflicting.length > 0) {
      // Trigger modal warning
      setConflictWarning({
        conflictingDecisions: conflicting,
        pendingDecision: newDecisionData
      });
    } else {
      // Save directly
      saveDecision(newDecisionData);
    }
  };

  const saveDecision = (data: Omit<Decision, 'id'>) => {
    const newDecision: Decision = {
      id: 'dec_' + Date.now().toString(),
      ...data
    };
    setDecisions(prev => [...prev, newDecision]);
    
    // Reset form
    setDecisionText('');
    setMotive('');
    setImpact('');
    setDecider('');
    setConflictWarning(null);
  };

  const handleResolveConflict = (action: 'replace' | 'keepBoth', conflictIdToReplace?: string) => {
    if (!conflictWarning) return;

    if (action === 'replace' && conflictIdToReplace) {
      // Remove old conflicting, then save new
      setDecisions(prev => prev.filter(d => d.id !== conflictIdToReplace));
    }
    
    saveDecision(conflictWarning.pendingDecision);
  };

  const handleDeleteDecision = (id: string) => {
    setDecisions(prev => prev.filter(d => d.id !== id));
  };

  // Convert Decision to a Task
  const handleConvertToTask = (dec: Decision) => {
    const newTask: Task = {
      id: 'task_' + Date.now().toString(),
      title: `Executar: ${dec.decision}`,
      description: `Tarefa gerada automaticamente a partir da decisão registrada em ${dec.date}. Motivo: ${dec.motive}`,
      owner: dec.decider,
      priority: 'Média',
      deadline: '7 dias',
      dependencies: [],
      status: 'A Fazer',
      nextStep: `Analisar impacto operacional (${dec.impact}) e iniciar execução`,
      createdAt: new Date().toLocaleDateString('pt-BR')
    };

    setTasks(prev => [...prev, newTask]);
    alert(`Tarefa "${newTask.title}" adicionada com sucesso à Gestão de Tarefas!`);
  };

  const filteredDecisions = decisions.filter(d => 
    d.decision.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.motive.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.decider.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Scale className="h-5 w-5 text-indigo-600" />
            Registro de Decisões Estratégicas
          </h2>
          <p className="text-xs text-slate-500">
            A memória executiva da empresa. Cada nova decisão é confrontada com o histórico para evitar inconsistências.
          </p>
        </div>
        <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-mono px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold shadow-sm">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Memória Blindada
        </div>
      </div>

      {/* Grid: Form vs History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Registrar Nova Decisão */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 h-fit space-y-4 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
            <Plus className="h-4 w-4 text-indigo-600" />
            Registrar Nova Decisão
          </h3>

          <form onSubmit={handleVerifyAndAddDecision} className="space-y-4">
            {/* Decisão */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Decisão Definida *</label>
              <textarea
                required
                placeholder="Ex: Utilizar Resina Epóxi de Baixa Viscosidade da marca Redelease"
                value={decisionText}
                onChange={(e) => setDecisionText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                rows={3}
              />
            </div>

            {/* Motivo */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Motivo / Justificativa *</label>
              <textarea
                required
                placeholder="Ex: Melhor transparência nos testes preliminares, baixa incidência de bolhas e cura uniforme"
                value={motive}
                onChange={(e) => setMotive(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                rows={2}
              />
            </div>

            {/* Impacto */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Impacto Operacional Estimado</label>
              <input
                type="text"
                placeholder="Ex: Aumento de 3 horas no tempo de cura, reduzindo retrabalho de lixamento"
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            {/* Quem decidiu */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Quem Decidiu / Solicitou *</label>
              <input
                type="text"
                required
                placeholder="Ex: COO, Sócio Técnico, Reunião Geral"
                value={decider}
                onChange={(e) => setDecider(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-indigo-500/15 flex items-center justify-center gap-1 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Validar e Registrar Decisão
            </button>
          </form>
        </div>

        {/* Right Side: Histórico de Decisões */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center justify-between shadow-sm">
            <input
              type="text"
              placeholder="Buscar decisões tomadas por palavras-chave..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none text-slate-800 placeholder:text-slate-400 focus:outline-none text-xs w-full"
            />
            <span className="text-[10px] text-slate-400 font-mono shrink-0 font-bold">
              Total: {filteredDecisions.length}
            </span>
          </div>

          {/* List of Decisions */}
          <div className="space-y-3.5 max-h-[550px] overflow-y-auto scrollbar-thin">
            {filteredDecisions.length === 0 ? (
              <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-3xl shadow-sm">
                <p className="text-xs text-slate-400">Nenhuma decisão registrada ainda. Comece preenchendo o formulário ao lado!</p>
              </div>
            ) : (
              filteredDecisions.slice().reverse().map((dec) => (
                <div 
                  key={dec.id} 
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-3xl p-5 space-y-3.5 transition-all group relative shadow-sm"
                >
                  {/* Row 1: Header metadata */}
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 font-bold">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{dec.date}</span>
                      <span className="text-slate-300">&bull;</span>
                      <div className="flex items-center gap-1 text-slate-500">
                        <User className="h-3.5 w-3.5 text-indigo-600" />
                        <span>Decidido por: <strong className="text-slate-700">{dec.decider}</strong></span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteDecision(dec.id)}
                      className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all"
                      title="Excluir decisão"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Row 2: Decision Title & Context */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-slate-800 leading-snug group-hover:text-indigo-600 transition-colors">
                      {dec.decision}
                    </h4>
                    <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2 border border-slate-200/50">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="text-indigo-600 font-mono text-[9px] uppercase tracking-wider block mb-0.5">Motivo & Justificativa</strong>
                        {dec.motive}
                      </p>
                      {dec.impact && (
                        <p className="text-xs text-slate-500 leading-relaxed pt-1.5 border-t border-slate-200">
                          <strong className="text-slate-400 font-mono text-[9px] uppercase tracking-wider block mb-0.5 font-bold">Impacto Estimado</strong>
                          {dec.impact}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Convert to Task Action */}
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleConvertToTask(dec)}
                      className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all"
                    >
                      <span>Gerar Tarefa Relacionada</span>
                      <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Conflict Dialog Backdrop (Memória) */}
      {conflictWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-300 rounded-3xl w-full max-w-xl shadow-2xl p-6 relative">
            <div className="flex items-start gap-4 pb-4 border-b border-slate-200">
              <div className="bg-amber-50 text-amber-600 p-2.5 rounded-xl border border-amber-100 shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">⚠️ Conflito ou Duplicidade Detectada</h3>
                <p className="text-xs text-slate-500">
                  O sistema operacional COO detectou que já existem decisões no histórico contendo conceitos similares ao que você propôs.
                </p>
              </div>
            </div>

            {/* Pending vs Conflicting */}
            <div className="py-4 space-y-4 max-h-[40vh] overflow-y-auto scrollbar-thin">
              {/* Proposed */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] font-mono text-amber-600 font-bold">DECISÃO PROPOSTA ATUAL</span>
                <p className="text-xs font-semibold text-slate-800 leading-snug">{conflictWarning.pendingDecision.decision}</p>
              </div>

              {/* Conflicting */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-red-600 font-bold block">DECISÕES HISTÓRICAS INTERFERENTES</span>
                {conflictWarning.conflictingDecisions.map((oldDec) => (
                  <div key={oldDec.id} className="bg-red-50 p-3.5 rounded-xl border border-red-100 space-y-2 text-xs">
                    <div className="flex justify-between items-center text-[10px] text-slate-500">
                      <span>Data: {oldDec.date}</span>
                      <span className="font-mono text-red-600">Decidido por: {oldDec.decider}</span>
                    </div>
                    <p className="font-bold text-slate-800 leading-snug">{oldDec.decision}</p>
                    <p className="text-slate-600 italic leading-relaxed">&ldquo;{oldDec.motive}&rdquo;</p>
                    
                    <button
                      onClick={() => handleResolveConflict('replace', oldDec.id)}
                      className="mt-1 text-[10px] bg-red-100 hover:bg-red-200 text-red-800 border border-red-200 px-2 py-1 rounded-lg font-bold transition-all"
                    >
                      Substituir essa decisão antiga pela nova
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-between items-center gap-3">
              <span className="text-[10px] text-slate-400 leading-snug flex items-center gap-1 font-semibold">
                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                Deseja forçar a inserção sem substituir as anteriores?
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setConflictWarning(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-200 transition-all"
                >
                  Cancelar Cadastro
                </button>
                <button
                  onClick={() => handleResolveConflict('keepBoth')}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm"
                >
                  Manter Ambas
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
