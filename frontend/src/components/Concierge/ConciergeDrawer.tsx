import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  MessageSquare, 
  Bot, 
  User, 
  Compass, 
  Lightbulb, 
  Loader2,
  ChevronRight
} from 'lucide-react';
import { ChatMessage } from '../../types/trip';
import { api } from '../../services/api';

interface ConciergeDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  destination: string;
  tripContext?: any;
}

export const ConciergeDrawer: React.FC<ConciergeDrawerProps> = ({
  isOpen,
  onClose,
  destination,
  tripContext,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeDest = destination || tripContext?.destination || 'Your Dream Destination';

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'concierge',
          text: `Hey there! I'm Kaira, your 24/7 AI travel concierge inspired by authentic local curators. Whether you're navigating hidden alleys in ${activeDest}, hunting for local food gems, or wondering about local customs, just ask!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          suggestions: [
            `Top 3 hidden gems in ${activeDest}?`,
            `Best sunset spot away from crowds?`,
            `What are the tipping norms and etiquette?`,
            `Must-try authentic local dishes?`
          ]
        }
      ]);
    }
  }, [activeDest]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.chatWithConcierge(activeDest, query.trim(), tripContext);
      const conciergeMsg: ChatMessage = {
        id: `kaira_${Date.now()}`,
        sender: 'concierge',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: res.suggestions || []
      };
      setMessages((prev) => [...prev, conciergeMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          sender: 'concierge',
          text: `I'm having a little hitch reaching the local curator network right now, but here's a quick tip: ask a nearby family-run cafe for today's freshest catch or house specialty!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md h-full bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20">
                <Sparkles className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-slate-900 rounded-full" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h3 className="font-extrabold text-white text-base">Kaira AI Concierge</h3>
                <span className="text-[10px] px-1.5 py-0.2 bg-teal-500/10 text-teal-400 border border-teal-500/30 rounded-md font-semibold">
                  LIVE
                </span>
              </div>
              <p className="text-xs text-slate-400">
                On-Trip Local Curator for <span className="text-teal-300 font-medium">{activeDest}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-end space-x-2 max-w-[85%]">
                {m.sender === 'concierge' && (
                  <div className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 text-xs font-bold mb-1">
                    K
                  </div>
                )}
                <div
                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-medium rounded-br-none shadow-md shadow-teal-500/15'
                      : 'bg-slate-800/80 text-slate-200 border border-slate-700/80 rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  <span className="block text-[10px] opacity-60 text-right mt-1">
                    {m.timestamp}
                  </span>
                </div>
              </div>

              {/* Suggested Followups */}
              {m.suggestions && m.suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 ml-8">
                  {m.suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(s)}
                      className="text-[11px] px-2.5 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-teal-300 border border-slate-700/80 flex items-center space-x-1 transition-all hover:scale-[1.02]"
                    >
                      <span>{s}</span>
                      <ChevronRight className="w-3 h-3 text-teal-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-2 text-xs text-teal-400 p-2 ml-8">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Kaira is consulting local curator notes...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 border-t border-slate-800 bg-slate-900/90 flex items-center space-x-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask Kaira anything about ${activeDest}...`}
            className="flex-1 px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs sm:text-sm placeholder-slate-500 focus:outline-none focus:border-teal-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold rounded-xl transition-all shadow-md shadow-teal-500/20 disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
