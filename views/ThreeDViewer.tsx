import React, { useState } from 'react';
import { Layers, Cuboid } from 'lucide-react';

type ViewerMode = 'MAP' | 'IFC';

export const ThreeDViewer: React.FC = () => {
  const [mode, setMode] = useState<ViewerMode>('MAP');

  return (
    <div className="min-h-screen pt-32 px-6 md:px-12 flex flex-col items-center bg-zinc-50">
      
      {/* Toggle Controls */}
      <div className="flex items-center gap-1 bg-white p-1 rounded-sm border border-zinc-200 shadow-sm mb-12">
        <button 
          onClick={() => setMode('MAP')}
          className={`flex items-center gap-2 px-6 py-2 text-xs font-mono uppercase tracking-widest transition-all rounded-sm ${
             mode === 'MAP' ? 'bg-black text-white' : 'text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <Layers size={14} /> 3D Map
        </button>
        <button 
          onClick={() => setMode('IFC')}
          className={`flex items-center gap-2 px-6 py-2 text-xs font-mono uppercase tracking-widest transition-all rounded-sm ${
             mode === 'IFC' ? 'bg-black text-white' : 'text-zinc-500 hover:bg-zinc-100'
          }`}
        >
          <Cuboid size={14} /> IFC Viewer
        </button>
      </div>

      {/* Content Area */}
      <div className="w-full max-w-6xl flex-grow h-[600px] border border-zinc-200 bg-white relative overflow-hidden flex items-center justify-center">
         
         {mode === 'MAP' && (
           <div className="text-center animate-fade-in">
             <div className="w-24 h-24 border border-zinc-200 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-300">
                <Layers size={32} />
             </div>
             <h2 className="text-4xl font-bold tracking-tighter mb-4">3D MAP</h2>
             <p className="font-mono text-zinc-400 uppercase tracking-widest">Geospatial Context Module Under Construction</p>
           </div>
         )}

         {mode === 'IFC' && (
           <div className="text-center animate-fade-in">
             <div className="w-24 h-24 border border-zinc-200 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-300">
                <Cuboid size={32} />
             </div>
             <h2 className="text-4xl font-bold tracking-tighter mb-4">IFC VIEWER</h2>
             <p className="font-mono text-zinc-400 uppercase tracking-widest">BIM Data Module Under Construction</p>
           </div>
         )}

         {/* Grid Background Effect */}
         <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
              style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
         </div>

      </div>
    </div>
  );
};