import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, Move } from 'lucide-react';

// --- TYPES ---
type ViewMode = 'OVERVIEW' | 'TRANSITION' | 'ROOM';

interface Room {
  id: string;
  label: string;
  type: string;
  gridIndex: number; // Index 0-8 to match Story grid
  zoomTransform: string;
}

// --- DATA ---
// Grid Layout (3x3) matching Story.tsx:
// 0 1 2
// 3 4 5
// 6 7 8
const ROOMS: Room[] = [
  { 
    id: 'exhibition', 
    label: 'EXHIBITION', 
    type: 'Gallery Hall',
    gridIndex: 2, // Top Right
    zoomTransform: 'rotateX(0deg) rotateZ(0deg) scale(3) translate3d(-35%, 35%, 0px)',
  },
  { 
    id: 'performance', 
    label: 'PERFORMANCE', 
    type: 'Black Box',
    gridIndex: 8, // Bottom Right
    zoomTransform: 'rotateX(0deg) rotateZ(0deg) scale(3) translate3d(-35%, -35%, 0px)',
  }
];

const CUBE_HEIGHT = 60; // Matches Story.tsx
const HOVER_LIFT = 10; // Reduced from 30 to 10 to prevent hover-jitter and loss of mouse tracking

// Strict Black, White, and Grey Palette
const FLOAT_COLORS = [
  '#000000', // Black
  '#ffffff', // White
  '#18181b', // Zinc-900
  '#27272a', // Zinc-800
  '#3f3f46', // Zinc-700
  '#52525b', // Zinc-600
  '#71717a', // Zinc-500
  '#a1a1aa', // Zinc-400
];

