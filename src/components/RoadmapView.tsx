import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  CheckSquare, 
  Square, 
  User, 
  Layers, 
  Clock, 
  AlertTriangle,
  Play,
  Save,
  Plus,
  Trash2
} from 'lucide-react';
import { RoadmapPhase, CompanyState, PhaseStatus } from '../types';

interface RoadmapViewProps {
  roadmap: RoadmapPhase[];
  setRoadmap: React.Dispatch<React.SetStateAction<RoadmapPhase[]>>;
  companyState: CompanyState;
  setCompanyState: React.Dispatch<React.SetStateAction<CompanyState>>;
}

export default function RoadmapView({
  roadmap,
  setRoadmap,
  companyState,
  setCompanyState
}: RoadmapViewProps) {
  const [expandedPhase, setExpandedPhase] = useState<number | null>(companyState.currentPhase);
  const [editingPhaseId, setEditingPhaseId] = useState<number | null>(null);
  
  // Local edit states
  const [editObjective, setEditObjective] = useState('');
  const [editOwner, setEditOwner] = useState('');
  const [editDeps, setEditDeps] = useState('');
  
  // Add checklist item state
  const [newItemText, setNewItemText] = useState('');

  const toggleExpand = (phaseNum: number) => {
    setExpandedPhase(prev => prev === phaseNum ? null : phaseNum);
  };

  const handleToggleChecklist = (phaseNum: number, itemId: string) => {
    setRoadmap(prev => prev.map(phase => {
      if (phase.number === phaseNum) {
        return {
          ...phase,
          checklist: phase.checklist.map(item => 
            item.id === itemId ? { ...item, done: !item.done } : item
          )
        };
      }
      return phase;
    }));
  };

  const handleAddChecklistItem = (phaseNum: number, e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    setRoadmap(prev => prev.map(phase => {
      if (phase.number === phaseNum) {
        return {
          ...phase,
          checklist: [
            ...phase.checklist,
            { id: Date.now().toString(), text: newItemText.trim(), done: false }
          ]
        };
      }
      return phase;
    }));
    setNewItemText('');
  };

  const handleRemoveChecklistItem = (phaseNum: number, itemId: string) => {
    setRoadmap(prev => prev.map(phase => {
      if (phase.number === phaseNum) {
        return {
          ...phase,
          checklist: phase.checklist.filter(item => item.id !== itemId)
        };
      }
      return phase;
    }));
  };

  const handleStatusChange = (phaseNum: number, newStatus: PhaseStatus) => {
    setRoadmap(prev => prev.map(phase => {
      if (phase.number === phaseNum) {
        return { ...phase, status: newStatus };
      }
      return phase;
    }));
  };

  const handleSetCurrentPhase = (phaseNum: number) => {
    setCompanyState(prev => ({
      ...prev,
      currentPhase: phaseNum
    }));
  };

  const startEditing = (phase: RoadmapPhase) => {
    setEditingPhaseId(phase.number);
    setEditObjective(phase.objective);
    setEditOwner(phase.owner);
    setEditDeps(phase.dependencies.join(', '));
  };

  const saveEditing = (phaseNum: number) => {
    setRoadmap(prev => prev.map(phase => {
      if (phase.number === phaseNum) {
        return {
          ...phase,
          objective: editObjective.trim(),
          owner: editOwner.trim() || 'Não Definido',
          dependencies: editDeps.split(',').map(d => d.trim()).filter(Boolean)
        };
      }
      return phase;
    }));
    setEditingPhaseId(null);
  };

  const getStatusStyle = (status: PhaseStatus) => {
    switch (status) {
      case 'Concluída':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Em Progresso':
        return 'bg-amber-50 text-amber-700 border border-amber-200 font-bold';
      case 'Bloqueada':
        return 'bg-red-50 text-red-700 border border-red-200';
      default:
        return 'bg-slate-100 text-slate-600 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-600" />
            Roadmap Operacional de Lançamento
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe as fases de validação da startup. Execute e valide cada etapa para mitigar riscos de qualidade e escala.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs text-slate-500 font-bold">Fase Operacional Ativa:</span>
          <span className="bg-indigo-600 text-white text-xs font-bold font-mono px-2.5 py-0.5 rounded-lg shadow-sm">
            Fase {companyState.currentPhase}
          </span>
        </div>
      </div>

      {/* Roadmap Phase List */}
      <div className="space-y-4">
        {roadmap.map((phase) => {
          const isExpanded = expandedPhase === phase.number;
          const isActive = companyState.currentPhase === phase.number;
          const isEditing = editingPhaseId === phase.number;

          const totalItems = phase.checklist.length;
          const completedItems = phase.checklist.filter(i => i.done).length;
          const progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

          return (
            <div 
              key={phase.number} 
              className={`bg-white border rounded-3xl overflow-hidden transition-all duration-300 shadow-sm ${
                isActive 
                  ? 'border-indigo-500 shadow-md shadow-indigo-500/5' 
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Card Header (Clickable to Expand) */}
              <div 
                className={`p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none ${
                  isActive ? 'bg-indigo-50/15 border-b border-indigo-100/35' : 'hover:bg-slate-50'
                }`}
                onClick={() => toggleExpand(phase.number)}
              >
                <div className="flex items-center gap-4 flex-1">
                  {/* Circle number */}
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 font-bold font-mono border-2 transition-all ${
                    isActive 
                      ? 'bg-indigo-600 border-indigo-500 text-white' 
                      : phase.status === 'Concluída'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}>
                    {phase.number}
                  </div>
                  
                  {/* Name and progress */}
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-850 tracking-tight text-base">{phase.name}</h3>
                      {isActive && (
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-mono font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider">
                          Ativa
                        </span>
                      )}
                    </div>
                    {/* Progress Bar */}
                    <div className="flex items-center gap-2 max-w-xs md:max-w-md">
                      <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            phase.status === 'Concluída' 
                              ? 'bg-emerald-500' 
                              : isActive 
                                ? 'bg-indigo-600' 
                                : 'bg-slate-400'
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0 w-8 text-right font-bold">
                        {completedItems}/{totalItems} ({progressPercent}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right actions/badges */}
                <div className="flex items-center gap-3 shrink-0 self-end md:self-center" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={phase.status}
                    onChange={(e) => handleStatusChange(phase.number, e.target.value as PhaseStatus)}
                    className={`text-xs font-mono font-bold rounded-xl px-2.5 py-1 focus:outline-none ${getStatusStyle(phase.status)}`}
                  >
                    <option value="Não Iniciada">Não Iniciada</option>
                    <option value="Em Progresso">Em Progresso</option>
                    <option value="Bloqueada">Bloqueada</option>
                    <option value="Concluída">Concluída</option>
                  </select>

                  {!isActive && (
                    <button
                      onClick={() => handleSetCurrentPhase(phase.number)}
                      className="text-xs border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition-all"
                      title="Tornar fase atual ativa"
                    >
                      <Play className="h-3 w-3" />
                      Ativar
                    </button>
                  )}

                  <button 
                    onClick={() => toggleExpand(phase.number)}
                    className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
                  >
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Card Details (Expanded Area) */}
              {isExpanded && (
                <div className="p-5 border-t border-slate-100 bg-slate-50/30 space-y-6">
                  {/* Phase Objective, Owner, Dependencies Block */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-5 shadow-sm">
                    {isEditing ? (
                      <div className="md:col-span-3 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-mono text-slate-450 font-bold">OBJETIVO DA ETAPA</label>
                            <textarea
                              value={editObjective}
                              onChange={(e) => setEditObjective(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                              rows={2}
                            />
                          </div>
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-slate-450 font-bold">RESPONSÁVEL SUGERIDO</label>
                              <input
                                type="text"
                                value={editOwner}
                                onChange={(e) => setEditOwner(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-mono text-slate-450 font-bold">DEPENDÊNCIAS DA ETAPA (SEPARADAS POR VÍRGULA)</label>
                              <input
                                type="text"
                                value={editDeps}
                                onChange={(e) => setEditDeps(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditingPhaseId(null)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs px-3 py-1.5 rounded-xl border border-slate-200 font-bold"
                          >
                            Cancelar
                          </button>
                          <button
                            onClick={() => saveEditing(phase.number)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1 shadow-sm font-bold"
                          >
                            <Save className="h-3.5 w-3.5" />
                            Salvar Alterações
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Objetivo Crítico</span>
                          <p className="text-xs text-slate-700 leading-relaxed font-bold">{phase.objective}</p>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Responsável</span>
                          <div className="flex items-center gap-2 text-xs text-slate-700 font-bold">
                            <User className="h-3.5 w-3.5 text-indigo-600" />
                            <span>{phase.owner}</span>
                          </div>
                        </div>
                        <div className="space-y-1.5 relative">
                          <span className="text-[10px] font-mono text-slate-400 block uppercase font-bold">Dependências</span>
                          <div className="flex flex-wrap gap-1.5 text-xs text-slate-700">
                            {phase.dependencies.length === 0 ? (
                              <span className="text-slate-400 italic">Nenhuma dependência externa</span>
                            ) : (
                              phase.dependencies.map((dep, idx) => (
                                <span key={idx} className="bg-slate-50 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold">
                                  {dep}
                                </span>
                              ))
                            )}
                          </div>
                          <button
                            onClick={() => startEditing(phase)}
                            className="absolute right-0 bottom-0 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
                          >
                            Editar Detalhes
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  {/* Checklist Section */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-mono text-slate-500 tracking-wider uppercase font-bold">Checklist de Entrega & Validação</h4>
                    
                    <div className="space-y-1.5">
                      {phase.checklist.map((item) => (
                        <div 
                          key={item.id} 
                          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-all group shadow-sm"
                        >
                          <button
                            onClick={() => handleToggleChecklist(phase.number, item.id)}
                            className="flex items-start gap-3 flex-1 text-left"
                          >
                            <span className="shrink-0 pt-0.5">
                              {item.done ? (
                                <CheckSquare className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <Square className="h-4 w-4 text-slate-400 hover:text-slate-600" />
                              )}
                            </span>
                            <span className={`text-xs text-slate-700 leading-normal font-bold ${item.done ? 'line-through text-slate-400' : ''}`}>
                              {item.text}
                            </span>
                          </button>
                          <button
                            onClick={() => handleRemoveChecklistItem(phase.number, item.id)}
                            className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-all"
                            title="Excluir item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add checklist item */}
                    <form onSubmit={(e) => handleAddChecklistItem(phase.number, e)} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Adicionar tarefa prática ao checklist..."
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                      />
                      <button
                        type="submit"
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1 font-bold shadow-sm"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Adicionar
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
