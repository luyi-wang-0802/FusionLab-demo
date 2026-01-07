import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

// Animation constants mimicking Anime.js elasticity
const STAGGER_DELAY = 50; // ms per item

// Types of view states
enum StoryStage {
  HERO = 0,     // Initial Title State
  ISO = 1,      // Foundation
  ROTATE = 2,   // Perspective Shift
  EXPLODE = 3,  // Components
  RETURN = 4,   // Synthesis
  PLAN = 5      // Blueprint
}

const sections = [
  {
    id: StoryStage.HERO,
    title: "VOLTLAB",
    subtitle: "Project Overview",
    text: "A radical reinvention of heritage space. Transforming static stone into a fluid engine for shared intelligence."
  },
  {
    id: StoryStage.ISO,
    title: "THE FOUNDATION",
    subtitle: "Historical Coordinates",
    text: "Before it was VoltLab, it was structure. A rigid grid of heritage stone, standing silent in the city center for a century. We began by mapping the soul of the existing framework."
  },
  {
    id: StoryStage.ROTATE,
    title: "SHIFTING PERSPECTIVE",
    subtitle: "Reorienting Purpose",
    text: "Adaptation requires a change in angle. We rotated the functional axis, turning a static monument into a dynamic conduit for information and interaction."
  },
  {
    id: StoryStage.EXPLODE,
    title: "DECONSTRUCTION",
    subtitle: "Component Analysis",
    text: "We broke it down. Quiet zones, collaboration nodes, and technical cores. Each module was isolated, optimized, and upgraded with high-bandwidth cognitive infrastructure."
  },
  {
    id: StoryStage.RETURN,
    title: "SYNTHESIS",
    subtitle: "Reassembly",
    text: "Bringing the components back together. The result is not just a building, but a processor—a cohesive system where history and future compress into a single shared space."
  },
  {
    id: StoryStage.PLAN,
    title: "THE BLUEPRINT",
    subtitle: "Operational Layout",
    text: "The final output: A flattened hierarchy of open-access learning. VoltLab is now online and ready for input."
  }
];

interface StoryProps {
  onNavigate?: () => void;
}

