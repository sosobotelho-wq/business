import React, { useState } from 'react';
import { 
  Lightbulb, 
  Plus, 
  ThumbsUp, 
  Tag, 
  Trash2, 
  Search,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { Idea } from '../types';

interface IdeasViewProps {
  ideas: Idea[];
  setIdeas: React.Dispatch<React.SetStateAction<Idea[]>>;
}

export default function IdeasView({ ideas, setIdeas }: IdeasViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Idea['category']>('Produto');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('Todas');

  const categories: Idea['category'][] = [
    'Produto', 
    'Marca', 
    'Materiais', 
    'Coleções', 
    'Marketing', 
    'Conteúdo', 
    'Fornecedores', 
    'Experiência', 
    'Packaging', 
    'Eventos'
  ];

  const handleAddIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newIdea: Idea = {
      id: 'idea_' + Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      category,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      votes: 1
    };

    setIdeas(prev => [...prev, newIdea]);
    setTitle('');
    setDescription('');
    setCategory('Produto');
  };

  const handleVote = (id: string) => {
    setIdeas(prev => prev.map(idea => 
      idea.id === id ? { ...idea, votes: idea.votes + 1 } : idea
    ));
  };

  const handleDeleteIdea = (id: string) => {
    setIdeas(prev => prev.filter(idea => idea.id !== id));
  };

  const filteredIdeas = activeCategoryFilter === 'Todas' 
    ? ideas 
    : ideas.filter(idea => idea.category === activeCategoryFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-indigo-600 animate-pulse" />
            Banco de Ideias Coletivo
          </h2>
          <p className="text-xs text-slate-500">
            Espaço criativo livre. Ideias comerciais, insights de marketing e referências que NÃO são tarefas ainda.
          </p>
        </div>
      </div>

      {/* Grid: Add form vs list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Column */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 h-fit space-y-4 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
            <Plus className="h-4 w-4 text-indigo-600" />
            Adicionar à Incubadora
          </h3>

          <form onSubmit={handleAddIdea} className="space-y-4">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Título da Ideia *</label>
              <input
                type="text"
                required
                placeholder="Ex: Anéis com flores secas encapsuladas"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Categoria da Ideia</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Idea['category'])}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Detalhamento ou Insights</label>
              <textarea
                placeholder="Adicione referências, esboços, links ou justificativas sobre essa oportunidade..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                rows={4}
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Lightbulb className="h-4 w-4" />
              Incubar Ideia
            </button>
          </form>
        </div>

        {/* List Column */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Quick category filter selector */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center gap-2 overflow-x-auto scrollbar-thin shadow-sm">
            <button
              onClick={() => setActiveCategoryFilter('Todas')}
              className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 ${
                activeCategoryFilter === 'Todas' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              Todas
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategoryFilter(cat)}
                className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 ${
                  activeCategoryFilter === cat ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-50 text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Ideas List Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredIdeas.length === 0 ? (
              <div className="col-span-1 md:col-span-2 text-center py-20 bg-white border border-dashed border-slate-200 rounded-3xl">
                <p className="text-xs text-slate-500 font-bold">Nenhuma ideia encontrada nesta categoria. Incube uma ideia ao lado!</p>
              </div>
            ) : (
              filteredIdeas.slice().reverse().map((idea) => (
                <div 
                  key={idea.id} 
                  className="bg-white border border-slate-200 hover:border-slate-350 rounded-3xl p-5 flex flex-col justify-between space-y-4 transition-all group shadow-sm"
                >
                  <div className="space-y-2.5">
                    {/* Header metadata */}
                    <div className="flex justify-between items-center">
                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-2.5 py-0.5 rounded-xl font-mono font-bold flex items-center gap-1">
                        <Tag className="h-3 w-3 text-indigo-600" />
                        {idea.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">
                        {idea.createdAt}
                      </span>
                    </div>

                    {/* Title & Desc */}
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                        {idea.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                        {idea.description || 'Nenhum detalhamento adicionado.'}
                      </p>
                    </div>
                  </div>

                  {/* Actions row */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <button
                      onClick={() => handleVote(idea.id)}
                      className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-indigo-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-indigo-100 hover:bg-indigo-50/50 transition-all"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>Curtir / Validar ({idea.votes})</span>
                    </button>

                    <button
                      onClick={() => handleDeleteIdea(idea.id)}
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
                      title="Deletar ideia"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
