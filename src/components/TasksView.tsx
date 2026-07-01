import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  User, 
  AlertCircle, 
  Trash2, 
  X,
  Play,
  ArrowRight,
  Filter,
  Check,
  Briefcase
} from 'lucide-react';
import { Task, Priority, TaskStatus } from '../types';

interface TasksViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export default function TasksView({ tasks, setTasks }: TasksViewProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [isAddOpen, setIsAddOpen] = useState(false);
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState('');
  const [priority, setPriority] = useState<Priority>('Média');
  const [deadline, setDeadline] = useState('');
  const [dependencyText, setDependencyText] = useState('');
  const [status, setStatus] = useState<TaskStatus>('A Fazer');
  const [nextStep, setNextStep] = useState('');

  // Filtering states
  const [ownerFilter, setOwnerFilter] = useState('Todos');
  const [priorityFilter, setPriorityFilter] = useState('Todas');

  const owners = ['Todos', ...Array.from(new Set(tasks.map(t => t.owner).filter(Boolean)))];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: Task = {
      id: 'task_' + Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      owner: owner.trim() || 'Sem Responsável',
      priority,
      deadline: deadline.trim() || 'A definir',
      dependencies: dependencyText.split(',').map(d => d.trim()).filter(Boolean),
      status,
      nextStep: nextStep.trim() || 'Definir primeiro passo',
      createdAt: new Date().toLocaleDateString('pt-BR')
    };

    setTasks(prev => [...prev, newTask]);
    
    // Reset Form
    setTitle('');
    setDescription('');
    setOwner('');
    setPriority('Média');
    setDeadline('');
    setDependencyText('');
    setStatus('A Fazer');
    setNextStep('');
    setIsAddOpen(false);
  };

  const handleUpdateStatus = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'Alta':
        return 'text-red-700 bg-red-50 border-red-100';
      case 'Média':
        return 'text-amber-700 bg-amber-50 border-amber-100';
      default:
        return 'text-indigo-700 bg-indigo-50 border-indigo-100';
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const ownerMatch = ownerFilter === 'Todos' || task.owner === ownerFilter;
    const priorityMatch = priorityFilter === 'Todas' || task.priority === priorityFilter;
    return ownerMatch && priorityMatch;
  });

  const columns: { title: TaskStatus; style: string; textStyle: string }[] = [
    { title: 'A Fazer', style: 'bg-slate-50/50 border-slate-200', textStyle: 'text-slate-500' },
    { title: 'Em Progresso', style: 'bg-amber-50/30 border-amber-100', textStyle: 'text-amber-600' },
    { title: 'Em Revisão', style: 'bg-indigo-50/30 border-indigo-100', textStyle: 'text-indigo-600' },
    { title: 'Concluída', style: 'bg-emerald-50/30 border-emerald-100', textStyle: 'text-emerald-600' }
  ];

  return (
    <div className="space-y-6">
      {/* Title & Filter bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-indigo-600" />
            Quadro de Tarefas Operacionais
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhe o andamento das tarefas e execute com foco na qualidade do protótipo final.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Toggle buttons */}
          <div className="bg-slate-100 p-1 rounded-xl border border-slate-200 flex items-center shrink-0 shadow-sm">
            <button
              onClick={() => setViewMode('kanban')}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${
                viewMode === 'kanban' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`text-xs px-3 py-1.5 rounded-lg font-bold transition-all ${
                viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Lista Detalhada
            </button>
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/15 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nova Tarefa
          </button>
        </div>
      </div>

      {/* Filter Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5 flex flex-wrap items-center gap-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
          <Filter className="h-3.5 w-3.5 text-slate-400" />
          <span>Filtros Operacionais:</span>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-bold">Responsável:</span>
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-slate-700 focus:outline-none focus:border-indigo-600 text-xs font-bold"
            >
              {owners.map(o => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-bold">Prioridade:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1 text-slate-700 focus:outline-none focus:border-indigo-600 text-xs font-bold"
            >
              <option value="Todas">Todas</option>
              <option value="Alta">Alta</option>
              <option value="Média">Média</option>
              <option value="Baixa">Baixa</option>
            </select>
          </div>
        </div>
      </div>

      {/* Kanban Board Layout */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-full items-start">
          {columns.map((col) => {
            const columnTasks = filteredTasks.filter(t => t.status === col.title);
            
            return (
              <div 
                key={col.title} 
                className={`border rounded-3xl p-4 flex flex-col min-h-[500px] h-full ${col.style} shadow-sm`}
              >
                {/* Column Title */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4 shrink-0">
                  <span className="font-bold text-sm text-slate-700">{col.title}</span>
                  <span className="bg-white border border-slate-200 text-slate-500 text-xs px-2 py-0.5 rounded-full font-mono font-bold shadow-sm">
                    {columnTasks.length}
                  </span>
                </div>

                {/* Task Cards inside Column */}
                <div className="flex-1 space-y-3 overflow-y-auto scrollbar-thin">
                  {columnTasks.length === 0 ? (
                    <div className="h-32 rounded-2xl border border-dashed border-slate-200/80 flex items-center justify-center text-center p-4">
                      <p className="text-[11px] text-slate-400 font-mono font-bold">Nenhuma tarefa nesta fase</p>
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <div 
                        key={task.id}
                        className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 space-y-3.5 transition-all group shadow-sm"
                      >
                        {/* Priority & Delete row */}
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          <button
                            onClick={() => handleDeleteTask(task.id)}
                            className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                            title="Deletar tarefa"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Title & Desc */}
                        <div className="space-y-1">
                          <h4 className="font-bold text-xs text-slate-800 group-hover:text-indigo-600 transition-colors leading-relaxed">
                            {task.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                            {task.description}
                          </p>
                        </div>

                        {/* Owner & Date */}
                        <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-100 text-[10px] text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-slate-400" />
                            <span className="font-bold text-slate-600">{task.owner}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span className="font-mono text-slate-500 font-bold">Prazo: {task.deadline}</span>
                          </div>
                        </div>

                        {/* Next step highlight */}
                        <div className="bg-indigo-50/55 rounded-xl p-2.5 text-[10px] leading-relaxed border border-indigo-100/40">
                          <span className="text-[9px] font-mono text-indigo-600 block uppercase font-bold tracking-wider">Próximo Passo</span>
                          <p className="text-slate-700 font-bold italic">{task.nextStep}</p>
                        </div>

                        {/* Quick state switcher */}
                        <div className="flex items-center gap-1 pt-1 justify-end">
                          {col.title !== 'A Fazer' && (
                            <button
                              onClick={() => {
                                const prevs: TaskStatus[] = ['A Fazer', 'Em Progresso', 'Em Revisão', 'Concluída'];
                                const currIdx = prevs.indexOf(task.status);
                                if (currIdx > 0) handleUpdateStatus(task.id, prevs[currIdx - 1]);
                              }}
                              className="text-[9px] font-bold text-slate-500 hover:text-slate-700 border border-slate-200 hover:bg-slate-50 px-1.5 py-0.5 rounded-lg font-mono"
                            >
                              &larr; Voltar
                            </button>
                          )}
                          {col.title !== 'Concluída' && (
                            <button
                              onClick={() => {
                                const nexts: TaskStatus[] = ['A Fazer', 'Em Progresso', 'Em Revisão', 'Concluída'];
                                const currIdx = nexts.indexOf(task.status);
                                if (currIdx < 3) handleUpdateStatus(task.id, nexts[currIdx + 1]);
                              }}
                              className="text-[9px] font-bold text-indigo-600 hover:text-indigo-700 border border-indigo-100 hover:bg-indigo-50 px-1.5 py-0.5 rounded-lg font-mono flex items-center gap-0.5"
                            >
                              Avançar &rarr;
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Detailed List Layout */
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3 px-4">Tarefa</th>
                  <th className="py-3 px-4">Responsável</th>
                  <th className="py-3 px-4">Prioridade</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Prazo</th>
                  <th className="py-3 px-4">Dependências</th>
                  <th className="py-3 px-4">Próximo Passo</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-slate-400 font-mono font-bold">
                      Nenhuma tarefa cadastrada ou correspondente aos filtros.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800">{task.title}</p>
                          <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">{task.description}</p>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-700">
                        <div className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" />
                          {task.owner}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={task.status}
                          onChange={(e) => handleUpdateStatus(task.id, e.target.value as TaskStatus)}
                          className="bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-2.5 py-1 focus:outline-none focus:border-indigo-600 font-mono text-[10px] font-bold"
                        >
                          <option value="A Fazer">A Fazer</option>
                          <option value="Em Progresso">Em Progresso</option>
                          <option value="Em Revisão">Em Revisão</option>
                          <option value="Concluída">Concluída</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[10px] text-slate-500 font-bold">{task.deadline}</td>
                      <td className="py-3.5 px-4 max-w-[150px] truncate">
                        {task.dependencies.length === 0 ? (
                          <span className="text-slate-400 italic">Sem dependências</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                             {task.dependencies.map((dep, dIdx) => (
                               <span key={dIdx} className="bg-slate-50 text-slate-500 border border-slate-200 text-[9px] font-mono px-1.5 py-0.5 rounded-lg font-bold">
                                 {dep}
                               </span>
                             ))}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-indigo-600 italic max-w-xs truncate">{task.nextStep}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 transition-all inline-flex border border-transparent hover:border-slate-100"
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Task Modal Backdrop */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          {/* Modal Container */}
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg shadow-2xl p-6 relative overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 shrink-0">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-base">Nova Tarefa Operacional</h3>
              </div>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-50 rounded-lg transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable form) */}
            <form onSubmit={handleAddTask} className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin">
              
              {/* Title */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Título da Tarefa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Cotar fornecedores de Resina Epóxi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Descrição Detalhada</label>
                <textarea
                  placeholder="Detalhamento operacional da tarefa..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none"
                  rows={3}
                />
              </div>

              {/* Grid 2x2 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Responsável</label>
                  <input
                    type="text"
                    placeholder="Ex: Sócio Técnico, COO"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Prazo Estimado</label>
                  <input
                    type="text"
                    placeholder="Ex: 5 dias, 12/07"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              {/* Priority & Status */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Prioridade</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 font-bold"
                  >
                    <option value="Alta">Alta</option>
                    <option value="Média">Média</option>
                    <option value="Baixa">Baixa</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Status Inicial</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-indigo-600 font-bold"
                  >
                    <option value="A Fazer">A Fazer</option>
                    <option value="Em Progresso">Em Progresso</option>
                    <option value="Em Revisão">Em Revisão</option>
                    <option value="Concluída">Concluída</option>
                  </select>
                </div>
              </div>

              {/* Dependencies */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">Dependências (separadas por vírgula)</label>
                <input
                  type="text"
                  placeholder="Ex: Compra de Resina, Validação do Molde"
                  value={dependencyText}
                  onChange={(e) => setDependencyText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                />
              </div>

              {/* Next Step */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-indigo-600 uppercase tracking-wider block font-bold">Próximo Passo Imediato *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Acessar site da Redelease e colocar resina 2004 no carrinho"
                  value={nextStep}
                  onChange={(e) => setNextStep(e.target.value)}
                  className="w-full bg-slate-50 border border-indigo-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md"
                >
                  Criar Tarefa
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
