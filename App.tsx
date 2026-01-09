
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Auth } from './components/Auth';
import { Dashboard } from './pages/Dashboard';
import { LiveVoice } from './pages/LiveVoice';
import { ImageStudio } from './pages/ImageStudio';
import { VideoStudio } from './pages/VideoStudio';
import { IntelligentChat } from './pages/IntelligentChat';
import { AnalysisStudio } from './pages/AnalysisStudio';
import { SpeechStudio } from './pages/SpeechStudio';
import { SavedSessions } from './pages/SavedSessions';
import { AppTab, User, SavedSession } from './types';
import { PersistenceService } from './services/persistence';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [sessionToLoad, setSessionToLoad] = useState<SavedSession | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const p = PersistenceService.getInstance();
    setCurrentUser(p.getCurrentUser());
    setIsInitialized(true);
  }, []);

  const handleLogout = () => {
    PersistenceService.getInstance().logout();
    setCurrentUser(null);
    setActiveTab(AppTab.DASHBOARD);
  };

  const handleBackToDashboard = () => {
    setActiveTab(AppTab.DASHBOARD);
    setSessionToLoad(null);
  };

  const handleLoadSession = (session: SavedSession) => {
    setSessionToLoad(session);
    switch (session.type) {
      case 'chat': setActiveTab(AppTab.CHAT); break;
      case 'image': setActiveTab(AppTab.IMAGE_STUDIO); break;
      case 'video': setActiveTab(AppTab.VIDEO_STUDIO); break;
      case 'analysis': setActiveTab(AppTab.ANALYSIS); break;
    }
  };

  if (!isInitialized) return null;

  if (!currentUser) {
    return <Auth onAuthenticated={setCurrentUser} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DASHBOARD: return <Dashboard onTabChange={setActiveTab} />;
      case AppTab.LIVE_VOICE: return <LiveVoice onBack={handleBackToDashboard} />;
      case AppTab.IMAGE_STUDIO: return <ImageStudio onBack={handleBackToDashboard} />;
      case AppTab.VIDEO_STUDIO: return <VideoStudio onBack={handleBackToDashboard} />;
      case AppTab.CHAT: 
        const chatInitial = sessionToLoad?.type === 'chat' ? sessionToLoad.data : [];
        return <IntelligentChat user={currentUser} initialMessages={chatInitial} onBack={handleBackToDashboard} />;
      case AppTab.ANALYSIS: return <AnalysisStudio onBack={handleBackToDashboard} />;
      case AppTab.SPEECH: return <SpeechStudio onBack={handleBackToDashboard} />;
      case AppTab.SAVED_SESSIONS: return <SavedSessions user={currentUser} onLoad={handleLoadSession} onBack={handleBackToDashboard} />;
      default: return <Dashboard onTabChange={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950 text-slate-100">
      {isSidebarOpen && (
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={(tab) => {
            setActiveTab(tab);
            if (tab !== AppTab.CHAT) setSessionToLoad(null);
          }} 
          user={currentUser}
          onLogout={handleLogout}
        />
      )}
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50">
          <div className="flex items-center space-x-4">
             <button 
               onClick={() => setIsSidebarOpen(!isSidebarOpen)}
               className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
               title={isSidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
               </svg>
             </button>

             <div className="h-4 w-px bg-slate-800 mx-2"></div>

             <div className="flex items-center space-x-2">
                {activeTab !== AppTab.DASHBOARD && (
                  <>
                    <button 
                      onClick={handleBackToDashboard}
                      className="text-slate-400 hover:text-white transition-colors text-sm font-medium"
                    >
                      Dashboard
                    </button>
                    <svg className="w-3 h-3 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </>
                )}
                <span className="text-slate-100 font-bold capitalize">{activeTab.replace('-', ' ')}</span>
             </div>
          </div>
          <div className="flex items-center space-x-4">
             <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 bg-green-500/10 text-green-500 rounded border border-green-500/20 font-bold uppercase tracking-widest">System Online</span>
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
