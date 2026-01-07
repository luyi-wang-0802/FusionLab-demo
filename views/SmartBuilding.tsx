
import React, { useState, useMemo } from 'react';
import { 
  Wind, Thermometer, Users, Zap, 
  Activity, AlertTriangle, CheckCircle, 
  Maximize2, ArrowRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, 
  XAxis, YAxis, Tooltip, CartesianGrid, 
  BarChart, Bar, Cell 
} from 'recharts';

// --- TYPES & MOCK DATA ---

type ViewMode = 'OVERVIEW' | 'TEMP' | 'AIR' | 'OCCUPANCY' | 'ENERGY';

interface ZoneData {
  id: string;
  gridIndex: number;
  name: string;
  temp: number;      // Celsius
  co2: number;       // ppm
  occupancy: number; // percentage
  energy: number;    // kWh current
  status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
}

// 3x3 Grid Data
const ZONES: ZoneData[] = [
  { id: 'z0', gridIndex: 0, name: 'Maker Lab', temp: 24.5, co2: 850, occupancy: 85, energy: 12.4, status: 'WARNING' },
  { id: 'z1', gridIndex: 1, name: 'Conf Alpha', temp: 21.0, co2: 420, occupancy: 20, energy: 2.1, status: 'OPTIMAL' },
  { id: 'z2', gridIndex: 2, name: 'Material Lib', temp: 20.5, co2: 400, occupancy: 10, energy: 1.5, status: 'OPTIMAL' },
  { id: 'z3', gridIndex: 3, name: 'Focus Pod', temp: 22.0, co2: 500, occupancy: 100, energy: 0.8, status: 'OPTIMAL' },
  { id: 'z4', gridIndex: 4, name: 'Main Atrium', temp: 23.5, co2: 600, occupancy: 65, energy: 18.2, status: 'OPTIMAL' },
  { id: 'z5', gridIndex: 5, name: 'Co-Working', temp: 26.0, co2: 900, occupancy: 90, energy: 8.5, status: 'WARNING' },
  { id: 'z6', gridIndex: 6, name: 'Studio Beta', temp: 22.5, co2: 450, occupancy: 40, energy: 4.2, status: 'OPTIMAL' },
  { id: 'z7', gridIndex: 7, name: 'Conf Zeta', temp: 19.5, co2: 410, occupancy: 0, energy: 0.5, status: 'OPTIMAL' },
  { id: 'z8', gridIndex: 8, name: 'Black Box', temp: 21.0, co2: 440, occupancy: 0, energy: 1.2, status: 'OPTIMAL' },
];

const MOCK_HISTORY = Array.from({ length: 12 }, (_, i) => ({
  time: `${i * 2}:00`,
  value: 40 + Math.random() * 60,
  baseline: 30 + Math.random() * 20
}));

// --- CONSTANTS ---
const CUBE_HEIGHT = 60;

