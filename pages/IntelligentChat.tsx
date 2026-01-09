
import React, { useState, useEffect, useRef } from 'react';
import { GeminiService } from '../services/gemini';
import { PersistenceService } from '../services/persistence';
import { ChatMessage, User } from '../types';

interface IntelligentChatProps {
  user: User;
  initialMessages?: ChatMessage[];
  onBack: () => void;
}

export const IntelligentChat: React.FC<IntelligentChatProps> = ({ user, initialMessages = [], onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isThinkingMode, setIsThinkingMode] = useState(false);
  const [useSearch, setUseSearch] = useState(false);
  const [useMaps, setUseMaps] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (useMaps && !userLocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.error("Location error", err)
      );
    }
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages, useMaps, userLocation]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    const prompt = inputValue;
    setInputValue('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: prompt }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const gemini = GeminiService.getInstance();
      const response = await gemini.generateResponse(prompt, {
        useThinking: isThinkingMode,
        useSearch: useSearch,
        useMaps: useMaps,
        location: userLocation || undefined
      });

      const responseText = response.text || "No response generated.";
      const grounding = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      setMessages(prev => [...prev, { 
        role: 'model', 
        text: responseText, 
        isThinking: isThinkingMode,
        groundingSources: grounding
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', text: "An error occurred while generating the response." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (messages.length === 0) return;
    setIsSaving(true);
    const p = PersistenceService.getInstance();
    const title = messages[0].text.slice(0, 30) + '...';
    p.saveSession({
      userId: user.id,
      type: 'chat',
      title: title,
      data: messages
    });
    setTimeout(() => setIsSaving(false), 1000);
  };

  return (
    <div className="flex flex-col h-[80vh] max-w-4xl mx-auto bg-slate-800/30 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-1.5 hover:bg-slate-700 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="font-bold text-white">Gemini 3 Pro</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-4 text-xs font-semibold">
            <label className="flex items-center space-x-2 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={isThinkingMode} 
                onChange={(e) => {
                  setIsThinkingMode(e.target.checked);
                  if (e.target.checked) { setUseSearch(false); setUseMaps(false); }
                }}
                className="form-checkbox bg-slate-900 border-slate-700 text-blue-500 rounded focus:ring-0" 
              />
              <span className={isThinkingMode ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"}>Thinking</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={useSearch} 
                onChange={(e) => {
                  setUseSearch(e.target.checked);
                  if (e.target.checked) { setIsThinkingMode(false); setUseMaps(false); }
                }}
                className="form-checkbox bg-slate-900 border-slate-700 text-blue-500 rounded focus:ring-0" 
              />
              <span className={useSearch ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"}>Search</span>
            </label>
          </div>
          
          <button
            onClick={handleSave}
            disabled={messages.length === 0 || isSaving}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              isSaving 
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' 
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
            }`}
          >
            {isSaving ? 'Saved!' : 'Save Progress'}
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto custom-scrollbar space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
             <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <p className="text-sm">Type a message to start reasoning with Gemini.</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] space-y-2`}>
              <div className={`px-5 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-slate-700/80 text-slate-200 border border-slate-600 rounded-tl-none'
              }`}>
                {msg.isThinking && msg.role === 'model' && (
                  <div className="flex items-center space-x-2 text-[10px] uppercase tracking-wider text-blue-400 font-bold mb-2 pb-2 border-b border-slate-600">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/></svg>
                    Thought Process Active
                  </div>
                )}
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-slate-700/80 px-5 py-3 rounded-2xl rounded-tl-none border border-slate-600 flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></div>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{isThinkingMode ? 'Thinking...' : 'Reasoning...'}</span>
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-800/50 border-t border-slate-700">
        <div className="flex space-x-4">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="What would you like to know?"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 text-white p-3 rounded-xl transition-all shadow-lg shadow-blue-500/10"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
