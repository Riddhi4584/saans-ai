import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  User, 
  BookOpen, 
  ExternalLink, 
  RefreshCw,
  ShieldAlert
} from 'lucide-react';
import { ChatMessage } from '../../types';
import { api } from '../../services/api';

interface ChatAssistantProps {
  locationName: string;
  currentAqi?: number;
  pm25?: number;
}

const QUICK_PROMPTS = [
  "Is it safe to go jogging outdoors today?",
  "How can I improve my home's indoor air quality?",
  "Do snake plants or houseplants clean winter smog?",
  "How can I reduce pollution exposure during my daily commute?",
  "What should my family do during severe winter smog?",
  "How much CO2 and PM2.5 do I save by taking the Metro?"
];

export const ChatAssistant: React.FC<ChatAssistantProps> = ({
  locationName,
  currentAqi,
  pm25,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: `Hello! I am SAANS AI, your environmental intelligence assistant. I am grounded in verified public health standards from the WHO, US EPA, CPCB India, and peer-reviewed exposure research.

Currently monitoring **${locationName}** (AQI: ${currentAqi || 'Live'} | PM2.5: ${pm25 ? `${pm25} µg/m³` : 'Active'}). How can I help you protect your family or plan low-emission routines today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (messageText: string) => {
    const text = messageText.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await api.queryChat(text, locationName, currentAqi, pm25);
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: res.reply,
        citations: res.grounded_citations,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        role: 'assistant',
        content: `I encountered an issue processing your query: ${err.message || 'Network error'}. Please try asking again.`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="panel-assistant" role="tabpanel" aria-labelledby="tab-assistant">
      {/* Title Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Bot className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white tracking-tight">GenAI Conversational Assistant</h1>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-700">
                Grounded RAG
              </span>
            </div>
            <p className="text-sm text-slate-400">
              Retrieval-grounded assistant powered by WHO, EPA, CPCB, and ASHRAE guidelines. Zero medical diagnoses; zero fabricated citations.
            </p>
          </div>
        </div>
      </div>

      {/* Main Chat Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[650px]">
        {/* Messages Stream */}
        <div 
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6"
          role="log"
          aria-live="polite"
          aria-label="Conversation with SAANS AI"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div 
                key={idx}
                className={`flex items-start gap-3 sm:gap-4 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-md ${
                  isUser 
                    ? 'bg-emerald-600' 
                    : 'bg-slate-800 border border-slate-700 text-emerald-400'
                }`}>
                  {isUser ? <User className="w-5 h-5" aria-hidden="true" /> : <Bot className="w-5 h-5" aria-hidden="true" />}
                </div>

                {/* Message Bubble */}
                <div className={`space-y-3 max-w-[85%] sm:max-w-[75%] ${isUser ? 'items-end' : ''}`}>
                  <div className={`p-4 sm:p-5 rounded-2xl text-sm leading-relaxed ${
                    isUser
                      ? 'bg-emerald-600 text-white rounded-tr-none font-medium'
                      : 'bg-slate-800/90 border border-slate-700 text-slate-100 rounded-tl-none space-y-2'
                  }`}>
                    {/* Render message with line breaks and markdown boldness */}
                    <div className="whitespace-pre-wrap space-y-2">
                      {msg.content}
                    </div>
                  </div>

                  {/* Grounded Citations Accordion (Assistant only) */}
                  {!isUser && msg.citations && msg.citations.length > 0 && (
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Verified Scientific Grounding & Peer-Reviewed Sources</span>
                      </div>
                      <div className="space-y-1.5 divide-y divide-slate-900">
                        {msg.citations.map((c, i) => (
                          <div key={i} className="pt-1.5 first:pt-0">
                            <span className="font-semibold text-slate-200 block">{c.organization} — {c.source_title}</span>
                            <p className="text-slate-400 text-[11px] mt-0.5">{c.key_finding}</p>
                            {c.reference_link && (
                              <a 
                                href={c.reference_link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 text-[10px] mt-0.5 underline"
                              >
                                <span>Read publication</span>
                                <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0">
                <Bot className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 text-slate-400 text-sm flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" aria-hidden="true" />
                <span>Retrieving scientific evidence and formulating grounded guidance...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2.5 bg-slate-950/80 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap">
            Suggested Queries:
          </span>
          {QUICK_PROMPTS.map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(prompt)}
              className="px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs whitespace-nowrap transition-colors border border-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-4 bg-slate-900 border-t border-slate-800 flex items-center gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about outdoor safety, masks, HEPA filters, commuting, or indoor cooking smog..."
            aria-label="Ask SAANS AI assistant"
            className="flex-1 bg-slate-800 text-sm text-white placeholder-slate-400 px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Send query"
            className="p-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors disabled:opacity-40 shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <Send className="w-5 h-5" aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* Non-Medical Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-500 text-xs flex items-center gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Non-Medical Safety Disclaimer:</strong> SAANS AI provides environmental intelligence and science-backed exposure mitigation strategies. It does not provide medical diagnosis, clinical prescriptions, or individual medical treatments. For medical emergencies or acute respiratory distress, seek emergency clinical care immediately.
        </p>
      </div>
    </div>
  );
};
