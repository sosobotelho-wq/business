import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Sparkles, 
  Activity, 
  Scale, 
  CheckSquare, 
  AlertTriangle, 
  HelpCircle, 
  Layers, 
  Calendar,
  Eye,
  FileText,
  Clock,
  Loader2,
  RefreshCcw,
  Check
} from 'lucide-react';
import { Meeting, Decision, Task, Risk } from '../types';

interface MeetingsViewProps {
  meetings: Meeting[];
  setMeetings: React.Dispatch<React.SetStateAction<Meeting[]>>;
  setDecisions: React.Dispatch<React.SetStateAction<Decision[]>>;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  setRisks: React.Dispatch<React.SetStateAction<Risk[]>>;
}

export default function MeetingsView({
  meetings,
  setMeetings,
  setDecisions,
  setTasks,
  setRisks
}: MeetingsViewProps) {
  const [transcript, setTranscript] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Interactive parsed results from API, waiting for user validation to import
  const [parsedResult, setParsedResult] = useState<any | null>(null);
  const [activeParsedTab, setActiveParsedTab] = useState<'summary' | 'decisions' | 'tasks' | 'risks' | 'questions'>('summary');
  const [isSynced, setIsSynced] = useState(false);

  const [selectedMeetingHistory, setSelectedMeetingHistory] = useState<Meeting | null>(null);

  const handleGenerateAta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) return;

    setIsLoading(true);
    setError(null);
    setParsedResult(null);
    setIsSynced(false);

    try {
      const response = await fetch('/api/coo/meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Falha ao processar notas de reunião com o COO.');
      }

      const data = await response.json();
      setParsedResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro de conexão ou chave de API ausente. Verifique se configurou a GEMINI_API_KEY no menu de segredos.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncWithOS = () => {
    if (!parsedResult) return;

    const mTitle = meetingTitle.trim() || `Alinhamento Operacional - ${new Date().toLocaleDateString('pt-BR')}`;
    const dateStr = new Date().toLocaleDateString('pt-BR');

    // 1. Create a historical meeting document
    const newMeeting: Meeting = {
      id: 'meet_' + Date.now().toString(),
      date: dateStr,
      title: mTitle,
      summary: parsedResult.summary || 'Resumo não fornecido.',
      decisions: parsedResult.decisions || [],
      pendencies: parsedResult.pendencies || [],
      tasks: (parsedResult.tasks || []).map((t: any) => t.title),
      risks: (parsedResult.risks || []).map((r: any) => r.title),
      nextQuestions: parsedResult.nextQuestions || []
    };

    setMeetings(prev => [...prev, newMeeting]);

    // 2. Inject decisions into Decisions log
    if (parsedResult.decisions && parsedResult.decisions.length > 0) {
      const newDecisions: Decision[] = parsedResult.decisions.map((decStr: string, idx: number) => ({
        id: `dec_meet_${Date.now()}_${idx}`,
        date: dateStr,
        decision: decStr,
        motive: `Extraída automaticamente da reunião "${mTitle}"`,
        impact: 'Definido na ata de alinhamento',
        decider: 'Alinhamento de Equipe'
      }));
      setDecisions(prev => [...prev, ...newDecisions]);
    }

    // 3. Inject tasks into Tasks log
    if (parsedResult.tasks && parsedResult.tasks.length > 0) {
      const newTasks: Task[] = parsedResult.tasks.map((t: any, idx: number) => ({
        id: `task_meet_${Date.now()}_${idx}`,
        title: t.title,
        description: t.description || '',
        owner: t.owner || 'Não Definido',
        priority: (t.priority === 'Alta' || t.priority === 'Média' || t.priority === 'Baixa') ? t.priority : 'Média',
        deadline: t.deadline || 'A definir',
        dependencies: [],
        status: 'A Fazer',
        nextStep: t.nextStep || 'Iniciar planejamento da tarefa',
        createdAt: dateStr
      }));
      setTasks(prev => [...prev, ...newTasks]);
    }

    // 4. Inject risks into Risks log
    if (parsedResult.risks && parsedResult.risks.length > 0) {
      const newRisks: Risk[] = parsedResult.risks.map((r: any, idx: number) => ({
        id: `risk_meet_${Date.now()}_${idx}`,
        category: (r.category === 'Fornecedor' || r.category === 'Custo' || r.category === 'Prazo' || r.category === 'Tecnologia' || r.category === 'Qualidade' || r.category === 'Escalabilidade') ? r.category : 'Qualidade',
        title: r.title,
        probability: (r.probability === 'Alta' || r.probability === 'Média' || r.probability === 'Baixa') ? r.probability : 'Média',
        impact: (r.impact === 'Alto' || r.impact === 'Médio' || r.impact === 'Baixo') ? r.impact : 'Médio',
        mitigation: r.mitigation || 'Definir plano prático de mitigação'
      }));
      setRisks(prev => [...prev, ...newRisks]);
    }

    setIsSynced(true);
    setTranscript('');
    setMeetingTitle('');
    alert('Ata arquivada! Decisões, Tarefas e Riscos importados diretamente para o Sistema Operacional da empresa.');
  };

  const handleDeleteMeeting = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setMeetings(prev => prev.filter(m => m.id !== id));
    if (selectedMeetingHistory?.id === id) {
      setSelectedMeetingHistory(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            Gerador de Atas & Alinhamento
          </h2>
          <p className="text-xs text-slate-500">
            Cole as notas rápidas de conversas, áudios ou decisões e use a inteligência do COO para gerar resumos, tarefas e riscos sincronizados ao sistema.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Draft a new meeting minutes generator */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
            <h3 className="font-bold text-slate-900 text-sm tracking-tight flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              Sintetizar Notas de Reunião
            </h3>

            <form onSubmit={handleGenerateAta} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Título ou Assunto da Reunião</label>
                <input
                  type="text"
                  placeholder="Ex: Definição do Tipo de Resina e Fornecedor"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">Transcrição, Notas ou Chat da Equipe *</label>
                <textarea
                  required
                  placeholder="Cole aqui notas informais, tópicos decididos no WhatsApp ou ata bruta... Ex: 'Discutimos usar resina epóxi da Redelease. João vai testar a proporção 2:1 até terça-feira. Existe risco de dar bolhas se misturar rápido. Precisamos comprar copinhos de silicone.'"
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 resize-none font-sans"
                  rows={8}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !transcript.trim()}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-white" />
                    Extraindo Dados Operacionais...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Gerar Ata & Tarefas com IA
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="p-3 bg-red-50 border border-red-150 rounded-xl text-xs text-red-800 leading-relaxed space-y-1.5 shadow-sm font-semibold">
                <p className="font-bold text-red-955">Aviso do Servidor:</p>
                <p>{error}</p>
                <p className="text-[10px] text-red-500 font-mono font-bold">
                  Certifique-se de preencher a chave GEMINI_API_KEY no painel de Secrets nas configurações se ainda não o fez.
                </p>
              </div>
            )}
          </div>

          {/* Historical Meeting list */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 space-y-3 shadow-sm">
            <h3 className="font-bold text-slate-900 text-xs tracking-wider font-mono uppercase">Histórico de Atas de Reuniões</h3>
            
            <div className="space-y-2 max-h-[250px] overflow-y-auto scrollbar-thin">
              {meetings.length === 0 ? (
                <p className="text-[11px] text-slate-400 italic py-4 text-center font-bold">Nenhuma ata registrada no histórico.</p>
              ) : (
                meetings.slice().reverse().map((meet) => (
                  <div
                    key={meet.id}
                    onClick={() => setSelectedMeetingHistory(meet)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between group ${
                      selectedMeetingHistory?.id === meet.id
                        ? 'bg-indigo-50 border-indigo-250'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-1 min-w-0 pr-2">
                      <h4 className="text-xs font-bold text-slate-800 truncate">{meet.title}</h4>
                      <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-mono font-bold">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{meet.date}</span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => handleDeleteMeeting(meet.id, e)}
                      className="text-slate-400 hover:text-red-655 p-1 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                      title="Deletar ata"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Active view (either current parsed API result OR past meeting from history) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Case 1: Parsed results from current AI call */}
          {parsedResult && !isSynced && (
            <div className="bg-white border-2 border-indigo-655 rounded-3xl p-6 space-y-5 shadow-md">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-mono font-bold uppercase tracking-wider">
                    <Sparkles className="h-3.5 w-3.5" />
                    Extração Concluída com Sucesso!
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">Ata Estruturada pelo COO de IA</h3>
                </div>

                <button
                  onClick={handleSyncWithOS}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  Sincronizar com Sistema Operacional
                </button>
              </div>

              {/* Subtabs to inspect what AI generated */}
              <div className="flex border-b border-slate-100 overflow-x-auto scrollbar-thin">
                {([
                  { id: 'summary', name: 'Resumo & Pendências', icon: FileText },
                  { id: 'decisions', name: 'Decisões', icon: Scale },
                  { id: 'tasks', name: 'Tarefas Geradas', icon: CheckSquare },
                  { id: 'risks', name: 'Riscos Identificados', icon: AlertTriangle },
                  { id: 'questions', name: 'Próxima Pauta', icon: HelpCircle }
                ] as const).map((tab) => {
                  const TabIcon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveParsedTab(tab.id)}
                      className={`px-4 py-2 text-xs font-bold whitespace-nowrap border-b-2 transition-all flex items-center gap-1.5 ${
                        activeParsedTab === tab.id
                          ? 'border-indigo-650 text-indigo-650'
                          : 'border-transparent text-slate-500 hover:text-slate-850'
                      }`}
                    >
                      <TabIcon className="h-3.5 w-3.5" />
                      {tab.name}
                    </button>
                  );
                })}
              </div>

              {/* Tab Contents */}
              <div className="py-2 text-xs text-slate-700 leading-relaxed font-sans">
                
                {activeParsedTab === 'summary' && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Resumo Executivo</span>
                      <p className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-800 leading-relaxed text-sm italic font-semibold">
                        &ldquo;{parsedResult.summary}&rdquo;
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Pendências Mapeadas</span>
                      <div className="space-y-1.5">
                        {parsedResult.pendencies && parsedResult.pendencies.length > 0 ? (
                          parsedResult.pendencies.map((pend: string, pIdx: number) => (
                            <div key={pIdx} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-2 text-slate-850 font-semibold shadow-sm">
                              <div className="h-2 w-2 rounded-full bg-red-500 shrink-0" />
                              <span>{pend}</span>
                            </div>
                          ))
                        ) : (
                          <span className="text-slate-500 italic font-bold">Nenhuma pendência extraída.</span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeParsedTab === 'decisions' && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Decisões Tomadas a Registrar</span>
                    {parsedResult.decisions && parsedResult.decisions.length > 0 ? (
                      parsedResult.decisions.map((dec: string, dIdx: number) => (
                        <div key={dIdx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-start gap-3 text-slate-850 font-semibold shadow-sm">
                          <Scale className="h-4 w-4 text-indigo-650 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-slate-800 leading-normal">{dec}</p>
                            <p className="text-[10px] text-slate-450 font-mono mt-1 font-bold">Será adicionado ao histórico de decisões</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 italic py-4 font-bold">Nenhuma decisão expressa encontrada na nota.</p>
                    )}
                  </div>
                )}

                {activeParsedTab === 'tasks' && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Tarefas Operacionais para Lançamento</span>
                    {parsedResult.tasks && parsedResult.tasks.length > 0 ? (
                      parsedResult.tasks.map((task: any, tIdx: number) => (
                        <div key={tIdx} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 shadow-sm font-semibold text-slate-850">
                          <div className="flex justify-between items-center pb-1 border-b border-slate-150">
                            <h4 className="font-bold text-slate-800">{task.title}</h4>
                            <span className="text-[9px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">
                              {task.priority || 'Média'}
                            </span>
                          </div>
                          <p className="text-slate-600 leading-relaxed text-[11px] font-medium">{task.description}</p>
                          
                          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono pt-1 font-bold">
                            <span>Responsável: <strong className="text-slate-700">{task.owner || 'Não Definido'}</strong></span>
                            <span>Prazo: <strong className="text-slate-700">{task.deadline || '7 dias'}</strong></span>
                          </div>
                          
                          {task.nextStep && (
                            <div className="bg-white p-3 rounded-xl border border-slate-200 font-mono">
                              <span className="text-indigo-600 font-bold uppercase tracking-wider text-[8px] block">Primeiro Passo Imediato</span>
                              <span className="text-slate-650 italic font-semibold">{task.nextStep}</span>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 italic py-4 font-bold">Nenhuma tarefa operacional explícita para gerar.</p>
                    )}
                  </div>
                )}

                {activeParsedTab === 'risks' && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Riscos de Processo Detectados</span>
                    {parsedResult.risks && parsedResult.risks.length > 0 ? (
                      parsedResult.risks.map((risk: any, rIdx: number) => (
                        <div key={rIdx} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 shadow-sm">
                          <div className="flex justify-between items-center pb-1 border-b border-slate-150">
                            <span className="bg-slate-100 text-slate-600 font-mono text-[9px] px-2 py-0.5 rounded-lg border border-slate-200 font-bold">
                              {risk.category || 'Qualidade'}
                            </span>
                            <div className="flex gap-2 text-[9px] font-mono text-red-650 font-bold">
                              <span>Probabilidade: {risk.probability || 'Média'}</span>
                              <span>&bull;</span>
                              <span>Impacto: {risk.impact || 'Médio'}</span>
                            </div>
                          </div>
                          <h4 className="font-bold text-slate-800 text-xs">{risk.title}</h4>
                          <div className="bg-white p-3 rounded-xl border border-slate-200">
                            <span className="text-[8px] font-mono uppercase text-emerald-700 block font-bold">Plano de Mitigação</span>
                            <p className="text-[11px] text-slate-650 leading-normal font-semibold">{risk.mitigation}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 italic py-4 font-bold">Nenhum risco extraído a partir das notas.</p>
                    )}
                  </div>
                )}

                {activeParsedTab === 'questions' && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Tópicos para a Próxima Reunião</span>
                    {parsedResult.nextQuestions && parsedResult.nextQuestions.length > 0 ? (
                      parsedResult.nextQuestions.map((q: string, qIdx: number) => (
                        <div key={qIdx} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-start gap-2 text-slate-850 font-semibold shadow-sm">
                          <HelpCircle className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5" />
                          <span className="font-bold text-slate-800">{q}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500 italic py-4 font-bold">Nenhuma dúvida extra catalogada para a pauta posterior.</p>
                    )}
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Case 2: Selected Meeting History Details */}
          {selectedMeetingHistory ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6 shadow-sm">
              <div className="flex justify-between items-start pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1 font-bold">
                    <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                    Ata Registrada &bull; {selectedMeetingHistory.date}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base">{selectedMeetingHistory.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedMeetingHistory(null)}
                  className="text-xs text-slate-550 hover:text-slate-700 hover:bg-slate-100 bg-slate-50 border border-slate-200 rounded-xl font-bold px-3 py-1.5 cursor-pointer transition-all"
                >
                  Fechar
                </button>
              </div>

              <div className="space-y-5 text-xs text-slate-700 leading-relaxed font-sans">
                {/* Summary */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">Resumo Executivo</span>
                  <p className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-slate-850 italic leading-relaxed text-sm font-semibold">
                    &ldquo;{selectedMeetingHistory.summary}&rdquo;
                  </p>
                </div>

                {/* Grid layout for decisions, tasks, risks, questions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Decisions */}
                  <div className="space-y-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Scale className="h-4 w-4 text-emerald-600" />
                      Decisões Tomadas
                    </h4>
                    <div className="space-y-1.5">
                      {selectedMeetingHistory.decisions.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic font-bold">Nenhuma decisão registrada.</p>
                      ) : (
                        selectedMeetingHistory.decisions.map((dec, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-150/85 text-[11px] text-slate-700 leading-normal font-semibold shadow-sm">
                            <span className="text-emerald-500 font-bold shrink-0">&bull;</span>
                            <span>{dec}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Pendencies */}
                  <div className="space-y-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="text-[10px] font-mono text-red-750 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Activity className="h-4 w-4 text-red-650" />
                      Pendências Críticas
                    </h4>
                    <div className="space-y-1.5">
                      {selectedMeetingHistory.pendencies.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic font-bold">Nenhuma pendência crítica.</p>
                      ) : (
                        selectedMeetingHistory.pendencies.map((pend, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-150/85 text-[11px] text-slate-700 leading-normal font-semibold shadow-sm">
                            <span className="text-red-500 font-bold shrink-0">&bull;</span>
                            <span>{pend}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Tasks */}
                  <div className="space-y-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="text-[10px] font-mono text-amber-750 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <CheckSquare className="h-4 w-4 text-amber-600" />
                      Tarefas Criadas
                    </h4>
                    <div className="space-y-1.5">
                      {selectedMeetingHistory.tasks.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic font-bold">Nenhuma tarefa criada.</p>
                      ) : (
                        selectedMeetingHistory.tasks.map((task, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-150/85 text-[11px] text-slate-700 leading-normal font-semibold shadow-sm">
                            <span className="text-amber-500 font-bold shrink-0">&bull;</span>
                            <span>{task}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Next questions */}
                  <div className="space-y-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="text-[10px] font-mono text-indigo-600 font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <HelpCircle className="h-4 w-4 text-indigo-500" />
                      Pauta Próxima Reunião
                    </h4>
                    <div className="space-y-1.5">
                      {selectedMeetingHistory.nextQuestions.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic font-bold">Nenhuma pergunta futura cadastrada.</p>
                      ) : (
                        selectedMeetingHistory.nextQuestions.map((q, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-150/85 text-[11px] text-slate-700 leading-normal font-semibold shadow-sm">
                            <span className="text-indigo-500 font-bold shrink-0">&bull;</span>
                            <span>{q}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Idle Screen when no historical meeting is selected or no parsed API results are shown */
            !parsedResult && (
              <div className="bg-white border border-dashed border-slate-200 rounded-3xl py-32 text-center px-4 flex flex-col items-center justify-center space-y-4 shadow-sm">
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-full text-slate-400 shadow-inner">
                  <Users className="h-8 w-8" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <h4 className="font-bold text-slate-800 text-sm">Visualizar Detalhes da Reunião</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-semibold">
                    Escreva as notas ao lado e gere uma ata estruturada por inteligência artificial, ou selecione uma ata do histórico para visualizar seu conteúdo consolidado.
                  </p>
                </div>
              </div>
            )
          )}
        </div>

      </div>
    </div>
  );
}
