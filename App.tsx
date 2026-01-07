import React, { useState, useEffect } from 'react';
import { ViewState } from './types';
import { Navigation } from './components/Navigation';
import { FadeWrapper } from './components/FadeWrapper';
import { Story } from './views/Story';
import { Tour } from './views/Tour';
import { ThreeDViewer } from './views/ThreeDViewer';
import { SmartBuilding } from './views/SmartBuilding';
import { Event } from './views/Event';
import { Booking } from './views/Booking';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.STORY);

  // Scroll to top whenever the view changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView]);

  const renderView = () => {
    switch (currentView) {
      case ViewState.STORY:
        return <Story onNavigate={() => setCurrentView(ViewState.TOUR)} />;
      case ViewState.TOUR:
        return <Tour />;
      case ViewState.THREE_D_VIEWER:
        return <ThreeDViewer />;
      case ViewState.EVENT:
        return <Event />;
      case ViewState.BOOKING:
        return <Booking />;
      case ViewState.SMART_BUILDING:
        return <SmartBuilding />;
      default:
        return <Story onNavigate={() => setCurrentView(ViewState.TOUR)} />;
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans selection:bg-black selection:text-white">
      <Navigation currentView={currentView} onNavigate={setCurrentView} />
      
      <main className="w-full">
        <FadeWrapper key={currentView}>
          {renderView()}
        </FadeWrapper>
      </main>

      {/* Persistent Footer */}
      <footer className="w-full py-12 border-t border-zinc-100 mt-auto bg-white">
        <div className="max-w-[1920px] mx-auto px-6 md:px-12 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
          <span>&copy; 2024 VOLTLAB // SYSTEMS</span>
          <span className="mt-2 md:mt-0 flex gap-4">
             <span className="hover:text-black cursor-pointer">Instagram</span>
             <span className="hover:text-black cursor-pointer">LinkedIn</span>
             <span className="hover:text-black cursor-pointer">Legal</span>
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;