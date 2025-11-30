import React from 'react';
import { ProcessStep, FluidColor, SCENE_WIDTH, SCENE_HEIGHT } from '../types';
import { Flame } from 'lucide-react';

interface ProcessDiagramProps {
  step: ProcessStep;
}

// Reusable Stirrer Component
const Stirrer: React.FC<{ 
  x: number; 
  y: number; 
  height: number; 
  active: boolean; 
  scale?: number;
  part?: 'motor' | 'shaft' | 'all';
}> = ({ x, y, height, active, scale = 1, part = 'all' }) => {
  
  const renderMotor = () => (
    <g className="drop-shadow-xl" filter="drop-shadow(0 4px 4px rgba(0,0,0,0.5))">
      {/* Mounting Flange */}
      <rect x="-24" y="-2" width="48" height="6" rx="1" fill="#94a3b8" stroke="#1e293b" strokeWidth="1" />
      {/* Mount Stand */}
      <rect x="-14" y="-10" width="28" height="8" fill="#334155" stroke="#0f172a" strokeWidth="1" />
      {/* Housing */}
      <rect x="-20" y="-55" width="40" height="45" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1" />
      {/* Fins */}
      <line x1="-14" y1="-55" x2="-14" y2="-10" stroke="#1e293b" strokeWidth="1" />
      <line x1="-7" y1="-55" x2="-7" y2="-10" stroke="#1e293b" strokeWidth="1" />
      <line x1="0" y1="-55" x2="0" y2="-10" stroke="#1e293b" strokeWidth="1" />
      <line x1="7" y1="-55" x2="7" y2="-10" stroke="#1e293b" strokeWidth="1" />
      <line x1="14" y1="-55" x2="14" y2="-10" stroke="#1e293b" strokeWidth="1" />
      {/* Cowling */}
      <path d="M -20 -55 Q 0 -65 20 -55 L 20 -50 L -20 -50 Z" fill="#334155" stroke="#1e293b" strokeWidth="1" />
      {/* Box */}
      <rect x="20" y="-45" width="12" height="16" rx="1" fill="#334155" stroke="#0f172a" strokeWidth="1" />
    </g>
  );

  const renderShaft = () => (
    <g opacity="1"> 
      {/* Shaft */}
      <rect x="-3" y="0" width="6" height={height} fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.5" />
      
      {/* Blades Group */}
      <g>
         {active ? (
           <g 
             className="animate-mix" 
             style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
           >
             {/* Bottom Impeller */}
             <g transform={`translate(0, ${height - 15})`}>
                <path 
                  d="M -45 0 C -45 -10 -15 -10 0 0 C 15 10 45 10 45 0 L 45 8 C 45 18 15 18 0 8 C -15 -8 -45 -8 -45 0 Z" 
                  fill="#f1f5f9" 
                  stroke="#1e293b" 
                  strokeWidth="1"
                />
             </g>
             {/* Top Impeller */}
             {height > 100 && (
               <g transform={`translate(0, ${height * 0.5})`}>
                 <path 
                   d="M -35 -4 C -35 -12 -12 -12 0 -4 C 12 4 35 4 35 -4 L 35 4 C 35 12 12 12 0 4 C -12 -4 -35 -4 -35 -4 Z" 
                   fill="#f1f5f9" 
                   stroke="#1e293b" 
                   strokeWidth="1"
                 />
               </g>
             )}
           </g>
         ) : (
           <g>
             {/* Static */}
             <path transform={`translate(0, ${height - 15})`} d="M -45 0 L 45 0 L 45 8 L -45 8 Z" fill="#f1f5f9" stroke="#1e293b" strokeWidth="1" />
             {height > 100 && (
                <path transform={`translate(0, ${height * 0.5})`} d="M -35 -4 L 35 -4 L 35 4 L -35 4 Z" fill="#f1f5f9" stroke="#1e293b" strokeWidth="1" />
             )}
           </g>
         )}
      </g>
    </g>
  );

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {(part === 'all' || part === 'shaft') && renderShaft()}
      {(part === 'all' || part === 'motor') && renderMotor()}
    </g>
  );
};

