
import React, { useState, useEffect, useMemo } from 'react';
import { Users, Volume2, VolumeX, Calendar, Check, Star, Zap, ArrowLeft, MousePointerClick } from 'lucide-react';

// --- TYPES & DATA ---

type Atmosphere = 'QUIET' | 'LIVELY';
type ActivityType = 'MEETING' | 'WORKSHOP' | 'EVENT' | 'INDIVIDUAL';

interface RoomDef {
  id: string;
  gridIndex: number; // 0-8
  name: string;
  type: ActivityType[];
  capacity: number;
  atmosphere: Atmosphere;
  features: string[];
}

// 3x3 Grid Layout mapping
// 0 1 2
// 3 4 5
// 6 7 8
const ROOM_DB: RoomDef[] = [
  { id: 'r0', gridIndex: 0, name: 'MAKER LAB', type: ['WORKSHOP', 'EVENT'], capacity: 20, atmosphere: 'LIVELY', features: ['3D Printers', 'Workbench'] },
  { id: 'r1', gridIndex: 1, name: 'CONFERENCE ALPHA', type: ['MEETING'], capacity: 8, atmosphere: 'QUIET', features: ['4K Screen', 'Soundproof'] },
  { id: 'r2', gridIndex: 2, name: 'MATERIAL LIBRARY', type: ['INDIVIDUAL', 'MEETING'], capacity: 4, atmosphere: 'QUIET', features: ['Sample Wall', 'Natural Light'] },
  { id: 'r3', gridIndex: 3, name: 'FOCUS POD', type: ['INDIVIDUAL'], capacity: 1, atmosphere: 'QUIET', features: ['Ergo Chair', 'Ventilation'] },
  { id: 'r4', gridIndex: 4, name: 'MAIN ATRIUM', type: ['EVENT', 'WORKSHOP'], capacity: 50, atmosphere: 'LIVELY', features: ['Open Space', 'High Ceiling'] },
  { id: 'r5', gridIndex: 5, name: 'CO-WORKING HUB', type: ['INDIVIDUAL', 'WORKSHOP'], capacity: 12, atmosphere: 'LIVELY', features: ['Hot Desks', 'Coffee Bar'] },
  { id: 'r6', gridIndex: 6, name: 'STUDIO BETA', type: ['WORKSHOP', 'MEETING'], capacity: 6, atmosphere: 'LIVELY', features: ['Whiteboards', 'Modular Tables'] },
  { id: 'r7', gridIndex: 7, name: 'CONFERENCE ZETA', type: ['MEETING'], capacity: 12, atmosphere: 'QUIET', features: ['Video Conf', 'Privacy Glass'] },
  { id: 'r8', gridIndex: 8, name: 'BLACK BOX', type: ['EVENT', 'WORKSHOP'], capacity: 30, atmosphere: 'LIVELY', features: ['Acoustic Treatment', 'Stage'] },
];

const CUBE_HEIGHT = 60; // Matches Story.tsx
const PLAN_HEIGHT = 4; // Height when flattened to plan view
const CONTAINER_SIZE = 400;

