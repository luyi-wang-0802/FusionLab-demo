import React from 'react';
import { ViewState, NavItem } from '../types';
import { Menu, X, Disc } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

const navItems: NavItem[] = [
  { id: ViewState.STORY, label: 'Story' },
  { id: ViewState.TOUR, label: 'Tour' },
  { id: ViewState.THREE_D_VIEWER, label: '3D Viewer' },
  { id: ViewState.EVENT, label: 'Event' },
  { id: ViewState.BOOKING, label: 'Booking' },
  { id: ViewState.SMART_BUILDING, label: 'Smart Building' },
];

export const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-white/90 backdrop-blur-sm border-b border-zinc-100">
      <div className="w-full px-6 md:px-12 h-24 flex items-center justify-between">
        {/* Logo */}
        <div 
          className="group flex items-center gap-3 cursor-pointer select-none"
          onClick={() => onNavigate(ViewState.STORY)}
        >
          <Disc className={`w-5 h-5 transition-transform duration-700 ${currentView === ViewState.STORY ? 'animate-spin' : ''}`} />
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tighter leading-none">FUSIONLAB</span>
          </div>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-1">
          {navItems.map((item, index) => (
            <React.Fragment key={item.id}>
               <button
                onClick={() => onNavigate(item.id)}
                className={`relative px-5 py-2 text-xs font-mono uppercase tracking-widest transition-all duration-300 overflow-hidden group ${
                  currentView === item.id 
                    ? 'text-white bg-black' 
                    : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
                }`}
              >
                <span className="relative z-10">{item.label}</span>
                {currentView === item.id && (
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-white transform rotate-45 translate-y-1 translate-x-1"></span>
                )}
              </button>
              {index < navItems.length - 1 && <span className="text-zinc-200 text-[10px] last:hidden">/</span>}
            </React.Fragment>
          ))}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden">
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 border border-zinc-200">
            {isMobileMenuOpen ? <X className="text-black" size={20} /> : <Menu className="text-black" size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-24 left-0 w-full bg-white h-[calc(100vh-6rem)] border-b border-zinc-200 p-6 flex flex-col space-y-2 overflow-y-auto">
          {navItems.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`text-left text-3xl font-bold tracking-tighter py-6 border-b border-zinc-100 flex justify-between items-center group ${
                currentView === item.id ? 'text-black' : 'text-zinc-400'
              }`}
            >
              <span>{item.label}</span>
              <span className="text-xs font-mono opacity-0 group-hover:opacity-100 transition-opacity">0{idx + 1}</span>
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};