import React from 'react';
import { SimState, ProcessStep } from '../types';
import { Activity, Thermometer, Gauge, Droplets, RotateCw, Video } from 'lucide-react';
import { STEPS_CONFIG } from '../constants';

interface DashboardProps {
  state: SimState;
  onPlayPause: () => void;
  onNext: () => void;
  onReset: () => void;
  onRecord: () => void;
  isRecording: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onPlayPause, onNext, onReset, onRecord, isRecording }) => {
  const currentConfig = STEPS_CONFIG[state.step];
  
  // Dynamic color for the header based on intensity
  const headerColor = state.step === ProcessStep.REACTION ? 'text-red-400' 
    : state.step === ProcessStep.FEEDING ? 'text-orange-400'
    : 'text-blue-400';

  return (
    <div className="absolute bottom-0 left-0 w-full p-6 pointer-events-none">
      <div className="flex items-end justify-between">
        
        {/* Left: Real-time Metrics */}
        <div className="flex gap-4 mb-2 pointer-events-auto">
           {/* Temp */}
           <div className="bg-slate-800/90 backdrop-blur border border-slate-700 p-3 rounded-lg w-28 text-center shadow-lg">
              <div className="text-slate-400 text-xs mb-1 flex justify-center items-center gap-1 font-bold"><Thermometer size={12}/> TEMP</div>
              <div className="text-2xl font-mono font-bold text-slate-100">{state.temperature}°C</div>
           </div>
           {/* Pressure */}
           <div className="bg-slate-800/90 backdrop-blur border border-slate-700 p-3 rounded-lg w-28 text-center shadow-lg">
              <div className="text-slate-400 text-xs mb-1 flex justify-center items-center gap-1 font-bold"><Gauge size={12}/> PRESS</div>
              <div className="text-2xl font-mono font-bold text-slate-100">{state.pressure} <span className="text-xs text-slate-500">MPa</span></div>
           </div>
           {/* Efficiency */}
           <div className="bg-slate-800/90 backdrop-blur border border-slate-700 p-3 rounded-lg w-28 text-center shadow-lg">
              <div className="text-slate-400 text-xs mb-1 flex justify-center items-center gap-1 font-bold"><Droplets size={12}/> HEAT REC</div>
              <div className={`text-2xl font-mono font-bold ${state.step >= ProcessStep.FEEDING ? 'text-green-400' : 'text-slate-500'}`}>
                {state.step >= ProcessStep.FEEDING ? '40%' : '0%'}
              </div>
           </div>
        </div>

        {/* Center Spacer */}
        <div className="flex-1"></div>

        {/* Right: Process Status Control */}
        <div className="bg-slate-800/90 backdrop-blur-md border border-slate-700 rounded-xl p-6 w-1/3 pointer-events-auto shadow-2xl shadow-black/50">
           <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold uppercase tracking-widest ${headerColor} flex items-center gap-2`}>
                 <Activity size={20} />
                 {currentConfig.title.split(' ')[0]}
              </h2>
              <div className="text-xs text-slate-500 font-mono">STEP {state.step} / 5</div>
           </div>
           
           <p className="text-slate-300 text-sm mb-6 min-h-[40px] font-medium leading-relaxed">
             {currentConfig.description}
           </p>

           <div className="flex gap-2">
             <button 
               onClick={onPlayPause}
               className={`flex-1 px-4 py-2 rounded font-bold text-sm transition-all shadow-sm ${
                 state.isPlaying 
                 ? 'bg-slate-700 hover:bg-slate-600 text-slate-300' 
                 : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/50'
               }`}
             >
               {state.isPlaying ? 'PAUSE' : 'PLAY SIMULATION'}
             </button>
             <button 
               onClick={onNext}
               disabled={state.isPlaying}
               className="px-4 py-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded text-slate-300 disabled:opacity-50 text-sm font-medium"
             >
               NEXT STEP
             </button>
             <button 
                onClick={onReset}
                className="p-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded text-slate-400 hover:text-red-400"
                title="Reset"
             >
                <RotateCw size={18} />
             </button>
             <button
                onClick={onRecord}
                disabled={isRecording}
                className={`p-2 border border-slate-600 rounded text-sm font-medium transition-all ${isRecording ? 'bg-red-900/50 text-red-400 border-red-800 animate-pulse' : 'bg-slate-700 hover:bg-slate-600 text-slate-300'}`}
                title="Export MP4/Video"
             >
                <Video size={18} />
             </button>
           </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;