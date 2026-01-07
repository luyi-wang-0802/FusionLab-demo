
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Clock, MapPin, Calendar, ChevronRight, Activity, Filter, Check, CalendarDays } from 'lucide-react';

// --- DATA TYPES ---

type EventCategory = 'WORKSHOP' | 'EXHIBITION' | 'PERFORMANCE';
type TimePeriod = 'MORNING' | 'AFTERNOON' | 'EVENING';

interface EventData {
  id: string;
  gridIndex: number; // 0-8 mapping to the 3x3 grid
  title: string;
  date: string;       // Display Date
  rawDate: string;    // YYYY-MM-DD for filtering
  time: string;
  location: string;
  description: string;
  color: string;
  accentClass: string;
  category: EventCategory;
  period: TimePeriod;
}

const EVENTS: EventData[] = [
  {
    id: 'evt-01',
    gridIndex: 0, // Top Left
    title: 'GENERATIVE DESIGN WORKSHOP',
    date: 'OCT 12',
    rawDate: '2023-10-12',
    time: '10:00 - 14:00',
    location: 'MAKER LAB',
    description: 'A deep dive into algorithmic architecture. Participants will use Python and Rhino Compute to generate structural permutations for the new wing.',
    color: '#3b82f6', // Blue-500
    accentClass: 'text-blue-500 bg-blue-500',
    category: 'WORKSHOP',
    period: 'MORNING'
  },
  {
    id: 'evt-02',
    gridIndex: 4, // Center
    title: 'DIGITAL HERITAGE EXHIBITION',
    date: 'OCT 12',
    rawDate: '2023-10-12',
    time: '16:00 - 20:00',
    location: 'MAIN ATRIUM',
    description: 'Showcasing the preservation of historical textures through photogrammetry. Experience the building as it was in 1924 via AR headsets.',
    color: '#f97316', // Orange-500
    accentClass: 'text-orange-500 bg-orange-500',
    category: 'EXHIBITION',
    period: 'AFTERNOON'
  },
  {
    id: 'evt-03',
    gridIndex: 8, // Bottom Right
    title: 'AMBIENT SOUNDSCAPES LIVE',
    date: 'OCT 12',
    rawDate: '2023-10-12',
    time: '21:00 - 23:00',
    location: 'BLACK BOX',
    description: 'Experimental audio performance utilizing the building\'s natural acoustics. Featuring guest artist "Signal_Noise".',
    color: '#a855f7', // Purple-500
    accentClass: 'text-purple-500 bg-purple-500',
    category: 'PERFORMANCE',
    period: 'EVENING'
  },
  {
    id: 'evt-04',
    gridIndex: 2, // Top Right
    title: 'SUSTAINABLE MATERIALS',
    date: 'OCT 13',
    rawDate: '2023-10-13',
    time: '09:00 - 12:00',
    location: 'MATERIAL LIBRARY',
    description: 'Hands-on exploration of bio-based composites and their application in adaptive reuse projects.',
    color: '#10b981', // Emerald-500
    accentClass: 'text-emerald-500 bg-emerald-500',
    category: 'WORKSHOP',
    period: 'MORNING'
  },
  {
    id: 'evt-05',
    gridIndex: 6, // Bottom Left
    title: 'FUTURE CITIES PANEL',
    date: 'OCT 13',
    rawDate: '2023-10-13',
    time: '14:00 - 16:00',
    location: 'AUDITORIUM',
    description: 'Urban planners and architects discuss the role of AI in shaping the metropolis of tomorrow.',
    color: '#ec4899', // Pink-500
    accentClass: 'text-pink-500 bg-pink-500',
    category: 'EXHIBITION',
    period: 'AFTERNOON'
  },
  {
    id: 'evt-06',
    gridIndex: 1, // Top Center
    title: 'LIGHT & SHADOW GALA',
    date: 'OCT 14',
    rawDate: '2023-10-14',
    time: '19:00 - 22:00',
    location: 'ROOF TERRACE',
    description: 'An evening of light installations celebrating the completion of the facade renovation.',
    color: '#eab308', // Yellow-500
    accentClass: 'text-yellow-500 bg-yellow-500',
    category: 'PERFORMANCE',
    period: 'EVENING'
  }
];

