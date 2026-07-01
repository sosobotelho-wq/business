import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Plus, 
  Trash2, 
  ShieldAlert, 
  CheckCircle,
  HelpCircle,
  Tag,
  Gauge
} from 'lucide-react';
import { Risk } from '../types';

interface RisksViewProps {
  risks: Risk[];
  setRisks: React.Dispatch<React.SetStateAction<Risk[]>>;
}

export default function RisksView({ risks, setRisks }: RisksViewProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Risk['category']>('Fornecedor');
  const [probability, setProbability] = useState<Risk['probability']>('Média');
  const [impact, setImpact] = useState<Risk['impact']>('Médio');
  const [mitigation, setMitigation] = useState('');

  const categories: Risk['category'][] = ['Fornecedor', 'Custo', 'Prazo', 'Tecnologia', 'Qualidade', 'Escalabilidade'];

  const handleAddRisk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !mitigation.trim()) return;

    const newRisk: Risk = {
      id: 'risk_' + Date.now().toString(),
      category,
      title: title.trim(),
      probability,
      impact,
      mitigation: mitigation.trim()
    };

    setRisks(prev => [...prev, newRisk]);
    setTitle('');
    setMitigation('');
    setCategory('Fornecedor');
    setProbability('Média');
    setImpact('Médio');
  };

  const handleDeleteRisk = (id: string) => {
    setRisks(prev => prev.filter(r => r.id !== id));
  };

  const getSeverity = (p: Risk['probability'], i: Risk['impact']) => {
    if (p === 'Alta' && i === 'Alto') return { label: 'CRÍTICO', style: 'bg-red-50 text-red-700 border-red-200 animate-pulse', border: 'border-red-300 shadow-md shadow-red-500/5' };
    if (p === 'Alta' || i === 'Alto') return { label: 'ALTO', style: 'bg-amber-50 text-amber-700 border-amber-200 font-bold', border: 'border-amber-200' };
    if (p === 'Baixa' && i === 'Baixo') return { label: 'MÍNIMO', style: 'bg-slate-100 text-slate-600 border border-slate-200', border: 'border-slate-200' };
    return { label: 'MÉDIO', style: 'bg-sky-50 text-sky-700 border-sky-200 font-bold', border: 'border-slate-200' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-indigo-600" />
            Matriz de Gestão de Riscos Operacionais
          </h2>
          <p className="text-xs text-slate-500">
            Mapeie e mitigue vulnerabilidades em fornecedores, custos, prazos, tecnologia de cura da resina, qualidade e gargalos de escalabilidade.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Register new Risk */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 h-fit space-y-4 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
            <Plus className="h-4 w-4 text-indigo-600" />
            Cadastrar Vulnerabilidade
          </h3>

          <form onSubmit={handleAddRisk} className="space-y-4">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Descrição do Risco *</label>
              <input
                type="text"
                required
                placeholder="Ex: Amarelamento da resina epóxi após exposição solar"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Categoria do Risco</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Risk['category'])}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Grid for Probability and Impact */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Probabilidade</label>
                <select
                  value={probability}
                  onChange={(e) => setProbability(e.target.value as Risk['probability'])}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                >
                  <option value="Alta">Alta</option>
                  <option value="Média">Média</option>
                  <option value="Baixa">Baixa</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Impacto</label>
                <select
                  value={impact}
                  onChange={(e) => setImpact(e.target.value as Risk['impact'])}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
                >
                  <option value="Alto">Alto</option>
                  <option value="Médio">Médio</option>
                  <option value="Baixo">Baixo</option>
                </select>
              </div>
            </div>

            {/* Mitigation Plan */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-indigo-600 uppercase tracking-wider block font-bold">Plano de Mitigação Prático *</label>
              <textarea
                required
                placeholder="Ex: Realizar testes rápidos em cabine caseira de UV por 72h. Usar resina com proteção HALS."
                value={mitigation}
                onChange={(e) => setMitigation(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                rows={4}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="h-4 w-4" />
              Mapear Risco & Mitigar
            </button>
          </form>
        </div>

        {/* Right Side: Active Risks List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl px-5 py-3 shadow-sm">
            <span className="text-xs font-mono text-slate-600 font-bold">Total de ameaças mapeadas: {risks.length}</span>
            <span className="text-xs text-slate-500 font-medium">Gravidade ponderada automaticamente</span>
          </div>

          <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-thin">
            {risks.length === 0 ? (
              <div className="text-center py-20 bg-white border border-dashed border-slate-200 rounded-3xl">
                <p className="text-xs text-slate-500 font-bold">Parabéns! Nenhum risco mapeado até o momento. Operação segura.</p>
              </div>
            ) : (
              risks.map((risk) => {
                const severity = getSeverity(risk.probability, risk.impact);
                return (
                  <div 
                    key={risk.id}
                    className={`bg-white border hover:border-slate-300 rounded-3xl p-5 space-y-4 transition-all group shadow-sm ${severity.border}`}
                  >
                    {/* Header metadata */}
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-2.5 py-0.5 rounded-xl font-mono font-bold flex items-center gap-1">
                          <Tag className="h-3 w-3 text-indigo-600" />
                          {risk.category}
                        </span>
                        
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-xl border ${severity.style}`}>
                          RISCO {severity.label}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeleteRisk(risk.id)}
                        className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                        title="Deletar risco"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                        {risk.title}
                      </h4>
                      
                      <div className="flex gap-4 pt-1 text-[11px] text-slate-550">
                        <span className="flex items-center gap-1">
                          <Gauge className="h-3.5 w-3.5 text-slate-400" />
                          Probabilidade: <strong className="text-slate-700 font-bold">{risk.probability}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5 text-slate-400" />
                          Impacto: <strong className="text-slate-700 font-bold">{risk.impact}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Mitigation plan card */}
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1.5">
                      <span className="text-[10px] font-mono text-emerald-700 font-bold block uppercase tracking-wider">Plano de Mitigação Prático</span>
                      <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                        {risk.mitigation}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
