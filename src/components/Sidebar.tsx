import React from 'react';
import { 
  LayoutDashboard, 
  Milestone, 
  CheckSquare, 
  Scale, 
  Lightbulb, 
  AlertTriangle, 
  Search, 
  Gem, 
  Users, 
  MessageSquareCode,
  Sparkles,
  Layers
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentPhase: number;
}

export default function Sidebar({ activeTab, setActiveTab, currentPhase }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, badge: 'Resumo' },
    { id: 'roadmap', name: 'Roadmap', icon: Milestone, badge: `Fase ${currentPhase}` },
    { id: 'tasks', name: 'Gestão de Tarefas', icon: CheckSquare },
    { id: 'decisions', name: 'Decisões', icon: Scale },
    { id: 'ideas', name: 'Banco de Ideias', icon: Lightbulb },
    { id: 'risks', name: 'Gestão de Riscos', icon: AlertTriangle },
    { id: 'research', name: 'Pesquisa', icon: Search },
    { id: 'product', name: 'Protótipos', icon: Gem },
    { id: 'meetings', name: 'Reuniões', icon: Users },
    { id: 'chat', name: 'Falar com o COO (IA)', icon: MessageSquareCode, highlight: true },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 text-slate-700 shadow-sm">
      <div className="p-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-600 to-indigo-500 p-2.5 rounded-xl text-white shadow-md shadow-indigo-500/10">
            <Gem className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 tracking-tight text-lg">Resin COO</h1>
            <p className="text-xs text-indigo-600 font-mono tracking-widest uppercase">Operating System</p>
          </div>
        </div>
        <div className="mt-4 bg-slate-50 rounded-xl p-2.5 border border-slate-200/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-600" />
            <span className="text-xs font-medium text-slate-500">Fase Atual</span>
          </div>
          <span className="bg-indigo-50 text-indigo-700 text-[10px] font-semibold px-2 py-0.5 rounded-lg border border-indigo-100">
            Fase {currentPhase}/8
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 scrollbar-thin">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                isActive 
                  ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-500/20 hover:bg-indigo-700' 
                  : item.highlight
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100/80'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : item.highlight ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </div>
              {item.badge && !isActive && (
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                  item.highlight 
                    ? 'bg-indigo-100 text-indigo-800' 
                    : 'bg-slate-100 text-slate-500'
                }`}>
                  {item.badge}
                </span>
              )}
              {item.highlight && !isActive && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600"></span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 bg-slate-50 text-center">
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 font-mono">
          <Sparkles className="h-3 w-3 text-indigo-600" />
          <span>Fase Zero &bull; Prototipagem</span>
        </div>
      </div>
    </aside>
  );
}
