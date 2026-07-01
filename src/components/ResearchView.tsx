import React, { useState } from 'react';
import { 
  Search, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Bookmark, 
  BookOpen, 
  User, 
  Tag,
  Clock
} from 'lucide-react';
import { ResearchItem } from '../types';

interface ResearchViewProps {
  research: ResearchItem[];
  setResearch: React.Dispatch<React.SetStateAction<ResearchItem[]>>;
}

export default function ResearchView({ research, setResearch }: ResearchViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Todas');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ResearchItem['category']>('Resinas');
  const [author, setAuthor] = useState('');
  const [linksText, setLinksText] = useState('');

  const categories: ResearchItem['category'][] = [
    'Materiais', 'Resinas', 'Impressoras', 'Modeladores', 'Fornecedores', 'Banhos', 'Embalagens', 'Custos', 'Concorrentes'
  ];

  const handleAddResearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const newResearch: ResearchItem = {
      id: 'res_' + Date.now().toString(),
      category,
      title: title.trim(),
      content: content.trim(),
      author: author.trim() || 'COO de IA',
      links: linksText.split(',').map(l => l.trim()).filter(Boolean),
      updatedAt: new Date().toLocaleDateString('pt-BR')
    };

    setResearch(prev => [...prev, newResearch]);
    setTitle('');
    setContent('');
    setCategory('Resinas');
    setAuthor('');
    setLinksText('');
  };

  const handleDeleteResearch = (id: string) => {
    setResearch(prev => prev.filter(r => r.id !== id));
  };

  const filteredResearch = activeCategory === 'Todas'
    ? research
    : research.filter(r => r.category === activeCategory);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Hub de Pesquisa & Biblioteca Técnica
          </h2>
          <p className="text-xs text-slate-500">
            Armazene e catalogue as descobertas sobre resinas, impressoras LCD/SLA, modelagem 3D, fornecedores de banhos galvânicos e custos.
          </p>
        </div>
      </div>

      {/* Grid: Form vs Notes list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Form Column */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 h-fit space-y-4 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
            <Plus className="h-4 w-4 text-indigo-600" />
            Adicionar Registro de Pesquisa
          </h3>

          <form onSubmit={handleAddResearch} className="space-y-4">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Título da Descoberta *</label>
              <input
                type="text"
                required
                placeholder="Ex: Comparação Epóxi Rígida vs Resina UV"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ResearchItem['category'])}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Content */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Notas Técnicas / Conteúdo *</label>
              <textarea
                required
                placeholder="Descreva as especificações, fornecedores envolvidos, preços, prós e contras e outras descobertas práticas..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                rows={5}
              />
            </div>

            {/* Author */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Pesquisado por</label>
              <input
                type="text"
                placeholder="Ex: Sócio Técnico, COO"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            {/* Links */}
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Links de Referência (separados por vírgula)</label>
              <input
                type="text"
                placeholder="Ex: redelease.com.br, elegoo.com"
                value={linksText}
                onChange={(e) => setLinksText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Bookmark className="h-4 w-4" />
              Salvar em Pesquisa
            </button>
          </form>
        </div>

        {/* List Column */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Quick tabs filters */}
          <div className="bg-white border border-slate-200 rounded-3xl p-3 flex items-center gap-2 overflow-x-auto scrollbar-thin shadow-sm">
            <button
              onClick={() => setActiveCategory('Todas')}
              className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'Todas' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-550 hover:text-slate-850 hover:bg-slate-100'
              }`}
            >
              Todas
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-550 hover:text-slate-850 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Research Catalog */}
          <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredResearch.length === 0 ? (
              <div className="text-center py-20 bg-white border border-dashed border-slate-200 rounded-3xl shadow-sm">
                <p className="text-xs text-slate-400 font-bold">Nenhum registro técnico cadastrado nesta categoria.</p>
              </div>
            ) : (
              filteredResearch.slice().reverse().map((res) => (
                <div 
                  key={res.id} 
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-3xl p-5 space-y-4 transition-all group shadow-sm"
                >
                  {/* Header */}
                  <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="bg-slate-50 border border-slate-200 text-slate-550 text-[10px] px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1">
                        <Tag className="h-3 w-3 text-indigo-600" />
                        {res.category}
                      </span>
                      <span className="text-slate-300">&bull;</span>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono font-bold">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Atualizado: {res.updatedAt}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteResearch(res.id)}
                      className="text-slate-400 hover:text-red-655 p-1 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all shrink-0 cursor-pointer"
                      title="Excluir notas"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-sm text-slate-850 group-hover:text-indigo-600 transition-colors">
                      {res.title}
                    </h4>
                    <p className="text-xs text-slate-650 leading-relaxed font-medium whitespace-pre-line">
                      {res.content}
                    </p>
                  </div>

                  {/* Footer links & Author info */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-[10px] text-slate-500 font-bold">
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>Pesquisador: <strong className="text-slate-700 font-semibold">{res.author}</strong></span>
                    </div>

                    {res.links.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-400 font-mono">Links:</span>
                        {res.links.map((link, idx) => (
                          <a 
                            key={idx} 
                            href={link.startsWith('http') ? link : `https://${link}`} 
                            target="_blank" 
                            referrerPolicy="no-referrer"
                            rel="noreferrer"
                            className="text-indigo-600 hover:text-indigo-750 hover:underline flex items-center gap-0.5 font-bold"
                          >
                            {link}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        ))}
                      </div>
                    )}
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
