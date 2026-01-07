import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, YAxis, CartesianGrid } from 'recharts';

const dataCapacity = [
  { name: 'Study', value: 45 },
  { name: 'Collab', value: 30 },
  { name: 'Event', value: 25 },
];

const dataAcoustics = [
  { name: 'Lobby', val: 65 },
  { name: 'Quiet', val: 30 },
  { name: 'Studio', val: 45 },
  { name: 'Meet', val: 50 },
];

const COLORS = ['#18181b', '#52525b', '#a1a1aa']; // Zinc-900, Zinc-600, Zinc-400

export const Technical: React.FC = () => {
  return (
    <div className="min-h-screen pt-32 px-6 md:px-12 pb-20 max-w-[1920px] mx-auto">
      
      <div className="mb-12">
        <h2 className="text-4xl font-bold tracking-tighter mb-2">SYSTEM SPECS</h2>
        <div className="flex gap-4 font-mono text-xs text-zinc-400 uppercase">
          <span>Last Updated: 14:00:21</span>
          <span>|</span>
          <span>Region: EU-West</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Specs Table */}
        <div className="lg:col-span-1 border border-zinc-200 p-8 bg-zinc-50/50 backdrop-blur-sm">
          <h3 className="text-xs font-mono font-bold text-black uppercase tracking-widest mb-8 border-b border-black pb-2">Infrastructure Data</h3>
          <ul className="space-y-6 font-mono text-sm">
            <li className="flex justify-between items-center group cursor-default">
              <span className="text-zinc-500">Total Area</span>
              <span className="font-bold border-b border-dashed border-zinc-300 group-hover:border-black transition-colors">1,250 m²</span>
            </li>
            <li className="flex justify-between items-center group cursor-default">
              <span className="text-zinc-500">Origin Date</span>
              <span className="font-bold border-b border-dashed border-zinc-300 group-hover:border-black transition-colors">1924</span>
            </li>
            <li className="flex justify-between items-center group cursor-default">
              <span className="text-zinc-500">Refit Date</span>
              <span className="font-bold border-b border-dashed border-zinc-300 group-hover:border-black transition-colors">2024</span>
            </li>
            <li className="flex justify-between items-center group cursor-default">
              <span className="text-zinc-500">Green Cert</span>
              <span className="font-bold border-b border-dashed border-zinc-300 group-hover:border-black transition-colors">LEED GOLD</span>
            </li>
            <li className="flex justify-between items-center group cursor-default">
              <span className="text-zinc-500">Air Quality</span>
              <span className="font-bold border-b border-dashed border-zinc-300 group-hover:border-black transition-colors">AQI 98</span>
            </li>
          </ul>

          <div className="mt-12">
             <h3 className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest mb-4">Schematics [Download]</h3>
             <div className="grid grid-cols-1 gap-2">
               {['LEVEL_01.DWG', 'LEVEL_02.DWG', 'MEP_SYSTEM.PDF'].map((file) => (
                 <button key={file} className="text-left text-xs font-mono border border-zinc-200 p-2 hover:bg-black hover:text-white transition-colors flex justify-between items-center">
                   {file}
                   <span className="text-[10px]">↓</span>
                 </button>
               ))}
             </div>
          </div>
        </div>

        {/* Right Col: Charts */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="border border-zinc-200 p-8">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest mb-6">Space Allocation</h3>
            <div className="h-48 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dataCapacity}
                    innerRadius={50}
                    outerRadius={70}
                    dataKey="value"
                    stroke="none"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {dataCapacity.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="text-center">
                   <span className="block text-2xl font-bold">100%</span>
                   <span className="text-[10px] font-mono text-zinc-400">UTILIZATION</span>
                 </div>
              </div>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {dataCapacity.map((item, i) => (
                 <div key={i} className="flex items-center gap-2">
                   <div className="w-2 h-2" style={{backgroundColor: COLORS[i]}}></div>
                   <span className="text-[10px] font-mono uppercase">{item.name}</span>
                 </div>
              ))}
            </div>
          </div>

          <div className="border border-zinc-200 p-8">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest mb-6">Acoustic Levels (dB)</h3>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dataAcoustics}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis dataKey="name" tick={{fontSize: 10, fontFamily: 'monospace'}} axisLine={false} tickLine={false} dy={10} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: '#f4f4f5'}} 
                    contentStyle={{backgroundColor: '#000', border: 'none', color: '#fff', fontSize: '10px', fontFamily: 'monospace'}}
                    itemStyle={{color: '#fff'}}
                  />
                  <Bar dataKey="val" fill="#18181b" barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 h-48 bg-black relative overflow-hidden group border border-zinc-900">
             <div className="absolute inset-0 opacity-30 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
             <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500">
                <p className="font-mono text-xs tracking-[0.2em] animate-pulse">RENDERING MAP VISUALIZATION</p>
                <div className="mt-2 w-32 h-1 bg-zinc-800 rounded-full overflow-hidden">
                   <div className="h-full bg-zinc-400 w-1/2 animate-[shimmer_2s_infinite]"></div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};