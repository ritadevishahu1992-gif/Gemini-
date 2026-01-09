
import React, { useState, useEffect } from 'react';
import { PersistenceService } from '../services/persistence';
import { SavedSession, AppTab, User } from '../types';

interface SavedSessionsProps {
  user: User;
  onLoad: (session: SavedSession) => void;
  onBack: () => void;
}

export const SavedSessions: React.FC<SavedSessionsProps> = ({ user, onLoad, onBack }) => {
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  
  useEffect(() => {
    const p = PersistenceService.getInstance();
    setSessions(p.getSessions(user.id));
  }, [user]);

  const handleDelete = (id: string) => {
    const p = PersistenceService.getInstance();
    p.deleteSession(id);
    setSessions(prev => prev.filter(s => s.id !== id));
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'chat': return 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z';
      case 'image': return 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z';
      case 'video': return 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z';
      default: return 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <div>
            <h2 className="text-3xl font-bold text-white">Saved Sessions</h2>
            <p className="text-slate-400">Review and resume your previous multimodal interactions.</p>
          </div>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-16 text-center space-y-4">
          <div className="mx-auto h-20 w-20 bg-slate-800 rounded-full flex items-center justify-center">
            <svg className="h-10 w-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <p className="text-slate-500 font-medium">No saved sessions found. Start a tool and click 'Save' to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((session) => (
            <div key={session.id} className="group relative bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-blue-500/30 transition-all hover:bg-slate-900/80">
              <div className="flex items-start justify-between mb-4">
                <div className="h-10 w-10 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-400">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={getTypeIcon(session.type)} />
                  </svg>
                </div>
                <button
                  onClick={() => handleDelete(session.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 transition-opacity"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              
              <h3 className="text-lg font-bold text-slate-100 truncate mb-1">{session.title}</h3>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-6">
                {new Date(session.timestamp).toLocaleDateString()} • {session.type}
              </p>

              <button
                onClick={() => onLoad(session)}
                className="w-full py-2.5 bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white rounded-xl text-sm font-bold transition-all"
              >
                Load Session
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
