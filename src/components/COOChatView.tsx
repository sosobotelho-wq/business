import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquareCode, 
  Send, 
  Sparkles, 
  Loader2, 
  Clock, 
  HelpCircle, 
  ArrowRight,
  ShieldAlert,
  Sliders,
  AlertCircle
} from 'lucide-react';
import { CompanyState } from '../types';

interface COOChatViewProps {
  companyState: CompanyState;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function COOChatView({ companyState }: COOChatViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Olá! Eu sou o seu **Chief Operating Officer (COO)** de Inteligência Artificial. 

Minha missão aqui é organizar a nossa startup de joias em resina, garantir que os protótipos tenham qualidade impecável e estruturar cada fase operacional de forma ultra pragmática. Eu **não** crio discursos de marketing. Meu foco é processos, prazos, fornecedores, engenharia das peças e mitigação de riscos.

Como estamos na **Fase ${companyState.currentPhase}**, o que você gostaria de estruturar hoje?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const presets = [
    { label: 'Sugerir Fornecedores de Resina', prompt: 'Quais os melhores fornecedores de resina epóxi de alta espessura e resina UV no mercado nacional? Faça um comparativo de preços e prazos práticos.' },
    { label: 'Checklist de Moldes de Silicone', prompt: 'Qual o checklist técnico para encomendar ou fabricar moldes de silicone sob medida para nossas peças de joias em resina?' },
    { label: 'Riscos de Cura UV e Bolhas', prompt: 'Quais os principais riscos técnicos de bolhas e rachaduras na cura UV das peças de resina? Como estruturar uma mitigação prática no laboratório?' },
    { label: 'Definir Próximos Passos de Testes', prompt: 'Considerando nossa fase de prototipagem, quais os 5 testes físicos indispensáveis que devemos realizar com as peças de joias antes de produzir a coleção comercial?' }
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', content: textToSend.trim() };
    const updatedMessages = [...messages, userMsg];
    
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/coo/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages,
          companyState
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Falha ao conversar com o COO de IA.');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro de conexão ou chave de API ausente. Verifique se configurou a GEMINI_API_KEY no menu de segredos.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-h-[850px] bg-white border border-slate-200 rounded-3xl overflow-hidden relative shadow-sm">
      {/* Chat Header */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100 text-indigo-600 shadow-inner">
            <MessageSquareCode className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 tracking-tight text-sm">Painel do Chief Operating Officer (COO)</h2>
            <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              IA Ativa &bull; Pragmática &bull; Foco em Execução
            </p>
          </div>
        </div>
        
        <div className="text-[10px] text-slate-650 font-mono bg-slate-50 border border-slate-150 px-3 py-1.5 rounded-xl">
          Fase Ativa: <span className="text-indigo-650 font-bold">Fase {companyState.currentPhase}</span>
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 scrollbar-thin bg-slate-50/20">
        {messages.map((msg, idx) => {
          const isAi = msg.role === 'assistant';
          return (
            <div 
              key={idx} 
              className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}
            >
              <div className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed font-sans border transition-all ${
                isAi 
                  ? 'bg-white text-slate-800 border-slate-200 rounded-tl-none shadow-sm' 
                  : 'bg-indigo-600 text-white border-indigo-500 rounded-tr-none font-bold shadow-md shadow-indigo-600/5'
              }`}>
                {/* Message Header Name */}
                <div className="text-[9px] font-mono opacity-60 uppercase tracking-wider mb-1.5 flex items-center gap-1 font-bold">
                  <span>{isAi ? 'Chief Operating Officer (COO)' : 'Fundador'}</span>
                </div>
                
                {/* Content text */}
                <div className="whitespace-pre-wrap font-sans space-y-1.5 leading-relaxed text-[12px] break-words font-medium">
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 flex items-center gap-2 shadow-sm">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
              <span className="text-xs text-slate-500 font-mono font-bold">COO está planejando a tática...</span>
            </div>
          </div>
        )}

        {/* Error Notification */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-150 rounded-2xl text-xs text-red-800 leading-relaxed max-w-lg mx-auto flex gap-2 shadow-sm">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-500" />
            <div className="space-y-1 font-medium">
              <p className="font-bold">Erro Operacional:</p>
              <p>{error}</p>
              <p className="text-[10px] text-red-500 font-mono font-bold">
                Por favor, acesse o painel **Settings &gt; Secrets** no AI Studio para configurar sua GEMINI_API_KEY.
              </p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset prompt triggers */}
      {messages.length === 1 && !isLoading && (
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 shrink-0 space-y-2">
          <span className="text-[10px] font-mono text-slate-400 uppercase block tracking-wider font-bold">Sugestões de Execução Pragmática</span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {presets.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p.prompt)}
                className="text-left text-[11px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 p-2.5 rounded-xl transition-all flex items-center justify-between group shadow-sm font-bold cursor-pointer"
              >
                <span className="truncate pr-2">{p.label}</span>
                <ArrowRight className="h-3.5 w-3.5 text-indigo-600 shrink-0 opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <div className="p-4 bg-white border-t border-slate-100 shrink-0">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            disabled={isLoading}
            placeholder="Digite sua dúvida ou instrução operacional para o COO de IA..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 text-white disabled:text-slate-400 p-3 rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer shadow-md shadow-indigo-600/10"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
        <p className="text-[9px] text-slate-400 text-center mt-2 leading-relaxed">
          O COO de IA baseia suas diretrizes no plano de mitigação de riscos, histórico decisório e na atual **Fase {companyState.currentPhase}** da startup.
        </p>
      </div>
    </div>
  );
}