export const SmartBuilding: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('OVERVIEW');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);

  const activeZone = selectedZoneId ? ZONES.find(z => z.id === selectedZoneId) : null;

  // Aggregate Stats
  const avgTemp = (ZONES.reduce((acc, z) => acc + z.temp, 0) / ZONES.length).toFixed(1);
  const totalEnergy = ZONES.reduce((acc, z) => acc + z.energy, 0).toFixed(1);
  const avgCo2 = Math.round(ZONES.reduce((acc, z) => acc + z.co2, 0) / ZONES.length);

  // --- VISUALIZATION LOGIC ---
  const getZoneColor = (zone: ZoneData) => {
    switch (viewMode) {
      case 'TEMP':
        // Heatmap: Blue (18) -> Red (28)
        return zone.temp > 24 ? '#ef4444' : zone.temp > 22 ? '#f97316' : '#3b82f6';
      case 'AIR':
        // CO2: Green (<600) -> Yellow (600-800) -> Red (>800)
        return zone.co2 > 800 ? '#ef4444' : zone.co2 > 600 ? '#eab308' : '#10b981';
      case 'OCCUPANCY':
        // Opacity based logic handled in opacity, here just base color
        return '#8b5cf6';
      case 'ENERGY':
        // High energy = Bright Yellow/Orange
        return zone.energy > 10 ? '#f59e0b' : '#71717a';
      default:
        // Default Status Color
        return zone.status === 'CRITICAL' ? '#ef4444' : zone.status === 'WARNING' ? '#f59e0b' : '#ffffff';
    }
  };

  const getZoneOpacity = (zone: ZoneData) => {
    if (viewMode === 'OCCUPANCY') {
      return 0.2 + (zone.occupancy / 100) * 0.8;
    }
    return selectedZoneId && selectedZoneId !== zone.id ? 0.2 : 0.9;
  };

  return (
    <div className="min-h-screen bg-zinc-50 relative overflow-hidden flex font-sans text-zinc-900 pt-24 selection:bg-black selection:text-white">
      
      {/* ---------------- 3D DIGITAL TWIN (CENTER) ---------------- */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="perspective-container" style={{ perspective: '3000px' }}>
          <div 
             className="relative w-[400px] h-[400px] transition-transform duration-1000 ease-in-out"
             style={{ 
               transformStyle: 'preserve-3d',
               transform: `rotateX(60deg) rotateZ(45deg) scale(${selectedZoneId ? 1.1 : 1}) translate3d(0,0,0)`
             }}
          >
             <div className="grid grid-cols-3 gap-4 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
                {Array.from({ length: 9 }).map((_, i) => {
                   const zone = ZONES.find(z => z.gridIndex === i);
                   if (!zone) return null;
                   
                   const color = getZoneColor(zone);
                   const opacity = getZoneOpacity(zone);
                   const isSelected = selectedZoneId === zone.id;

                   return (
                      <SmartBlock 
                        key={i} 
                        index={i} 
                        color={color} 
                        opacity={opacity}
                        isSelected={isSelected}
                        onClick={() => setSelectedZoneId(zone.id)}
                        label={viewMode !== 'OVERVIEW' ? getBlockLabel(zone, viewMode) : undefined}
                      />
                   );
                })}
             </div>
          </div>
        </div>
      </div>

      {/* ---------------- LEFT PANEL: CONTROLS & GLOBAL STATS ---------------- */}
      <div className="absolute left-6 top-32 bottom-12 w-80 flex flex-col gap-4 pointer-events-none">
        
        {/* Mode Selector Card */}
        <div className="bg-white/90 backdrop-blur-md border border-zinc-200 p-6 rounded-sm shadow-xl pointer-events-auto">
           <h2 className="text-xl font-bold tracking-tighter mb-1">BUILDING OS</h2>
           <p className="text-[10px] font-mono uppercase text-zinc-400 mb-6">v2.4.0 // Connected</p>
           
           <div className="grid grid-cols-2 gap-2">
              <ModeButton 
                active={viewMode === 'OVERVIEW'} 
                onClick={() => setViewMode('OVERVIEW')} 
                icon={<Activity size={14} />} 
                label="Overview" 
              />
              <ModeButton 
                active={viewMode === 'TEMP'} 
                onClick={() => setViewMode('TEMP')} 
                icon={<Thermometer size={14} />} 
                label="Thermal" 
              />
              <ModeButton 
                active={viewMode === 'AIR'} 
                onClick={() => setViewMode('AIR')} 
                icon={<Wind size={14} />} 
                label="Air Quality" 
              />
              <ModeButton 
                active={viewMode === 'OCCUPANCY'} 
                onClick={() => setViewMode('OCCUPANCY')} 
                icon={<Users size={14} />} 
                label="Density" 
              />
              <ModeButton 
                active={viewMode === 'ENERGY'} 
                onClick={() => setViewMode('ENERGY')} 
                icon={<Zap size={14} />} 
                label="Energy" 
              />
           </div>
        </div>

        {/* Global Stats Card */}
        <div className="bg-white/90 backdrop-blur-md border border-zinc-200 p-6 rounded-sm shadow-xl pointer-events-auto flex-1 flex flex-col">
           <h3 className="text-xs font-mono font-bold uppercase text-zinc-400 mb-4">Whole Building Metrics</h3>
           
           <div className="space-y-6">
              <StatRow label="Avg Temp" value={`${avgTemp}°C`} status="optimal" />
              <StatRow label="Avg CO2" value={`${avgCo2} PPM`} status={avgCo2 > 800 ? 'warning' : 'optimal'} />
              <StatRow label="Active Power" value={`${totalEnergy} kW`} status="optimal" />
           </div>

           <div className="mt-auto h-32 w-full pt-4 border-t border-zinc-100">
              <p className="text-[10px] font-mono text-zinc-400 mb-2">24H LOAD PROFILE</p>
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={MOCK_HISTORY}>
                    <defs>
                      <linearGradient id="gradLoad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#18181b" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#18181b" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="value" stroke="#000" fill="url(#gradLoad)" strokeWidth={2} />
                 </AreaChart>
              </ResponsiveContainer>
           </div>
        </div>

      </div>

      {/* ---------------- RIGHT PANEL: DETAILS ---------------- */}
      <div 
        className={`absolute right-6 top-32 bottom-12 w-80 transition-transform duration-500 ease-out pointer-events-none ${selectedZoneId ? 'translate-x-0' : 'translate-x-full opacity-50'}`}
      >
         {activeZone ? (
           <div className="h-full bg-white/95 backdrop-blur-md border border-zinc-200 p-6 rounded-sm shadow-xl pointer-events-auto flex flex-col">
              <div className="flex justify-between items-start mb-6">
                 <div>
                    <div className="text-[10px] font-mono uppercase bg-black text-white px-2 py-0.5 inline-block mb-2">
                       Zone 0{activeZone.gridIndex + 1}
                    </div>
                    <h2 className="text-2xl font-bold tracking-tighter leading-none">{activeZone.name}</h2>
                 </div>
                 <button 
                   onClick={() => setSelectedZoneId(null)}
                   className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
                 >
                    <Maximize2 size={16} />
                 </button>
              </div>

              {/* Status Indicator */}
              <div className={`flex items-center gap-2 p-3 rounded-sm mb-6 ${activeZone.status === 'OPTIMAL' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                 {activeZone.status === 'OPTIMAL' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                 <span className="text-xs font-mono font-bold uppercase">{activeZone.status === 'OPTIMAL' ? 'Systems Nominal' : 'Check Required'}</span>
              </div>

              {/* Detailed Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                 <DetailTile icon={<Thermometer size={14}/>} label="Temp" value={activeZone.temp + '°C'} />
                 <DetailTile icon={<Wind size={14}/>} label="CO2" value={activeZone.co2 + 'ppm'} />
                 <DetailTile icon={<Users size={14}/>} label="Occupancy" value={activeZone.occupancy + '%'} />
                 <DetailTile icon={<Zap size={14}/>} label="Power" value={activeZone.energy + 'kW'} />
              </div>

              {/* Zone History Chart */}
              <div className="flex-1 min-h-0 flex flex-col">
                 <h3 className="text-xs font-mono font-bold uppercase text-zinc-400 mb-4">Activity Trend</h3>
                 <div className="flex-1 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={MOCK_HISTORY}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f4f4f5" />
                          <XAxis dataKey="time" hide />
                          <Tooltip 
                            cursor={{fill: '#f4f4f5'}}
                            contentStyle={{backgroundColor: '#000', border: 'none', color: '#fff', fontSize: '10px'}} 
                          />
                          <Bar dataKey="value" fill="#18181b" radius={[2, 2, 0, 0]} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              <button className="w-full mt-6 py-3 border border-zinc-200 hover:bg-black hover:text-white transition-colors text-xs font-mono uppercase font-bold flex items-center justify-center gap-2 group">
                 Run Diagnostics <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
           </div>
         ) : (
           // Placeholder state when nothing selected
           <div className="h-full bg-white/50 backdrop-blur-sm border border-zinc-100 p-6 rounded-sm flex items-center justify-center">
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">Select a zone for details</p>
           </div>
         )}
      </div>

    </div>
  );
};

// --- HELPER COMPONENTS ---

const ModeButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-3 py-2 text-xs font-mono uppercase tracking-wide border transition-all ${
       active 
         ? 'bg-black text-white border-black' 
         : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300'
    }`}
  >
    {icon} {label}
  </button>
);

const StatRow: React.FC<{ label: string; value: string; status: 'optimal' | 'warning' }> = ({ label, value, status }) => (
  <div className="flex justify-between items-center group">
     <span className="text-xs font-mono text-zinc-500 uppercase">{label}</span>
     <div className="flex items-center gap-2">
        <span className="text-sm font-bold tracking-tight">{value}</span>
        <div className={`w-1.5 h-1.5 rounded-full ${status === 'optimal' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
     </div>
  </div>
);

const DetailTile: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
   <div className="bg-zinc-50 p-3 rounded-sm border border-zinc-100">
      <div className="flex items-center gap-2 text-zinc-400 mb-2">
         {icon} <span className="text-[10px] font-mono uppercase">{label}</span>
      </div>
      <div className="text-lg font-bold text-black">{value}</div>
   </div>
);

const getBlockLabel = (zone: ZoneData, mode: ViewMode): string => {
   if (mode === 'TEMP') return zone.temp + '°';
   if (mode === 'AIR') return zone.co2.toString();
   if (mode === 'OCCUPANCY') return zone.occupancy + '%';
   if (mode === 'ENERGY') return zone.energy + 'kW';
   return '';
};

// --- 3D COMPONENT ---

const SmartBlock: React.FC<{
  index: number;
  color: string;
  opacity: number;
  isSelected: boolean;
  onClick: () => void;
  label?: string;
}> = ({ index, color, opacity, isSelected, onClick, label }) => {
  const isCenter = index === 4;
  
  // Basic geometry settings matching Story/Event/Booking
  const width = '100%';
  const height = '100%';
  const depth = CUBE_HEIGHT;
  
  const faceStyle = `absolute border box-border transition-all duration-500`;
  
  // Borders: Active gets black, Center gets dark gray, others light gray
  const borderColor = isSelected ? 'border-black' : (isCenter ? 'border-zinc-600' : 'border-zinc-300');
  const borderWidth = isSelected ? '2px' : '1px';

  return (
    <div 
      className="relative w-full h-full pointer-events-auto cursor-pointer group"
      style={{
         transformStyle: 'preserve-3d',
         transform: `translateZ(${isSelected ? 20 : 0}px)`, // Lift on select
         transition: 'transform 500ms cubic-bezier(0.25, 1, 0.5, 1)'
      }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
       {/* TOP FACE */}
       <div 
         className={`${faceStyle}`}
         style={{ 
            width, height, 
            transform: `translateZ(${depth}px)`, 
            backgroundColor: color, 
            opacity: opacity,
            borderColor, borderWidth
         }}
       >
          {/* Label Overlay */}
          {label && (
             <div 
               className="absolute inset-0 flex items-center justify-center" 
               style={{ transform: 'rotateZ(-45deg) rotateX(-60deg)' }} // Face camera approx
             >
                <span className="text-xs font-mono font-bold text-white drop-shadow-md">{label}</span>
             </div>
          )}

          {/* Selection Highlight */}
          {isSelected && <div className="absolute inset-0 bg-white/20 animate-pulse"></div>}
       </div>

       {/* SIDES (Using slightly darker shades for fake lighting) */}
       <div className={`${faceStyle}`} style={{ width, height: depth, backgroundColor: color, opacity: opacity * 0.8, borderColor, borderWidth, transform: 'rotateX(90deg)', transformOrigin: 'bottom', bottom: 0 }}></div>
       <div className={`${faceStyle}`} style={{ width, height: depth, backgroundColor: color, opacity: opacity * 0.8, borderColor, borderWidth, transform: 'rotateX(-90deg)', transformOrigin: 'top', top: 0 }}></div>
       <div className={`${faceStyle}`} style={{ width: depth, height, backgroundColor: color, opacity: opacity * 0.6, borderColor, borderWidth, transform: 'rotateY(90deg)', transformOrigin: 'right', right: 0 }}></div>
       <div className={`${faceStyle}`} style={{ width: depth, height, backgroundColor: color, opacity: opacity * 0.6, borderColor, borderWidth, transform: 'rotateY(-90deg)', transformOrigin: 'left', left: 0 }}></div>
    </div>
  );
};