// Valve Component with Optimized Directional Steam Flow Animation
type FlowDirection = 'up' | 'down' | 'left' | 'right';

const Valve: React.FC<{ x: number; y: number; isOpen: boolean; flowDirection?: FlowDirection }> = ({ x, y, isOpen, flowDirection = 'right' }) => {
  
  // Calculate precise physics for the steam jet based on direction
  const getSteamPhysics = () => {
    const startOffset = 8; // Start slightly outside the valve center
    const jetLength = 35;  // How far the steam travels
    
    switch (flowDirection) {
      case 'up':    return { x: 0, y: -startOffset, dx: 0, dy: -jetLength };
      case 'down':  return { x: 0, y: startOffset,  dx: 0, dy: jetLength };
      case 'left':  return { x: -startOffset, y: 0, dx: -jetLength, dy: 0 };
      case 'right': 
      default:      return { x: startOffset,  y: 0, dx: jetLength, dy: 0 };
    }
  };

  const p = getSteamPhysics();

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Valve Body (Bowtie shape) */}
      <path d="M -8 -6 L -8 6 L 8 -6 L 8 6 Z" fill="#64748b" stroke="#475569" strokeWidth="1" />
      {/* Stem */}
      <line x1="0" y1="0" x2="0" y2="-14" stroke="#94a3b8" strokeWidth="2" />
      
      {/* Handle Wheel */}
      <g transform="translate(0, -14)">
         <circle cx="0" cy="0" r="8" fill={isOpen ? "#22c55e" : "#ef4444"} stroke="#0f172a" strokeWidth="1" className="transition-colors duration-500" />
         <g>
           {isOpen && (
              <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="1s" repeatCount="indefinite" />
           )}
           <path d="M -6 0 L 6 0 M 0 -6 L 0 6" stroke="#f8fafc" strokeWidth="1.5" />
         </g>
      </g>
  
      {/* Directional Steam Flow Particles */}
      {isOpen && (
        <g className="pointer-events-none">
           {/* Generate multiple particles for a "jet" effect */}
           {[0, 1, 2].map((i) => (
             <circle key={i} cx={p.x} cy={p.y} r={2 + i} fill="#e2e8f0" opacity="0.6" filter="blur(2px)">
               {/* Movement Animation */}
               <animate 
                 attributeName="cx" 
                 from={p.x} 
                 to={p.x + p.dx} 
                 dur={`${0.6 + i * 0.15}s`} 
                 begin={`${i * 0.1}s`}
                 repeatCount="indefinite" 
               />
               <animate 
                 attributeName="cy" 
                 from={p.y} 
                 to={p.y + p.dy} 
                 dur={`${0.6 + i * 0.15}s`} 
                 begin={`${i * 0.1}s`}
                 repeatCount="indefinite" 
               />
               {/* Fade Out */}
               <animate attributeName="opacity" values="0.6;0" dur={`${0.6 + i * 0.15}s`} begin={`${i * 0.1}s`} repeatCount="indefinite" />
               {/* Expansion */}
               <animate attributeName="r" values={`${2+i};${5+i*2}`} dur={`${0.6 + i * 0.15}s`} begin={`${i * 0.1}s`} repeatCount="indefinite" />
             </circle>
           ))}
        </g>
      )}
    </g>
  );
};

// Pipe Label
const PipeLabel: React.FC<{ 
  x: number; 
  y: number; 
  text: string; 
  color?: string; 
  align?: 'middle' | 'start' | 'end';
  active?: boolean;
}> = ({ x, y, text, color = "#94a3b8", align = 'middle', active = false }) => (
  <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
    <g className={active ? "animate-label-pulse" : ""}>
        <rect 
          x={align === 'middle' ? -60 : align === 'start' ? 0 : -120} 
          y="-14" 
          width="120" 
          height="28" 
          rx="4" 
          fill="#0f172a" 
          fillOpacity="0.95" 
          stroke={active ? color : "#475569"} 
          strokeWidth={active ? 2 : 1} 
        />
        <text 
          x={align === 'middle' ? 0 : align === 'start' ? 60 : -60} 
          y="5" 
          textAnchor="middle" 
          fill={active ? color : "#cbd5e1"} 
          fontSize="13" 
          fontWeight="bold" 
          fontFamily="sans-serif"
        >
          {text}
        </text>
    </g>
  </g>
);