export const Tour: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('OVERVIEW');
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [isHovering, setIsHovering] = useState<string | null>(null);
  const [isExitingRoom, setIsExitingRoom] = useState(false);

  // --- HANDLERS ---
  const handleRoomSelect = (room: Room) => {
    setActiveRoom(room);
    setViewMode('TRANSITION');
    
    setTimeout(() => {
      setViewMode('ROOM');
    }, 1500);
  };

  const handleBack = () => {
    // 1. Trigger fade out of abstract room
    setIsExitingRoom(true);
    
    // 2. Wait for fade out to complete (500ms)
    setTimeout(() => {
        // 3. Mount 3D scene in "Zoomed In" state
        // activeRoom is still set, so it renders zoomed in with opacity 0 (fading in)
        setViewMode('TRANSITION'); 
        setIsExitingRoom(false);
        
        // 4. Use RAF to ensure the DOM has painted the initial "Zoomed In" frame
        requestAnimationFrame(() => {
             requestAnimationFrame(() => {
                 // 5. Trigger Zoom Out + Fade In of Building
                 // Setting activeRoom to null triggers the CSS transition to Overview transform
                 setActiveRoom(null);
                 
                 // 6. Wait for zoom animation (1500ms) before showing UI/Hotspots
                 setTimeout(() => {
                     setViewMode('OVERVIEW'); 
                 }, 1500);
             });
        });
    }, 500);
  };

  // Add Escape key listener for return interaction
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && viewMode === 'ROOM' && !isExitingRoom) {
        handleBack();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, isExitingRoom]);

  const getWorldTransform = () => {
    if (viewMode === 'OVERVIEW' || (viewMode === 'TRANSITION' && !activeRoom)) {
      // Matches Story.tsx ISO view
      return 'rotateX(60deg) rotateZ(45deg) scale(1) translate3d(0,0,0)';
    }
    if (activeRoom) {
      return activeRoom.zoomTransform;
    }
    return 'rotateX(60deg) rotateZ(45deg) scale(1)';
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-white cursor-default select-none">
      
      {/* --- 3D SCENE CONTAINER --- */}
      {viewMode !== 'ROOM' && (
        <div 
            className="absolute inset-0 flex items-center justify-center perspective-container"
            style={{ perspective: '3000px', transformStyle: 'preserve-3d' }}
        >
            <div 
            className="relative transition-transform duration-[1500ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ 
                transform: getWorldTransform(),
                width: '400px', // Matches Story.tsx
                height: '400px',
                transformStyle: 'preserve-3d'
            }}
            >
              {/* THE BUILDING (Cluster of Cubes) */}
              <div 
                  className={`transition-opacity duration-1000 ${viewMode === 'TRANSITION' && activeRoom ? 'opacity-0' : 'opacity-100'}`}
                  style={{ transformStyle: 'preserve-3d', width: '100%', height: '100%' }}
              >
                  <BuildingCluster 
                    onHover={setIsHovering} 
                    activeRoomId={isHovering}
                    onSelect={(roomId) => {
                      const room = ROOMS.find(r => r.id === roomId);
                      if (room) handleRoomSelect(room);
                    }}
                  />
              </div>

              {/* HOTSPOTS (Floating Dots on Top Surface) */}
              <div 
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${viewMode === 'OVERVIEW' ? 'opacity-100' : 'opacity-0'}`}
                  style={{ transformStyle: 'preserve-3d', zIndex: 50 }}
              >
                  {ROOMS.map(room => (
                  <Hotspot 
                      key={room.id} 
                      room={room} 
                      isHovered={isHovering === room.id}
                      onClick={() => handleRoomSelect(room)}
                      onHoverChange={(hovering) => setIsHovering(hovering ? room.id : null)}
                  />
                  ))}
              </div>
            
            </div>
        </div>
      )}

      {/* --- ABSTRACT ROOM GENERATOR --- */}
      {viewMode === 'ROOM' && activeRoom && (
        <AbstractRoomEnvironment room={activeRoom} isExiting={isExitingRoom} />
      )}

      {/* --- UI LAYER (HUD) --- */}
      {/* Moved to bottom to ensure it overlays everything */}
      <div className="absolute inset-0 pointer-events-none z-[60] flex flex-col justify-between p-6 md:p-12 pt-32">
        
        <div className="flex justify-between items-start">
           <div></div>
           
           {/* Back Button - Top Right */}
           {viewMode === 'ROOM' && (
             <button 
               onClick={handleBack}
               disabled={isExitingRoom}
               className={`pointer-events-auto flex items-center gap-2 px-6 py-3 bg-black text-white hover:bg-zinc-800 transition-all shadow-lg group z-50 ${isExitingRoom ? 'opacity-50 cursor-not-allowed' : ''}`}
             >
               <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
               <span className="text-xs font-mono uppercase tracking-widest">Return / ESC</span>
             </button>
           )}
        </div>

        {viewMode === 'OVERVIEW' && (
          <div className="text-xs font-mono text-zinc-400 max-w-xs uppercase tracking-widest animate-pulse">
            Select a sector to initialize spatial transfer.
          </div>
        )}
        
        {viewMode === 'ROOM' && (
          <div className={`flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest transition-opacity duration-500 ${isExitingRoom ? 'opacity-0' : 'opacity-50'}`}>
            <Move size={14} />
            Drag to Rotate 360°
          </div>
        )}
      </div>

    </div>
  );
};

// --- SUB COMPONENTS ---

const Hotspot: React.FC<{ 
  room: Room; 
  isHovered: boolean; 
  onClick: () => void;
  onHoverChange: (isHovering: boolean) => void;
}> = ({ room, isHovered, onClick, onHoverChange }) => {
  // Map grid index to row/col
  const row = Math.floor(room.gridIndex / 3);
  const col = room.gridIndex % 3;
  
  // Adjusted positioning to account for gap-4 (16px) in a 400px container
  // 100% - 32px gap = 368px available width.
  // Each col is ~30.66%. Gaps are 4%.
  // Centers: 15.33%, 50%, 84.66%
  const getPos = (idx: number) => {
    if (idx === 0) return '15.33%';
    if (idx === 1) return '50%';
    return '84.66%';
  };

  const left = getPos(col);
  const top = getPos(row);
  
  // Calculate Z height to match the top of the cube
  const baseZ = CUBE_HEIGHT;
  // If hovered, the cube lifts up, so the dot must lift too
  const liftZ = isHovered ? HOVER_LIFT : 0;
  
  // Add slight extra offset (+5px) to ensure it sits physically above the cube face to capture clicks/hovers reliably
  const zPosition = baseZ + liftZ + 5; 

  return (
    <div 
      className="absolute transition-all duration-300 ease-out pointer-events-auto cursor-pointer flex items-center justify-center group"
      style={{ 
        left, 
        top,
        width: '60px', height: '60px', // Increased hit area for better usability
        marginLeft: '-30px', marginTop: '-30px', // Centered
        transform: `translateZ(${zPosition}px)`,
        transformStyle: 'preserve-3d',
        zIndex: 100
      }}
      onClick={() => onClick()} // Removed e.stopPropagation() so click can fall through to Cube if needed
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      {/* 
        The Dot Container 
        Counter-rotate to face the camera so the dot is always visible as a circle
      */}
      <div 
        className="relative flex items-center justify-center"
        style={{ transform: 'rotateZ(-45deg) rotateX(-60deg)' }}
      >
          {/* Black Dot */}
          <div className={`
              w-3 h-3 bg-black rounded-full shadow-lg relative z-10 transition-transform duration-300 border border-white
              ${isHovered ? 'scale-150' : 'scale-100'}
          `}></div>
          
          {/* Ripple Effect */}
          <div className={`
              absolute inset-0 w-3 h-3 rounded-full border border-black opacity-0
              ${isHovered ? 'animate-ping opacity-20' : ''}
          `}></div>

          {/* Hover Label */}
          <div className={`
              absolute left-5 whitespace-nowrap bg-black text-white text-[10px] font-mono px-2 py-1 uppercase tracking-widest
              transition-all duration-300 origin-left shadow-xl
              ${isHovered ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-90 -translate-x-2'}
          `}>
              {room.label}
          </div>
      </div>
    </div>
  );
};

const BuildingCluster: React.FC<{ 
  onHover: (id: string | null) => void; 
  activeRoomId: string | null;
  onSelect: (id: string) => void;
}> = ({ onHover, activeRoomId, onSelect }) => {
  // Grid configuration: 3x3 layout
  const gridItems = Array.from({ length: 9 }, (_, i) => i);

  return (
    <div className="grid grid-cols-3 gap-4 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
       {gridItems.map((index) => {
         // Identify which room maps to this index
         const room = ROOMS.find(r => r.gridIndex === index);
         const roomId = room ? room.id : null;
         const isActive = roomId === activeRoomId;

         return (
             <Cube 
               key={index}
               index={index}
               isInteractive={!!roomId}
               isActive={isActive}
               onMouseEnter={() => roomId && onHover(roomId)}
               onMouseLeave={() => roomId && onHover(null)}
               onClick={() => roomId && onSelect(roomId)}
             />
         );
       })}
       
       {/* Floor Plate / Base Shadow */}
       <div 
         className="absolute inset-0 bg-zinc-200/50 transform -translate-z-10"
         style={{ width: '100%', height: '100%', transform: 'translateZ(-20px)' }}
       ></div>
    </div>
  );
};

const Cube: React.FC<{ 
  index: number;
  isInteractive: boolean;
  isActive: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClick: () => void;
}> = ({ index, isInteractive, isActive, onMouseEnter, onMouseLeave, onClick }) => {
  const isCenter = index === 4;

  // VISUAL STYLE FROM STORY.TSX
  const wallColor = isCenter ? 'bg-zinc-900' : 'bg-white/80';
  const borderColor = isCenter ? 'border-zinc-700' : 'border-zinc-300';
  const topColor = isCenter ? 'bg-black' : 'bg-white';
  
  // Interaction Logic
  const currentZOffset = isActive ? HOVER_LIFT : 0; // Pop up when active
  
  // Base style for faces
  const faceBase = `absolute border ${borderColor} transition-colors duration-300 box-border pointer-events-none`;
  
  return (
    <div 
      className="relative w-full h-full transition-transform duration-300 ease-out pointer-events-auto"
      style={{ 
        cursor: isInteractive ? 'pointer' : 'default',
        transform: `translateZ(${currentZOffset}px)`, // The protrusion animation
        transformStyle: 'preserve-3d'
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      {/* Top Face */}
      <div 
        className={`${faceBase} ${topColor} inset-0`}
        style={{ transform: `translateZ(${CUBE_HEIGHT}px)` }}
      >
        {/* Inner detail on roof - Exactly matching Story.tsx */}
        {!isCenter && (
          <div className="absolute inset-2 border border-dashed border-zinc-200 opacity-50"></div>
        )}
      </div>

      {/* Front Face (South) */}
      <div 
        className={`${faceBase} ${wallColor} w-full bottom-0 origin-bottom`}
        style={{ 
          height: `${CUBE_HEIGHT}px`, 
          transform: `rotateX(90deg)` 
        }}
      ></div>

      {/* Right Face (East) */}
      <div 
        className={`${faceBase} ${wallColor} h-full right-0 origin-right`}
        style={{ 
          width: `${CUBE_HEIGHT}px`, 
          transform: `rotateY(90deg)` 
        }}
      ></div>
      
      {/* Left Face (West) */}
       <div 
        className={`${faceBase} ${wallColor} h-full left-0 origin-left`}
        style={{ 
          width: `${CUBE_HEIGHT}px`, 
          transform: `rotateY(-90deg)` 
        }}
      ></div>
      
       {/* Back Face (North) */}
       <div 
        className={`${faceBase} ${wallColor} w-full top-0 origin-top`}
        style={{ 
          height: `${CUBE_HEIGHT}px`, 
          transform: `rotateX(-90deg)` 
        }}
      ></div>
    </div>
  );
};

// --- ABSTRACT ROOM ENVIRONMENT ---

const AbstractRoomEnvironment: React.FC<{ room: Room; isExiting: boolean }> = ({ room, isExiting }) => {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  // Generate solid volumetric cubes (Boxes)
  const elements = useMemo(() => {
    return Array.from({ length: 80 }).map((_, i) => {
      // Spherical distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = 600 + Math.random() * 800; // Radius from camera

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      // Varied Dimensions for Box shape (Length, Width, Height)
      const w = 40 + Math.random() * 120;
      const h = 40 + Math.random() * 120;
      const d = 40 + Math.random() * 120;

      const color = FLOAT_COLORS[Math.floor(Math.random() * FLOAT_COLORS.length)];
      
      return { 
        id: i, x, y, z, w, h, d, color,
        opacity: 1, // Solid opaque for block look
        rotX: Math.random() * 360, 
        rotY: Math.random() * 360 
      };
    });
  }, []);

  useEffect(() => {
    const handleUp = () => { isDragging.current = false; };
    const handleMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      
      // OrbitControls Logic
      setRotation(prev => ({
        x: Math.max(-90, Math.min(90, prev.x - dy * 0.2)), 
        y: prev.y - dx * 0.2
      }));

      lastPos.current = { x: e.clientX, y: e.clientY };
    };
    
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('mousemove', handleMove);
    return () => {
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('mousemove', handleMove);
    };
  }, []);

  const handleDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };

  return (
    <div 
      className={`absolute inset-0 z-40 overflow-hidden cursor-move bg-white transition-opacity duration-500 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
      onMouseDown={handleDown}
    >
      <div 
        className="absolute inset-0 flex items-center justify-center perspective-container"
        style={{ perspective: '800px' }}
      >
          <div 
            className="w-full h-full relative transition-transform duration-75 ease-out transform-style-3d"
            style={{ 
               transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
               transformStyle: 'preserve-3d'
            }}
          >
             {elements.map((el) => (
               <FloatingBox 
                 key={el.id} 
                 {...el}
               />
             ))}

             {/* Center Label */}
             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center select-none z-50">
                 <h2 className="text-6xl font-bold tracking-tighter mb-4 text-black mix-blend-multiply">{room.label}</h2>
                 <div className="flex items-center justify-center gap-4 text-xs font-mono text-zinc-500 uppercase tracking-widest">
                    <span>{room.type}</span>
                    <span className="text-zinc-300">//</span>
                    <span className="animate-pulse text-red-600">● LIVE</span>
                 </div>
             </div>
          </div>
      </div>
    </div>
  );
};