// --- CONSTANTS ---
const CUBE_HEIGHT = 60; // Matches Story.tsx aesthetic
const GAP = 16;
const CONTAINER_SIZE = 400;

export const Event: React.FC = () => {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [hoveredEventId, setHoveredEventId] = useState<string | null>(null);
  
  // Filter States
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<EventCategory | 'ALL'>('ALL');
  
  // Rotation State (for Overview mode)
  const [rotation, setRotation] = useState({ x: 60, z: 45 });
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Handle Drag Rotation
  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!isDragging.current || selectedEventId) return;
      const dx = e.clientX - lastPos.current.x;
      setRotation(prev => ({ ...prev, z: prev.z + dx * 0.5 }));
      lastPos.current = { x: e.clientX, y: e.clientY };
    };
    const handleUp = () => { isDragging.current = false; };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [selectedEventId]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (selectedEventId) return;
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  // --- TRANSFORMATION LOGIC ---

  const getContainerStyle = () => {
    if (selectedEventId) {
      // PLAN VIEW: Look straight down (RotateX 0), Flat rotation (RotateZ 0), Zoomed in
      // We also need to translate the container to center the selected block
      const event = EVENTS.find(e => e.id === selectedEventId);
      let transX = 0;
      let transY = 0;

      if (event) {
         // Grid logic: 3x3
         // 0 1 2
         // 3 4 5
         // 6 7 8
         const row = Math.floor(event.gridIndex / 3);
         const col = event.gridIndex % 3;
         // Stride is roughly 133px + gap
         const stride = 140; 
         // If col 0 (left), move Right (+). If col 2 (right), move Left (-).
         transX = (1 - col) * stride;
         transY = (1 - row) * stride;
      }

      return {
        transform: `rotateX(0deg) rotateZ(0deg) scale(1.6) translate3d(${transX}px, ${transY}px, 0px)`
      };
    } else {
      // AXONOMETRIC VIEW: Angled, User Rotated
      return {
        transform: `rotateX(${rotation.x}deg) rotateZ(${rotation.z}deg) scale(1) translate3d(0,0,0)`
      };
    }
  };

  // --- FILTER LOGIC ---
  const filteredEvents = EVENTS.filter(evt => {
    // Date Range Logic
    let dateMatch = true;
    if (startDate && endDate) {
      dateMatch = evt.rawDate >= startDate && evt.rawDate <= endDate;
    } else if (startDate) {
      dateMatch = evt.rawDate >= startDate;
    } else if (endDate) {
      dateMatch = evt.rawDate <= endDate;
    }

    const matchType = typeFilter === 'ALL' || evt.category === typeFilter;
    return dateMatch && matchType;
  });

  const activeEvent = EVENTS.find(e => e.id === selectedEventId);

  return (
    <div className="min-h-screen bg-zinc-50 flex overflow-hidden relative selection:bg-black selection:text-white">
      
      {/* ---------------- 3D VIEWPORT ---------------- */}
      <div 
        className={`absolute inset-0 md:right-[480px] flex items-center justify-center transition-all duration-1000 ${selectedEventId ? 'cursor-default' : 'cursor-move'}`}
        onMouseDown={handleMouseDown}
      >
        <div className="perspective-container" style={{ perspective: '3000px' }}>
             
             {/* World Container */}
             <div 
               className="relative w-[400px] h-[400px] transition-transform duration-[1500ms] ease-[cubic-bezier(0.25,1,0.5,1)]"
               style={{ 
                 transformStyle: 'preserve-3d',
                 ...getContainerStyle()
               }}
             >
                {/* Building Grid */}
                <div className="grid grid-cols-3 gap-4 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
                   {Array.from({ length: 9 }).map((_, i) => {
                     // Check if this grid index belongs to a filtered event
                     // Note: We take the first matching event for this block. 
                     // In a real app, we might handle multiple events per block, but for this viz, one per block is clearer.
                     const evt = filteredEvents.find(e => e.gridIndex === i);
                     
                     // If event exists in TOTAL list but filtered out, treat as non-event block
                     const unfilteredEvt = EVENTS.find(e => e.gridIndex === i);
                     const isFilteredOut = unfilteredEvt && !evt;

                     const isSelected = selectedEventId === evt?.id;
                     const isGhost = selectedEventId !== null && !isSelected;
                     const isHovered = hoveredEventId === evt?.id;

                     return (
                       <EventBlock 
                         key={i} 
                         index={i} 
                         event={evt}
                         isSelected={isSelected}
                         isGhost={isGhost || !!isFilteredOut} // Fade out if not in filter
                         isHovered={isHovered}
                         isPlanView={!!selectedEventId}
                       />
                     );
                   })}
                </div>
             </div>
        </div>
      </div>

      {/* ---------------- FLOATING SIDEBAR ---------------- */}
      <div className="absolute top-24 right-0 bottom-0 w-full md:w-[480px] pointer-events-none z-20 flex flex-col justify-center p-6 md:p-12">
         
         <div className="bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-2xl rounded-sm h-[700px] max-h-full pointer-events-auto flex flex-col relative overflow-hidden transition-all duration-500">
            
            {/* Header */}
            <div className="p-8 border-b border-zinc-100 flex justify-between items-start bg-white z-10 relative">
               <div>
                  <h2 className="text-2xl font-bold tracking-tighter">EVENTS LOG</h2>
                  <p className="text-xs font-mono text-zinc-400 mt-1 uppercase tracking-widest">
                    Select criteria to filter
                  </p>
               </div>
               <Activity className="text-zinc-300 animate-pulse" size={20} />
            </div>

            {/* Content Switcher */}
            <div className="flex-grow relative flex flex-col min-h-0">
                
                {/* --- LIST VIEW --- */}
                <div 
                  className={`flex flex-col h-full transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] transform ${selectedEventId ? '-translate-x-full opacity-0 absolute inset-0' : 'translate-x-0 opacity-100 relative'}`}
                >
                    {/* FILTERS SECTION */}
                    <div className="px-8 py-6 border-b border-zinc-100 bg-zinc-50/50 flex flex-col gap-5 shrink-0">
                      
                      {/* Date Range Filter */}
                      <div className="flex flex-col gap-2">
                         <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold tracking-widest flex items-center gap-2">
                           <CalendarDays size={10} /> Date Range
                         </span>
                         <div className="flex gap-2 items-center">
                           <input 
                              type="date"
                              value={startDate}
                              onChange={(e) => setStartDate(e.target.value)}
                              className="bg-white border border-zinc-200 text-xs font-mono uppercase px-3 py-1.5 w-full focus:outline-none focus:border-black transition-colors"
                              placeholder="START"
                           />
                           <span className="text-zinc-300 font-mono text-xs">-</span>
                           <input 
                              type="date"
                              value={endDate}
                              onChange={(e) => setEndDate(e.target.value)}
                              className="bg-white border border-zinc-200 text-xs font-mono uppercase px-3 py-1.5 w-full focus:outline-none focus:border-black transition-colors"
                              placeholder="END"
                           />
                         </div>
                      </div>

                      {/* Type Filter */}
                      <div className="flex flex-col gap-2">
                         <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold tracking-widest flex items-center gap-2">
                           <Filter size={10} /> Activity Type
                         </span>
                         <div className="flex flex-wrap gap-2">
                           {(['ALL', 'WORKSHOP', 'EXHIBITION', 'PERFORMANCE'] as const).map((cat) => (
                             <button
                               key={cat}
                               onClick={() => setTypeFilter(cat)}
                               className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider border transition-colors flex items-center gap-1 ${
                                 typeFilter === cat 
                                   ? 'bg-black text-white border-black' 
                                   : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400'
                               }`}
                             >
                               {cat}
                               {typeFilter === cat && <Check size={8} />}
                             </button>
                           ))}
                         </div>
                      </div>

                    </div>

                    {/* EVENT LIST SCROLL AREA */}
                    <div className="p-4 overflow-y-auto min-h-0">
                        {filteredEvents.length === 0 ? (
                           <div className="text-center py-12 flex flex-col items-center">
                             <div className="w-12 h-12 border border-zinc-200 rounded-full flex items-center justify-center mb-4 text-zinc-300">
                               <Filter size={16} />
                             </div>
                             <span className="text-xs font-mono text-zinc-400 uppercase">No events found in this range.</span>
                             <button 
                               onClick={() => { setStartDate(''); setEndDate(''); setTypeFilter('ALL'); }}
                               className="mt-4 text-[10px] font-mono underline text-zinc-500 hover:text-black"
                             >
                               Clear Filters
                             </button>
                           </div>
                        ) : (
                          filteredEvents.map((evt) => (
                            <div 
                              key={evt.id}
                              className="group relative p-6 mb-3 bg-zinc-50 hover:bg-white border border-transparent hover:border-zinc-200 transition-all duration-300 cursor-pointer overflow-hidden rounded-sm"
                              onMouseEnter={() => setHoveredEventId(evt.id)}
                              onMouseLeave={() => setHoveredEventId(null)}
                              onClick={() => setSelectedEventId(evt.id)}
                            >
                              <div className="flex justify-between items-center mb-3">
                                  <div className="flex gap-2">
                                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-zinc-100 group-hover:bg-black group-hover:text-white transition-colors`}>
                                      {evt.date}
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-400 py-0.5">{evt.time}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono uppercase text-zinc-400">{evt.location}</span>
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: evt.color }}></span>
                                  </div>
                              </div>
                              <h3 className="text-lg font-bold leading-tight group-hover:translate-x-1 transition-transform duration-300">
                                  {evt.title}
                              </h3>
                              {/* Hover Glow Line */}
                              <div 
                                  className="absolute left-0 top-0 bottom-0 w-1 transition-transform duration-300 origin-bottom transform scale-y-0 group-hover:scale-y-100"
                                  style={{ backgroundColor: evt.color }}
                              ></div>
                            </div>
                          ))
                        )}
                    </div>
                </div>

                {/* --- DETAIL VIEW --- */}
                <div 
                   className={`absolute inset-0 p-8 overflow-y-auto bg-white transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] transform ${selectedEventId ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}
                >
                   {activeEvent && (
                     <div className="flex flex-col h-full">
                        <button 
                          onClick={() => setSelectedEventId(null)}
                          className="self-start flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-black mb-8 group"
                        >
                          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                          Back to List
                        </button>

                        <div className={`inline-block self-start px-3 py-1 rounded text-xs font-mono font-bold mb-6 ${activeEvent.accentClass} bg-opacity-10`}>
                           {activeEvent.location}
                        </div>

                        <h2 className="text-3xl font-bold tracking-tighter leading-none mb-6">
                           {activeEvent.title}
                        </h2>

                        <div className="grid grid-cols-2 gap-4 mb-8 py-6 border-y border-zinc-100">
                           <div>
                              <div className="flex items-center gap-2 text-zinc-400 mb-1">
                                 <Calendar size={14} />
                                 <span className="text-[10px] font-mono uppercase">Date</span>
                              </div>
                              <span className="text-sm font-bold">{activeEvent.date}</span>
                           </div>
                           <div>
                              <div className="flex items-center gap-2 text-zinc-400 mb-1">
                                 <Clock size={14} />
                                 <span className="text-[10px] font-mono uppercase">Time</span>
                              </div>
                              <span className="text-sm font-bold">{activeEvent.time}</span>
                           </div>
                        </div>

                        <p className="text-sm text-zinc-600 leading-relaxed font-serif">
                           {activeEvent.description}
                        </p>

                        <div className="mt-auto pt-8">
                           <button 
                             onClick={() => setSelectedEventId(null)}
                             className="w-full py-4 border border-zinc-200 text-xs font-mono uppercase tracking-widest hover:bg-black hover:text-white transition-colors"
                           >
                              Return
                           </button>
                        </div>
                     </div>
                   )}
                </div>

            </div>
         </div>
      </div>

    </div>
  );
};

// --- 3D BLOCK COMPONENT ---

const EventBlock: React.FC<{
  index: number;
  event?: EventData;
  isSelected: boolean;
  isGhost: boolean;
  isHovered: boolean;
  isPlanView: boolean;
}> = ({ index, event, isSelected, isGhost, isHovered, isPlanView }) => {
  const isCenter = index === 4;

  // Visual Properties
  const opacity = isGhost ? 0.1 : 1;
  const filter = isGhost ? 'grayscale(100%) blur(1px)' : 'none';
  const transition = 'all 1000ms cubic-bezier(0.25, 1, 0.5, 1)'; // Smooth fly

  // Styles based on Story.tsx
  const wallColor = isCenter ? 'bg-zinc-900' : 'bg-white/90';
  const topColor = isCenter ? 'bg-black' : 'bg-white';
  
  // Border logic: Active event gets colored border, Center gets dark, Others light
  let borderColor = isCenter ? 'border-zinc-700' : 'border-zinc-300';
  if (isSelected && event) borderColor = 'border-current'; // Will use text color context

  // Floating Dot Logic
  const showDot = event && !isSelected && !isPlanView;
  const dotScale = isHovered ? 1.5 : 1;

  // Base Face Style
  const faceStyle = `absolute border transition-colors duration-1000 box-border pointer-events-none`;

  return (
    <div
      className="relative w-full h-full"
      style={{
        transformStyle: 'preserve-3d',
        opacity,
        filter,
        transition,
        color: event?.color // Sets current color for borders
      }}
    >
        {/* TOP FACE */}
        <div 
          className={`${faceStyle} ${topColor}`}
          style={{ 
            width: '100%', height: '100%',
            transform: `translateZ(${CUBE_HEIGHT}px)`,
            borderColor: isSelected ? event?.color : undefined,
            borderWidth: isSelected ? '2px' : '1px'
          }}
        >
           {/* Inner Dashed Border (Visual Detail) */}
           {!isCenter && !isSelected && (
              <div className="absolute inset-2 border border-dashed border-zinc-200 opacity-50"></div>
           )}
           
           {/* Highlight Overlay */}
           {isSelected && (
              <div className="absolute inset-0 opacity-10 bg-current"></div>
           )}
        </div>

        {/* SIDE WALLS */}
        {/* Front */}
        <div className={`${faceStyle} ${wallColor} ${borderColor}`}
             style={{ width: '100%', height: CUBE_HEIGHT, transform: 'rotateX(90deg)', transformOrigin: 'bottom', bottom: 0 }}></div>
        {/* Back */}
        <div className={`${faceStyle} ${wallColor} ${borderColor}`}
             style={{ width: '100%', height: CUBE_HEIGHT, transform: 'rotateX(-90deg)', transformOrigin: 'top', top: 0 }}></div>
        {/* Right */}
        <div className={`${faceStyle} ${wallColor} ${borderColor}`}
             style={{ width: CUBE_HEIGHT, height: '100%', transform: 'rotateY(90deg)', transformOrigin: 'right', right: 0 }}></div>
        {/* Left */}
        <div className={`${faceStyle} ${wallColor} ${borderColor}`}
             style={{ width: CUBE_HEIGHT, height: '100%', transform: 'rotateY(-90deg)', transformOrigin: 'left', left: 0 }}></div>

        {/* FLOATING INDICATOR (BREATHING DOT) */}
        {showDot && (
           <div 
             className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none"
             style={{ 
               transform: `translateZ(${CUBE_HEIGHT + 20}px) scale(${dotScale})`,
               transformStyle: 'preserve-3d',
               transition: 'transform 300ms ease-out'
             }}
           >
              {/* Ensure dot always faces somewhat towards camera in Axonometric */}
              <div style={{ transform: 'rotateX(-60deg) rotateZ(-45deg)' }}>
                  <div className="w-3 h-3 rounded-full relative z-10 shadow-lg" style={{ backgroundColor: event?.color }}></div>
                  <div className="absolute inset-0 rounded-full animate-ping opacity-60" style={{ backgroundColor: event?.color }}></div>
                  <div className="absolute inset-[-4px] rounded-full opacity-20" style={{ backgroundColor: event?.color }}></div>
              </div>
           </div>
        )}
    </div>
  );
};