export const Booking: React.FC = () => {
  // --- STATE ---
  const [activity, setActivity] = useState<ActivityType>('MEETING');
  const [headcount, setHeadcount] = useState<number>(4);
  const [atmosphere, setAtmosphere] = useState<Atmosphere>('QUIET');
  const [timeSlot, setTimeSlot] = useState<string>('10:00');
  
  // Interaction State
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // --- LOGIC ---
  
  // Filter & Rank rooms
  const { rankedMatches, bestMatchId } = useMemo(() => {
    // 1. Filter valid rooms
    const validRooms = ROOM_DB.filter(room => {
      const supportsActivity = room.type.includes(activity);
      const supportsCapacity = room.capacity >= headcount;
      const matchesAtmosphere = room.atmosphere === atmosphere;
      return supportsActivity && supportsCapacity && matchesAtmosphere;
    });

    // 2. Sort by "Best Fit" (Capacity closest to headcount)
    // We want the smallest diff between room.capacity and headcount
    const sorted = [...validRooms].sort((a, b) => {
      const diffA = a.capacity - headcount;
      const diffB = b.capacity - headcount;
      return diffA - diffB; // Ascending diff
    });

    // 3. Assign Ranks (Higher number = Better recommendation)
    // If we have 3 matches:
    // 1st place (Best) -> Rank 3
    // 2nd place -> Rank 2
    // 3rd place -> Rank 1
    const total = sorted.length;
    const ranked = sorted.map((room, index) => ({
      ...room,
      score: total - index, // Invert index for score
      isBest: index === 0
    }));

    return { 
      rankedMatches: ranked, 
      bestMatchId: ranked.length > 0 ? ranked[0].id : null 
    };
  }, [activity, headcount, atmosphere]);

  // --- CAMERA LOGIC ---
  
  const getCameraStyle = () => {
    if (selectedRoomId) {
      // PLAN VIEW: Top down, zoomed in on selected room
      const room = ROOM_DB.find(r => r.id === selectedRoomId);
      let tx = 0, ty = 0;
      
      if (room) {
        const row = Math.floor(room.gridIndex / 3);
        const col = room.gridIndex % 3;
        const stride = 140; // Approx distance between block centers
        // Center alignment logic (0,0 is center of grid)
        // Col 0 -> Move Right (+140)
        // Col 2 -> Move Left (-140)
        tx = (1 - col) * stride;
        ty = (1 - row) * stride;
      }

      return {
        transform: `rotateX(0deg) rotateZ(0deg) scale(1.5) translate3d(${tx}px, ${ty}px, 0)`,
        transition: 'transform 1200ms cubic-bezier(0.25, 1, 0.5, 1)'
      };
    } else {
      // ISO VIEW: Overview
      return {
        transform: `rotateX(60deg) rotateZ(45deg) scale(1) translate3d(0,0,0)`,
        transition: 'transform 1000ms cubic-bezier(0.25, 1, 0.5, 1)'
      };
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex overflow-hidden relative selection:bg-black selection:text-white">
      
      {/* ---------------- 3D VIEWPORT ---------------- */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="perspective-container" style={{ perspective: '3000px' }}>
          <div 
            className="relative w-[400px] h-[400px]"
            style={{ transformStyle: 'preserve-3d', ...getCameraStyle() }}
          >
             {/* The 3x3 Grid */}
             <div className="grid grid-cols-3 gap-4 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
                {Array.from({ length: 9 }).map((_, i) => {
                  const roomDef = ROOM_DB.find(r => r.gridIndex === i);
                  
                  // Check matching status
                  const match = rankedMatches.find(m => m.gridIndex === i);
                  
                  // Determine State
                  const isSelected = selectedRoomId === roomDef?.id;
                  const isPlanView = selectedRoomId !== null;
                  
                  return (
                    <BookingCube 
                      key={i} 
                      index={i}
                      match={match} // Pass match data (includes score)
                      isSelected={isSelected}
                      isPlanView={isPlanView}
                      onSelect={() => match && setSelectedRoomId(match.id)}
                    />
                  );
                })}
             </div>
          </div>
        </div>
      </div>

      {/* ---------------- UI: FLOATING FORM (LEFT) ---------------- */}
      <div className={`
          absolute top-24 left-6 bottom-12 w-[340px] z-20 flex flex-col justify-center transition-all duration-500
          ${selectedRoomId ? 'opacity-20 pointer-events-none -translate-x-10' : 'opacity-100 translate-x-0'}
      `}>
        <div className="bg-white/90 backdrop-blur-md border border-zinc-200 shadow-2xl p-6 pointer-events-auto rounded-sm space-y-8">
            
            {/* Header */}
            <div>
              <h2 className="text-xl font-bold tracking-tighter">SPACE FINDER</h2>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest mt-1">Real-time Availability</p>
            </div>

            {/* 1. Activity Type */}
            <div className="space-y-3">
               <label className="text-xs font-mono font-bold uppercase text-zinc-500">Activity Context</label>
               <div className="grid grid-cols-2 gap-2">
                 {(['MEETING', 'WORKSHOP', 'EVENT', 'INDIVIDUAL'] as const).map(type => (
                   <button
                     key={type}
                     onClick={() => setActivity(type)}
                     className={`px-3 py-2 text-[10px] font-mono uppercase border transition-all ${
                       activity === type 
                         ? 'bg-black text-white border-black' 
                         : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400'
                     }`}
                   >
                     {type}
                   </button>
                 ))}
               </div>
            </div>

            {/* 2. Headcount Slider */}
            <div className="space-y-3">
               <div className="flex justify-between">
                  <label className="text-xs font-mono font-bold uppercase text-zinc-500">Headcount</label>
                  <span className="text-xs font-mono font-bold bg-zinc-100 px-2 rounded">{headcount} ppl</span>
               </div>
               <input 
                 type="range" 
                 min="1" 
                 max="50" 
                 value={headcount} 
                 onChange={(e) => setHeadcount(parseInt(e.target.value))}
                 className="w-full h-1 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-black"
               />
               <div className="flex justify-between text-[10px] font-mono text-zinc-300">
                  <span>1</span>
                  <span>50</span>
               </div>
            </div>

            {/* 3. Atmosphere Switch */}
            <div className="space-y-3">
               <label className="text-xs font-mono font-bold uppercase text-zinc-500">Atmosphere</label>
               <div className="flex bg-zinc-100 p-1 rounded-sm relative">
                  {/* Sliding Background */}
                  <div 
                    className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white shadow-sm rounded-sm transition-transform duration-300 ${atmosphere === 'LIVELY' ? 'translate-x-full' : 'translate-x-0'}`}
                  ></div>
                  
                  <button 
                    onClick={() => setAtmosphere('QUIET')}
                    className={`flex-1 flex items-center justify-center gap-2 relative z-10 text-xs font-mono uppercase py-2 transition-colors ${atmosphere === 'QUIET' ? 'text-black font-bold' : 'text-zinc-400'}`}
                  >
                    <VolumeX size={12} /> Quiet
                  </button>
                  <button 
                    onClick={() => setAtmosphere('LIVELY')}
                    className={`flex-1 flex items-center justify-center gap-2 relative z-10 text-xs font-mono uppercase py-2 transition-colors ${atmosphere === 'LIVELY' ? 'text-black font-bold' : 'text-zinc-400'}`}
                  >
                    <Volume2 size={12} /> Lively
                  </button>
               </div>
            </div>

             {/* 4. Time Slot */}
             <div className="space-y-3">
               <label className="text-xs font-mono font-bold uppercase text-zinc-500">Time Slot</label>
               <div className="relative group">
                 <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
                 <select 
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full bg-white border border-zinc-200 pl-10 pr-4 py-2 text-xs font-mono focus:outline-none focus:border-black appearance-none"
                 >
                    <option value="09:00">09:00 - 10:00</option>
                    <option value="10:00">10:00 - 11:00</option>
                    <option value="11:00">11:00 - 12:00</option>
                    <option value="13:00">13:00 - 14:00</option>
                    <option value="14:00">14:00 - 15:00</option>
                 </select>
               </div>
            </div>

            {/* Results Summary */}
            <div className="pt-4 border-t border-zinc-100">
               {rankedMatches.length > 0 ? (
                 <div className="flex items-center gap-2 text-black">
                    <Check size={14} />
                    <span className="text-xs font-mono uppercase font-bold">{rankedMatches.length} Options Available</span>
                 </div>
               ) : (
                 <div className="text-zinc-400 text-xs font-mono uppercase">
                    No matching rooms found.
                 </div>
               )}
            </div>

        </div>
      </div>

      {/* ---------------- UI: PLAN VIEW DETAILS (RIGHT) ---------------- */}
      <div 
        className={`absolute top-24 right-0 bottom-0 w-full md:w-[480px] pointer-events-none z-30 flex flex-col justify-center p-6 md:p-12 transition-all duration-700 ${selectedRoomId ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}
      >
        {selectedRoomId && (
          <div className="bg-white/95 backdrop-blur-xl border border-zinc-200 shadow-2xl p-8 pointer-events-auto rounded-sm">
             <button 
                onClick={() => setSelectedRoomId(null)}
                className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 hover:text-black mb-8 group"
             >
                <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                Return to Search
             </button>

             {(() => {
               const room = ROOM_DB.find(r => r.id === selectedRoomId);
               if (!room) return null;
               return (
                 <>
                   <div className="inline-block px-3 py-1 bg-black text-white text-xs font-mono font-bold mb-4">
                     LEVEL 0{Math.floor(room.gridIndex / 3) + 1}
                   </div>
                   <h2 className="text-4xl font-bold tracking-tighter mb-6">{room.name}</h2>
                   
                   <div className="grid grid-cols-2 gap-6 mb-8 border-y border-zinc-100 py-6">
                      <div>
                        <div className="text-[10px] font-mono uppercase text-zinc-400 mb-1">Capacity</div>
                        <div className="text-xl font-bold">{room.capacity} People</div>
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase text-zinc-400 mb-1">Atmosphere</div>
                        <div className="text-xl font-bold">{room.atmosphere}</div>
                      </div>
                   </div>

                   <div className="space-y-2 mb-8">
                     <div className="text-[10px] font-mono uppercase text-zinc-400 mb-2">Features</div>
                     {room.features.map(feat => (
                       <div key={feat} className="flex items-center gap-2 text-sm">
                         <Check size={14} className="text-emerald-500" />
                         <span>{feat}</span>
                       </div>
                     ))}
                   </div>

                   <button className="w-full py-4 bg-black text-white text-xs font-mono uppercase font-bold tracking-widest hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2">
                      <Zap size={14} /> Confirm Booking
                   </button>
                 </>
               )
             })()}
          </div>
        )}
      </div>

    </div>
  );
};

// --- 3D COMPONENTS ---

interface BookingCubeProps {
  index: number;
  match?: RoomDef & { score: number; isBest: boolean };
  isSelected: boolean;
  isPlanView: boolean;
  onSelect: () => void;
}

const BookingCube: React.FC<BookingCubeProps> = ({ index, match, isSelected, isPlanView, onSelect }) => {
  const isCenter = index === 4;
  const isMatch = !!match;

  // --- STYLING LOGIC MATCHING STORY.TSX ---
  
  // Default (Structure/Non-Match)
  // Non-matching rooms are now plainly visible (opacity 0.6) so the whole building is seen
  let wallColor = isCenter ? 'bg-zinc-900' : 'bg-white/90';
  let topColor = isCenter ? 'bg-zinc-800' : 'bg-white';
  let borderColor = isCenter ? 'border-zinc-700' : 'border-zinc-300';
  let opacity = 0.5; 
  let filter = 'grayscale(100%)';
  let lift = 0;
  let height = CUBE_HEIGHT;

  // PLAN VIEW LOGIC (Flatten the cubes)
  if (isPlanView) {
      height = PLAN_HEIGHT; // Flatten to 4px
      opacity = isSelected ? 1 : 0.2; // Dim others significantly in Plan View
      filter = isSelected ? 'none' : 'grayscale(100%)';
      
      if (isSelected) {
          wallColor = 'bg-black';
          topColor = 'bg-black';
          borderColor = 'border-black';
      }
  } 
  // SEARCH VIEW LOGIC (3D Axonometric)
  else {
      if (isMatch) {
        opacity = 1;
        filter = 'none';
        wallColor = 'bg-white';
        topColor = 'bg-white';
        // Highlight border for matches
        borderColor = match.isBest ? 'border-black' : 'border-zinc-400';
        // Lift matches slightly for feedback
        lift = match.isBest ? 20 : 10;
      }
  }

  // Common face styles
  const faceBase = `absolute border transition-all duration-700 box-border pointer-events-none`;

  return (
    <div 
      className="relative w-full h-full transition-all duration-1000 ease-out"
      style={{
        transformStyle: 'preserve-3d',
        opacity,
        filter,
        transform: `translateZ(${lift}px)`,
        cursor: isMatch && !isPlanView ? 'pointer' : 'default'
      }}
      onClick={isMatch ? onSelect : undefined}
    >
       {/* --- CUBE GEOMETRY --- */}
       
       {/* Top */}
       <div className={`${faceBase} ${topColor} ${borderColor}`} 
            style={{ width: '100%', height: '100%', transform: `translateZ(${height}px)` }}>
            {/* Dashed Detail matching Story.tsx */}
            {!isCenter && !isSelected && (
               <div className="absolute inset-2 border border-dashed border-zinc-200 opacity-50"></div>
            )}
            
            {/* Selection Highlight Overlay */}
            {isMatch && !isSelected && !isPlanView && (
              <div className={`absolute inset-0 transition-opacity ${match.isBest ? 'bg-black/5' : 'bg-transparent'}`}></div>
            )}
       </div>
       
       {/* Sides */}
       <div className={`${faceBase} ${wallColor} ${borderColor}`} style={{ width: '100%', height: height, transform: 'rotateX(90deg)', transformOrigin: 'bottom', bottom: 0 }}></div>
       <div className={`${faceBase} ${wallColor} ${borderColor}`} style={{ width: '100%', height: height, transform: 'rotateX(-90deg)', transformOrigin: 'top', top: 0 }}></div>
       <div className={`${faceBase} ${wallColor} ${borderColor}`} style={{ width: height, height: '100%', transform: 'rotateY(90deg)', transformOrigin: 'right', right: 0 }}></div>
       <div className={`${faceBase} ${wallColor} ${borderColor}`} style={{ width: height, height: '100%', transform: 'rotateY(-90deg)', transformOrigin: 'left', left: 0 }}></div>

       {/* --- FLOATING NUMBER BADGE --- */}
       {isMatch && !isPlanView && (
         <div 
           className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
           style={{
             transform: `translateZ(${height + 30}px)`,
             transformStyle: 'preserve-3d'
           }}
         >
            {/* Face the camera in ISO view */}
            <div 
              className={`
                flex items-center justify-center w-8 h-8 rounded-full shadow-xl border border-white
                ${match.isBest ? 'bg-black text-white scale-125' : 'bg-white text-black scale-100'}
                transition-transform duration-300
              `}
              style={{ transform: 'rotateX(-60deg) rotateZ(-45deg)' }}
            >
               <span className="font-mono font-bold text-sm">{match.score}</span>
               
               {/* Pulse for best match */}
               {match.isBest && (
                 <span className="absolute inset-0 rounded-full border border-black animate-ping opacity-20"></span>
               )}
            </div>
            
            {/* Optional label on hover or if best */}
            {match.isBest && (
                <div 
                  className="absolute top-10 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] font-mono px-2 py-1 whitespace-nowrap uppercase tracking-widest"
                   style={{ transform: 'rotateX(-60deg) rotateZ(-45deg)' }}
                >
                  Recommended
                </div>
            )}
         </div>
       )}

    </div>
  );
};
