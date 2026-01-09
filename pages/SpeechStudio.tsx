
import React, { useState, useRef } from 'react';
import { GeminiService, decode } from '../services/gemini';

interface SpeechStudioProps {
  onBack: () => void;
}

export const SpeechStudio: React.FC<SpeechStudioProps> = ({ onBack }) => {
  const [text, setText] = useState('Welcome to the Gemini Multimodal Suite. I can transform your words into high-fidelity audio using the latest Flash TTS models.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [voice, setVoice] = useState('Kore');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  const handleSynthesize = async () => {
    if (!text.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const gemini = GeminiService.getInstance();
      const audioBase64 = await gemini.textToSpeech(text, voice);
      
      if (audioBase64) {
        const audioBytes = decode(audioBase64);
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const int16 = new Int16Array(audioBytes.buffer);
        const float32 = new Float32Array(int16.length);
        for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;
        
        const buffer = ctx.createBuffer(1, float32.length, 24000);
        buffer.getChannelData(0).set(float32);
        
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start();
        
        setAudioUrl('generated'); 
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const voices = ['Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center space-x-4 mb-2">
        <button
          onClick={onBack}
          className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold text-white">Speech Studio</h2>
      </div>

      <div className="bg-slate-800/30 p-8 rounded-2xl border border-slate-700 space-y-6">
        <p className="text-slate-400">Convert your text into human-like spoken audio with Gemini 2.5 Flash TTS.</p>
        
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Voice Model</label>
            <div className="flex flex-wrap gap-3">
              {voices.map(v => (
                <button
                  key={v}
                  onClick={() => setVoice(v)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                    voice === v ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Text Content</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-4 text-sm text-white focus:ring-2 focus:ring-blue-500 min-h-[150px] leading-relaxed"
              placeholder="Enter text to speak..."
            />
          </div>

          <button
            onClick={handleSynthesize}
            disabled={isGenerating || !text.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center space-x-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
                <span>Synthesize & Play</span>
              </>
            )}
          </button>
        </div>
      </div>

      {audioUrl && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl flex items-center justify-center text-emerald-400 space-x-2 animate-bounce">
           <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"/></svg>
           <span className="text-sm font-bold">Now Playing generated audio...</span>
        </div>
      )}
    </div>
  );
};