const ProcessDiagram: React.FC<ProcessDiagramProps> = ({ step }) => {
  const getPipeColor = (activeSteps: ProcessStep[], defaultColor: string, activeColor: string) => {
    return activeSteps.includes(step) ? activeColor : defaultColor;
  };

  const isFlowing = (activeSteps: ProcessStep[]) => activeSteps.includes(step);

  // --- DIMENSIONS & LAYOUT ---
  const BASE_Y = 400; 

  // 1. Storage Tank
  const STORAGE_W = 220;
  const STORAGE_H = 240;
  const STORAGE_X = 60;
  const STORAGE_Y = BASE_Y - STORAGE_H; 

  // 2. Preheat Tank
  const PREHEAT_W = 180;
  const PREHEAT_H = 220;
  const PREHEAT_X = 380; 
  const PREHEAT_Y = BASE_Y - PREHEAT_H; 

  // 3. Hydrolysis Tank
  const HYDRO_W = 210;
  const HYDRO_H = 260;
  const HYDRO_X = 660; 
  const HYDRO_Y = BASE_Y - HYDRO_H; 

  // Boiler Position
  const BOILER_X = 725; 
  const BOILER_Y = 500; 
  
  // Flash Tank
  const FLASH_X = 950; 
  const FLASH_Y = 180;

  // Filter Press
  const FILTER_PRESS_X = 1080;

  const FILTER_COMPONENT_X = 330; 

  // --- PIPING CALCULATIONS ---

  // 1. Feed Pipe
  const storageOutX = STORAGE_X + STORAGE_W / 2;
  const feedPipeY = BASE_Y + 60; 
  
  const preheatInX = PREHEAT_X + 40;
  const preheatInY = PREHEAT_Y; 

  const verticalRiseX = PREHEAT_X - 25; 
  
  const feedPipePart1 = `M ${storageOutX} ${BASE_Y} L ${storageOutX} ${feedPipeY} L ${FILTER_COMPONENT_X} ${feedPipeY}`;
  const feedPipePart2 = `
    M ${FILTER_COMPONENT_X + 20} ${feedPipeY} 
    L ${verticalRiseX} ${feedPipeY} 
    L ${verticalRiseX} ${PREHEAT_Y - 30} 
    L ${preheatInX} ${PREHEAT_Y - 30} 
    L ${preheatInX} ${preheatInY}
  `;

  // 2. Transfer Pipe
  const preheatOutX = PREHEAT_X + 80;
  const gapX = 610; 
  const transferTopY = 140; 
  const hydroInX = HYDRO_X + 40;
  
  const transferPipe = `
    M ${preheatOutX} ${BASE_Y} 
    L ${preheatOutX} ${BASE_Y + 30} 
    L ${gapX} ${BASE_Y + 30} 
    L ${gapX} ${transferTopY} 
    L ${hydroInX} ${transferTopY} 
    L ${hydroInX} ${HYDRO_Y}
  `;

  // 3. Boiler -> Preheat (Aux Steam)
  const boilerSteamOutX = BOILER_X;
  const preheatSteamInX = PREHEAT_X + 40; 
  const boilerToPreheatPipe = `
    M ${boilerSteamOutX} ${BOILER_Y + 30} 
    L ${boilerSteamOutX} ${BOILER_Y + 50}
    L ${preheatSteamInX} ${BOILER_Y + 50} 
    L ${preheatSteamInX} ${BASE_Y}
  `;
  const auxValveX = 520;

  // 4. Boiler -> Hydrolysis (Main Steam)
  const boilerMainX = BOILER_X + 40;
  const hydroSteamInX = HYDRO_X + HYDRO_W / 2;
  const boilerPipeMain = `
    M ${boilerMainX} ${BOILER_Y} 
    L ${boilerMainX} ${BASE_Y + 10} 
    L ${hydroSteamInX} ${BASE_Y + 10}
    L ${hydroSteamInX} ${BASE_Y - 5}
  `;
  const mainValveX = boilerMainX;
  const mainValveY = BOILER_Y - 30;

  // 5. Steam Return
  const preheatSteamRetX = PREHEAT_X + PREHEAT_W - 30;
  const steamReturnPipe = `M ${FLASH_X + 50} ${FLASH_Y} L ${FLASH_X + 50} 50 L ${preheatSteamRetX} 50 L ${preheatSteamRetX} ${PREHEAT_Y}`; 

  // 6. Discharge
  const hydroOutX = HYDRO_X + HYDRO_W - 30;
  const dischargePipe = `
    M ${hydroOutX} ${BASE_Y} 
    L ${hydroOutX} ${BASE_Y + 20} 
    L ${FLASH_X} ${BASE_Y + 20}
    L ${FLASH_X} ${FLASH_Y + 20}
  `;

  // 7. Flash -> Filter Press
  const flashBottomX = FLASH_X + 50;
  const flashBottomY = FLASH_Y + 150; 
  const filterPipe = `M ${flashBottomX} ${flashBottomY} L ${flashBottomX} ${flashBottomY + 20} L ${FILTER_PRESS_X} ${flashBottomY + 20}`; 

  // 8. Outputs (Solid Left, Liquid Right)
  const outputLabelY = 465;
  const jogY = 400;
  const solidOutPipe = `M ${FILTER_PRESS_X + 25} 380 L ${FILTER_PRESS_X + 25} ${jogY} L ${FILTER_PRESS_X - 20} ${jogY} L ${FILTER_PRESS_X - 20} 450`;
  const liquidOutPipe = `M ${FILTER_PRESS_X + 75} 380 L ${FILTER_PRESS_X + 75} ${jogY} L ${FILTER_PRESS_X + 100} ${jogY} L ${FILTER_PRESS_X + 100} 450`;


  // Step Logic
  const isBoilerActive = step === ProcessStep.REACTION || step === ProcessStep.LINKAGE;
  const isPreheatSteamActive = step === ProcessStep.FEEDING;
  const isFeeding = step === ProcessStep.FEEDING;
  const isStirring = step !== ProcessStep.IDLE && step !== ProcessStep.FILTRATION;
  const isTransfer = step === ProcessStep.REACTION;
  const isSteamRecovery = step === ProcessStep.FEEDING || step === ProcessStep.FLASHING;
  const isDischarge = step === ProcessStep.FLASHING;
  const isFiltration = step === ProcessStep.FILTRATION;
  const PIPE_EMPTY = FluidColor.EMPTY;

  // Render Helpers
  const renderDomeTank = (x: number, y: number, w: number, h: number, title: string, subtitle: string, fillLevel: boolean, temp?: string) => {
    const pathD = `M 0,30 Q ${w/2},-20 ${w},30 L ${w},${h-30} Q ${w/2},${h+20} 0,${h-30} Z`;
    
    const stirrerY = 5;
    const safeShaftHeight = (h - 80) / 1.2;

    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Layer 1: Interior/Back */}
        <path d={pathD} fill="#1e293b" />

        {/* Layer 2: Shaft & Blades (Inside) */}
        <Stirrer x={w/2} y={stirrerY} height={safeShaftHeight} active={isStirring} scale={1.2} part="shaft" />

        {/* Layer 3: Fluid (Inside) */}
        {fillLevel && (
           <path d={pathD} fill={FluidColor.PREHEAT} opacity="0.3" transform="scale(0.95) translate(4, 10)" />
        )}

        {/* Layer 4: Shell/Glass (Front) */}
        <path d={pathD} fill="url(#metal-gradient)" stroke="#94a3b8" strokeWidth="3" fillOpacity="0.3" />
        
        {/* Layer 5: Motor (Top) */}
        <Stirrer x={w/2} y={stirrerY} height={safeShaftHeight} active={isStirring} scale={1.2} part="motor" />
        
        {/* Text Labels */}
        <text x={w/2} y={h/2} textAnchor="middle" fill="#cbd5e1" fontSize="22" fontWeight="900" style={{textShadow: '0 2px 4px rgba(0,0,0,0.8)'}}>{title}</text>
        <text x={w/2} y={h/2 + 15} textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="bold">{subtitle}</text>
        
        {temp && (
           <text 
             x={w/2} 
             y={h - 25} 
             textAnchor="middle" 
             fill="#ff2222" 
             fontSize="18" 
             fontWeight="900" 
             className="animate-pulse"
             style={{ filter: 'drop-shadow(0 0 4px rgba(255, 34, 34, 0.8))' }}
           >
             {temp}
           </text>
        )}
      </g>
    );
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <svg 
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} 
        className="w-full h-full drop-shadow-xl"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="metal-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" /> 
            <stop offset="50%" stopColor="#cbd5e1" /> 
            <stop offset="100%" stopColor="#94a3b8" /> 
          </linearGradient>
          
          <linearGradient id="tank-body" x1="0%" y1="0%" x2="100%" y2="0%">
             <stop offset="0%" stopColor="#64748b" /> 
             <stop offset="30%" stopColor="#94a3b8" /> 
             <stop offset="60%" stopColor="#64748b" /> 
          </linearGradient>
          
          <linearGradient id="boiler-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
             <stop offset="0%" stopColor="#f87171" />
             <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
           <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="1"/>
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* --- PIPES --- */}
         <path 
          d={boilerToPreheatPipe} 
          fill="none" 
          stroke={isPreheatSteamActive ? FluidColor.STEAM : PIPE_EMPTY}
          strokeWidth="4" 
          strokeDasharray="4 4"
          className={isPreheatSteamActive ? 'animate-flow-fast' : ''}
          strokeLinecap="round"
        />
        {/* Aux Valve: Horizontal, Flow LEFT (from Boiler to Preheat) */}
        <Valve x={auxValveX} y={BOILER_Y + 50} isOpen={isPreheatSteamActive} flowDirection="left" />

        <path 
          d={feedPipePart1} 
          fill="none" 
          stroke={getPipeColor([ProcessStep.FEEDING], PIPE_EMPTY, FluidColor.COLD)} 
          strokeWidth="8" 
          strokeDasharray="10 5"
          className={isFlowing([ProcessStep.FEEDING]) ? 'animate-flow' : ''}
          strokeLinecap="round"
        />
        
        {/* Filter Graphic */}
        <g transform={`translate(${FILTER_COMPONENT_X}, ${feedPipeY - 10})`}>
          <rect width="20" height="20" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
          <path d="M 5 0 L 5 20 M 10 0 L 10 20 M 15 0 L 15 20" stroke="#cbd5e1" strokeWidth="1" />
          <text x="10" y="35" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="bold">过滤器</text>
        </g>

        <path 
          d={feedPipePart2} 
          fill="none" 
          stroke={getPipeColor([ProcessStep.FEEDING], PIPE_EMPTY, FluidColor.COLD)} 
          strokeWidth="8" 
          strokeDasharray="10 5"
          className={isFlowing([ProcessStep.FEEDING]) ? 'animate-flow' : ''}
          strokeLinecap="round"
        />

        <path 
          d={transferPipe}
          fill="none" 
          stroke={getPipeColor([ProcessStep.REACTION], PIPE_EMPTY, FluidColor.PREHEAT)} 
          strokeWidth="8" 
          strokeDasharray="10 5"
          className={isFlowing([ProcessStep.REACTION]) ? 'animate-flow' : ''}
          strokeLinecap="round"
        />

        <path 
          d={steamReturnPipe} 
          fill="none" 
          stroke={getPipeColor([ProcessStep.FEEDING, ProcessStep.FLASHING], PIPE_EMPTY, FluidColor.STEAM)} 
          strokeWidth="12" 
          strokeDasharray="20 10"
          className={isFlowing([ProcessStep.FEEDING, ProcessStep.FLASHING]) ? 'animate-flow-fast' : ''}
          filter="drop-shadow(0 0 2px rgba(255,255,255,0.1))"
          strokeLinecap="round"
        />

        <path 
          d={dischargePipe} 
          fill="none" 
          stroke={getPipeColor([ProcessStep.FLASHING], PIPE_EMPTY, FluidColor.HOT)} 
          strokeWidth="8" 
          strokeDasharray="10 5"
          className={isFlowing([ProcessStep.FLASHING]) ? 'animate-flow-fast' : ''}
          strokeLinecap="round"
        />

        <path 
          d={boilerPipeMain} 
          fill="none" 
          stroke={isBoilerActive ? FluidColor.STEAM : PIPE_EMPTY}
          strokeWidth="6" 
          strokeDasharray="4 4"
          className={isBoilerActive ? 'animate-flow-fast' : ''}
          strokeLinecap="round"
        />
        {/* Main Valve: Vertical, Flow UP */}
        <Valve x={mainValveX} y={mainValveY} isOpen={isBoilerActive} flowDirection="up" />

        <path 
          d={filterPipe} 
          fill="none" 
          stroke={getPipeColor([ProcessStep.FILTRATION], PIPE_EMPTY, FluidColor.DISCHARGE)} 
          strokeWidth="8" 
          strokeDasharray="10 5"
          className={isFlowing([ProcessStep.FILTRATION]) ? 'animate-flow' : ''}
          strokeLinecap="round"
        />

        {/* Diaphragm Pump */}
        <g transform={`translate(${flashBottomX + 90}, ${flashBottomY + 20})`}>
          <circle cx="0" cy="0" r="12" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
          <path d="M -6 0 L 6 0 M 0 -6 L 0 6" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="0" cy="0" r="4" fill="#64748b" />
          <text x="0" y="-18" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="bold">隔膜泵</text>
        </g>

        <path d={solidOutPipe} fill="none" stroke={isFiltration ? "#78350f" : PIPE_EMPTY} strokeWidth="6" className={isFiltration ? 'animate-flow' : ''}/>
        <path d={liquidOutPipe} fill="none" stroke={isFiltration ? "#0891b2" : PIPE_EMPTY} strokeWidth="6" className={isFiltration ? 'animate-flow' : ''}/>

        {/* --- EQUIPMENT --- */}

        {/* 0. Boiler */}
        <g transform={`translate(${BOILER_X}, ${BOILER_Y})`}>
          <rect x="0" y="0" width="80" height="60" rx="10" fill="url(#boiler-gradient)" stroke="#ef4444" strokeWidth="2" />
          <path d="M 10 0 L 10 -10 L 70 -10 L 70 0" fill="none" stroke="#b91c1c" strokeWidth="4" />
          <circle cx="40" cy="30" r="15" fill="#7f1d1d" />
          <Flame x="28" y="18" className="text-orange-300 animate-pulse" size={24} />
          <text x="40" y="75" textAnchor="middle" fill="#fca5a5" fontSize="12" fontWeight="bold">锅炉 (Boiler)</text>
        </g>

        {/* 1. Storage Tank - Layered Rendering */}
        <g transform={`translate(${STORAGE_X}, ${STORAGE_Y})`}>
          <rect x="0" y="0" width={STORAGE_W} height={STORAGE_H} rx="12" fill="#1e293b" />
          <Stirrer x={STORAGE_W/2} y={0} height={170} active={isStirring} scale={1.3} part="shaft" />
          <rect x="5" y="10" width={STORAGE_W-10} height={STORAGE_H-20} rx="8" fill={FluidColor.COLD} opacity="0.3" />
          <rect x="0" y="0" width={STORAGE_W} height={STORAGE_H} rx="12" fill="url(#tank-body)" stroke="#94a3b8" strokeWidth="2" fillOpacity="0.3" />
          <Stirrer x={STORAGE_W/2} y={0} height={170} active={isStirring} scale={1.3} part="motor" />
          <text x={STORAGE_W/2} y={STORAGE_H/2} textAnchor="middle" fill="#cbd5e1" fontSize="24" fontWeight="900" style={{textShadow: '0 2px 4px rgba(0,0,0,0.8)'}}>储料桶</text>
          <text x={STORAGE_W/2} y={STORAGE_H/2 + 25} textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">Storage</text>
        </g>

        {/* 2. Preheat Tank */}
        {renderDomeTank(PREHEAT_X, PREHEAT_Y, PREHEAT_W, PREHEAT_H, "预热釜", "Preheat", step >= ProcessStep.FEEDING)}

        {/* 3. Hydrolysis Tank */}
        {(() => {
          let active = false;
          if (step === ProcessStep.REACTION || step === ProcessStep.LINKAGE || step === ProcessStep.FLASHING) {
            active = true;
          }
          return renderDomeTank(HYDRO_X, HYDRO_Y, HYDRO_W, HYDRO_H, "水解釜", "Hydrolysis", step >= ProcessStep.REACTION, "设定温度");
        })()}

        {/* 4. Flash Tank */}
        <g transform={`translate(${FLASH_X}, ${FLASH_Y})`}>
          <path d="M 0,0 L 100,0 L 80,100 L 20,100 Z" fill="url(#tank-body)" stroke="#94a3b8" strokeWidth="2" />
          <path d="M 20,100 L 20,150 L 80,150 L 80,100" fill="url(#tank-body)" stroke="#94a3b8" strokeWidth="2" />
          <text x="50" y="80" textAnchor="middle" fill="#cbd5e1" fontSize="14">旋风闪蒸</text>
          <text x="50" y="95" textAnchor="middle" fill="#cbd5e1" fontSize="10">Flash Tank</text>
          {(step === ProcessStep.FLASHING) && (
             <g>
                <circle cx="50" cy="20" r="30" fill="white" opacity="0.6" filter="blur(10px)" className="animate-pulse" />
                <text x="50" y="-20" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="bold">回收蒸汽</text>
             </g>
          )}
        </g>

        {/* 5. Filter Press (Animated) */}
        <g transform={`translate(${FILTER_PRESS_X}, 300)`}>
          <rect x="0" y="0" width="100" height="80" fill="url(#tank-body)" stroke="#94a3b8" />
          <g transform="translate(100, 20)">
            <rect x="0" y="0" width="20" height="40" fill="#475569" stroke="#94a3b8" />
            <line x1="0" y1="20" x2="-10" y2="20" stroke="#cbd5e1" strokeWidth="8" />
          </g>
          <g className={step === ProcessStep.FILTRATION ? "animate-squeeze" : ""}>
            {[10, 25, 40, 55, 70, 85].map(x => (
              <line key={x} x1={x} y1="5" x2={x} y2="75" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            ))}
          </g>
          <text x="50" y="100" textAnchor="middle" fill="#cbd5e1" fontSize="12">板框压滤机</text>
          
          {step === ProcessStep.FILTRATION && (
            <>
               <circle cx="25" cy="90" r="4" fill="#78350f" className="animate-move-left" />
               <circle cx="25" cy="90" r="4" fill="#78350f" className="animate-move-left" style={{animationDelay: '1s'}} />
               <circle cx="75" cy="90" r="4" fill="#0891b2" className="animate-move-right" />
               <circle cx="75" cy="90" r="4" fill="#0891b2" className="animate-move-right" style={{animationDelay: '1s'}} />
            </>
          )}
        </g>

        {/* --- LABELS --- */}

        <PipeLabel x={160} y={485} text="原料输送" active={isFeeding} />
        
        <PipeLabel x={325} y={340} text="滤后进料" active={isFeeding} />
        
        <PipeLabel x={610} y={450} text="预热浆料" active={isTransfer} />
        
        <PipeLabel x={600} y={50} text="热回收（蒸汽）" active={isSteamRecovery} />

        {/* Main Steam Label: Correctly associated with isBoilerActive */}
        <PipeLabel x={795} y={470} text="主反应蒸汽" color="#fca5a5" active={isBoilerActive} align="start" />

        <PipeLabel x={500} y={575} text="辅助加热蒸汽" color="#fca5a5" active={isPreheatSteamActive} />

        <PipeLabel x={895} y={440} text="高温卸料" color="#ef4444" active={isDischarge} />

        <PipeLabel x={980} y={370} text="物料输送" active={isFiltration} />

        <PipeLabel x={FILTER_PRESS_X - 40} y={outputLabelY} text="固态肥产出" color="#fdba74" active={isFiltration} />
        <PipeLabel x={FILTER_PRESS_X + 120} y={outputLabelY} text="液态肥产出" color="#67e8f9" active={isFiltration} />

      </svg>
    </div>
  );
};

export default ProcessDiagram;