// A Solid 3D Box Component (CSS Implementation of BoxGeometry)
const FloatingBox: React.FC<{
  x: number; y: number; z: number;
  w: number; h: number; d: number;
  rotX: number; rotY: number;
  color: string;
  opacity: number;
}> = ({ x, y, z, w, h, d, rotX, rotY, color, opacity }) => {
  
  // Fake Shading: Simulate directional light (Top brightest, Bottom/Back darkest)
  // This helps distinguish volume when colors are similar
  const getStyle = (brightness: number): React.CSSProperties => ({
    position: 'absolute',
    border: '1px solid rgba(0,0,0,0.05)', // Very faint edge
    backgroundColor: color,
    opacity: opacity,
    filter: `brightness(${brightness})`,
    backfaceVisibility: 'hidden', // Crucial for solid "brick" look
    boxSizing: 'border-box'
  });

  // Calculate half-sizes for centering
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;

  return (
    <div
      className="absolute"
      style={{
        width: 0, height: 0,
        transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
        transformStyle: 'preserve-3d' // Ensures faces aren't flattened into a 2D plane
      }}
    >
        {/* Front Face (Z+) */}
        <div style={{ ...getStyle(1.0), width: w, height: h, transform: `translate3d(-${hw}px, -${hh}px, ${hd}px)` }} />
        
        {/* Back Face (Z-) */}
        <div style={{ ...getStyle(0.6), width: w, height: h, transform: `translate3d(-${hw}px, -${hh}px, -${hd}px) rotateY(180deg)` }} />
        
        {/* Right Face (X+) */}
        <div style={{ ...getStyle(0.8), width: d, height: h, transform: `translate3d(${hw - hd}px, -${hh}px, 0px) rotateY(90deg)` }} />
        
        {/* Left Face (X-) */}
        <div style={{ ...getStyle(0.8), width: d, height: h, transform: `translate3d(-${hw + hd}px, -${hh}px, 0px) rotateY(-90deg)` }} />
        
        {/* Top Face (Y-) */}
        <div style={{ ...getStyle(1.15), width: w, height: d, transform: `translate3d(-${hw}px, -${hh + hd}px, 0px) rotateX(90deg)` }} />
        
        {/* Bottom Face (Y+) */}
        <div style={{ ...getStyle(0.5), width: w, height: d, transform: `translate3d(-${hw}px, ${hh - hd}px, 0px) rotateX(-90deg)` }} />
    </div>
  );
};