export const Story: React.FC<StoryProps> = ({ onNavigate }) => {
  const [currentStage, setCurrentStage] = useState<StoryStage>(StoryStage.HERO);
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll listener to trigger stages
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      
      const windowHeight = window.innerHeight;
      const triggerPoint = windowHeight * 0.5; // Trigger when section is halfway up

      const sectionElements = document.querySelectorAll('[data-section-id]');
      
      sectionElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < triggerPoint && rect.bottom > triggerPoint) {
          const stage = parseInt(el.getAttribute('data-section-id') || '0');
          setCurrentStage(stage);
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div ref={containerRef} className="relative bg-white min-h-[600vh]">
      
      {/* ---------------- STICKY VISUALIZATION BACKGROUND ---------------- */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center pointer-events-none z-0 bg-white">
        <BuildingStructure stage={currentStage} />
      </div>

      {/* ---------------- SCROLLABLE STORY CONTENT ---------------- */}
      <div className="relative z-10">
        {sections.map((section, idx) => (
          <section 
            key={idx}
            data-section-id={section.id}
            className="min-h-screen flex items-center justify-start px-6 md:px-12 pointer-events-none"
          >
            {/* Text Card */}
            <div className={`
              max-w-xl p-8 pointer-events-auto
              transition-all duration-700 transform
              ${currentStage === section.id ? 'opacity-100 translate-x-0' : 'opacity-10 -translate-x-10'}
            `}>
              {section.id === StoryStage.HERO ? (
                 <div className="mb-8">
                    <h1 className="text-7xl md:text-9xl font-bold tracking-tighter leading-none mb-6">
                      VoltLab<br/>Student Center
                    </h1>
                    <div className="h-1 w-24 bg-black mb-6"></div>
                 </div>
              ) : (
                <div className="text-xs font-mono text-zinc-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 bg-black"></span>
                  0{idx} // {section.subtitle}
                </div>
              )}
              
              {section.id !== StoryStage.HERO && (
                <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-6 leading-none">
                  {section.title}
                </h2>
              )}
              
              <p className={`font-mono leading-relaxed text-zinc-600 ${section.id === StoryStage.HERO ? 'text-lg md:text-xl' : 'text-sm'}`}>
                {section.text}
              </p>
            </div>
          </section>
        ))}
        
        {/* CALL TO ACTION BUTTON */}
        <div className="h-[50vh] flex items-start justify-start px-6 md:px-12 pt-20 pb-40 pointer-events-none">
           <div className={`pointer-events-auto transition-all duration-1000 transform ${currentStage === StoryStage.PLAN ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
              <button 
                onClick={onNavigate}
                className="group relative px-12 py-6 bg-black text-white overflow-hidden hover:bg-zinc-900 transition-all shadow-xl"
              >
                <div className="relative z-10 flex flex-col items-start gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">Initialize</span>
                  <div className="flex items-center gap-4">
                     <span className="text-2xl font-bold tracking-tighter">START THE TOUR</span>
                     <ArrowRight className="w-6 h-6 transform group-hover:translate-x-2 transition-transform duration-300" />
                  </div>
                </div>
                {/* Hover Background Effect */}
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

// ---------------- SUB-COMPONENTS ----------------

const BuildingStructure: React.FC<{ stage: StoryStage }> = ({ stage }) => {
  // Grid configuration: 3x3 layout
  const gridItems = Array.from({ length: 9 }, (_, i) => i);

  // Compute container transform based on stage
  const getContainerStyle = () => {
    switch(stage) {
      case StoryStage.HERO:
        return { transform: 'rotateX(60deg) rotateZ(45deg) scale(0.9) translateZ(0px)' };
      case StoryStage.ISO:
        return { transform: 'rotateX(60deg) rotateZ(45deg) scale(1) translateZ(0px)' };
      case StoryStage.ROTATE:
        return { transform: 'rotateX(60deg) rotateZ(135deg) scale(0.9) translateZ(0px)' };
      case StoryStage.EXPLODE:
        return { transform: 'rotateX(55deg) rotateZ(45deg) scale(0.7) translateZ(0px)' };
      case StoryStage.RETURN:
        return { transform: 'rotateX(60deg) rotateZ(45deg) scale(0.9) translateZ(0px)' };
      case StoryStage.PLAN:
        return { transform: 'rotateX(0deg) rotateZ(0deg) scale(0.8) translateZ(0px)' }; // Flat
      default:
        return {};
    }
  };

  return (
    <div className="relative w-[300px] h-[300px] md:w-[400px] md:h-[400px] transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
         style={{ perspective: '3000px', transformStyle: 'preserve-3d' }}>
       
       <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{ transformStyle: 'preserve-3d', ...getContainerStyle() }}>
          
          {/* The Grid of Rooms */}
          <div className="grid grid-cols-3 gap-4 w-full h-full" style={{ transformStyle: 'preserve-3d' }}>
            {gridItems.map((i) => (
              <BuildingBlock key={i} index={i} stage={stage} />
            ))}
          </div>
       </div>
    </div>
  );
};

const BuildingBlock: React.FC<{ index: number; stage: StoryStage }> = ({ index, stage }) => {
  // Determine position in 3x3 grid (0-2 row, 0-2 col)
  const row = Math.floor(index / 3);
  const col = index % 3;
  
  // Calculate relative position from center (1,1) for explosion direction
  const xDir = col - 1; 
  const yDir = row - 1; 

  const isCenter = index === 4;

  // Determine individual block transform based on stage
  const getBlockTransform = () => {
    switch (stage) {
      case StoryStage.HERO:
      case StoryStage.ISO:
      case StoryStage.ROTATE:
      case StoryStage.RETURN:
        // Default packed state
        return 'translate3d(0,0,0)';
      
      case StoryStage.EXPLODE:
        // Spread out based on grid position + Z lift
        const zLift = isCenter ? 0 : (index % 2 === 0 ? 60 : 30); 
        return `translate3d(${xDir * 80}%, ${yDir * 80}%, ${zLift}px)`;

      case StoryStage.PLAN:
        // Flat
        return 'translate3d(0,0,0)';
    }
  };

  // 3D Cube Dimensions
  // We'll effectively extrude the grid cell UPWARDS (positive Z)
  const cubeHeight = stage === StoryStage.PLAN ? 2 : 60; // Flatten in plan view
  const wallColor = isCenter ? 'bg-zinc-900' : 'bg-white/80';
  const borderColor = isCenter ? 'border-zinc-700' : 'border-zinc-300';
  const topColor = isCenter ? 'bg-black' : 'bg-white';

  return (
    <div 
      className="relative w-full h-full transition-all duration-[1000ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]"
      style={{
        transitionDelay: `${index * STAGGER_DELAY}ms`,
        transform: getBlockTransform(),
        transformStyle: 'preserve-3d',
      }}
    >
      {/* 
         CUBE CONSTRUCTION 
         Assume the div itself is the base (Z=0).
         We build walls UP from it.
      */}

      {/* TOP FACE (The Roof) */}
      <div 
        className={`absolute inset-0 border ${borderColor} ${topColor} transition-all duration-700`}
        style={{ transform: `translateZ(${cubeHeight}px)` }}
      >
        {/* Inner detail on roof */}
        {!isCenter && (
          <div className="absolute inset-2 border border-dashed border-zinc-200 opacity-50"></div>
        )}
      </div>

      {/* SOUTH WALL (Front) */}
      <div 
        className={`absolute bottom-0 left-0 w-full border ${borderColor} ${wallColor} origin-bottom transition-all duration-700`}
        style={{ height: `${cubeHeight}px`, transform: 'rotateX(90deg)' }}
      ></div>

      {/* EAST WALL (Right) */}
      <div 
        className={`absolute top-0 right-0 h-full border ${borderColor} ${wallColor} origin-right transition-all duration-700`}
        style={{ width: `${cubeHeight}px`, transform: 'rotateY(90deg)' }}
      ></div>

      {/* WEST WALL (Left) */}
      <div 
        className={`absolute top-0 left-0 h-full border ${borderColor} ${wallColor} origin-left transition-all duration-700`}
        style={{ width: `${cubeHeight}px`, transform: 'rotateY(-90deg)' }}
      ></div>

      {/* NORTH WALL (Back) */}
      <div 
        className={`absolute top-0 left-0 w-full border ${borderColor} ${wallColor} origin-top transition-all duration-700`}
        style={{ height: `${cubeHeight}px`, transform: 'rotateX(-90deg)' }}
      ></div>

    </div>
  );
};