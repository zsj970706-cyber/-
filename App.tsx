import React, { useState, useEffect, useRef } from 'react';
import ProcessDiagram from './components/ProcessDiagram';
import Dashboard from './components/Dashboard';
import { ProcessStep, SimState } from './types';
import { STEPS_CONFIG } from './constants';
import { getNextSimState } from './services/simulationService';

const App: React.FC = () => {
  const [state, setState] = useState<SimState>({
    step: ProcessStep.IDLE,
    temperature: 20,
    pressure: 0.1,
    timeElapsed: 0,
    isPlaying: false
  });

  const [isRecording, setIsRecording] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Simulation Loop
  useEffect(() => {
    if (state.isPlaying) {
      const currentStepDuration = STEPS_CONFIG[state.step].duration;
      
      timerRef.current = setTimeout(() => {
        setState(prev => {
          const nextStep = prev.step === ProcessStep.FILTRATION ? ProcessStep.IDLE : prev.step + 1;
          
          // Stop recording if we loop back to IDLE
          if (isRecording && nextStep === ProcessStep.IDLE) {
             stopRecording();
             return { ...prev, step: nextStep, isPlaying: false };
          }

          const simData = getNextSimState(nextStep);
          return {
            ...prev,
            step: nextStep,
            ...simData
          };
        });
      }, currentStepDuration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [state.step, state.isPlaying, isRecording]);

  const handlePlayPause = () => {
    setState(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleNext = () => {
    setState(prev => {
      const nextStep = prev.step === ProcessStep.FILTRATION ? ProcessStep.IDLE : prev.step + 1;
      const simData = getNextSimState(nextStep);
      return { ...prev, step: nextStep, ...simData, isPlaying: false };
    });
  };

  const handleReset = () => {
    setState({
      step: ProcessStep.IDLE,
      temperature: 20,
      pressure: 0.1,
      timeElapsed: 0,
      isPlaying: false
    });
  };

  // --- Recording Logic ---
  const handleRecord = async () => {
    try {
      // 1. Ask user to select screen/tab to record
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 }
      });
      
      // 2. Setup Recorder
      const options = { mimeType: 'video/webm;codecs=vp9' };
      // Fallback if vp9 not supported
      if (!MediaRecorder.isTypeSupported(options.mimeType)) {
         // Try common alternatives
         if (MediaRecorder.isTypeSupported('video/webm')) {
            options.mimeType = 'video/webm';
         } else if (MediaRecorder.isTypeSupported('video/mp4')) {
            options.mimeType = 'video/mp4';
         } else {
            // Default browser choice
            delete (options as any).mimeType; 
         }
      }
      
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      recordedChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const mimeType = mediaRecorder.mimeType || 'video/webm';
        const blob = new Blob(recordedChunksRef.current, {
          type: mimeType
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        document.body.appendChild(a);
        a.style.display = 'none';
        a.href = url;
        
        // Guess extension based on mimeType
        const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
        a.download = `industrial_sim_recording.${ext}`;
        
        a.click();
        window.URL.revokeObjectURL(url);
        
        // Stop all tracks to clear "sharing" indicator
        stream.getTracks().forEach(track => track.stop());
        setIsRecording(false);
      };

      // 3. Start Recording & Simulation
      mediaRecorder.start();
      setIsRecording(true);
      
      // Reset to start and play
      setState({
        step: ProcessStep.IDLE,
        temperature: 20,
        pressure: 0.1,
        timeElapsed: 0,
        isPlaying: true // Auto play
      });

    } catch (err) {
      console.error("Error starting recording:", err);
      alert("无法启动录屏。当前环境限制了屏幕录制权限，或者您取消了选择。\n\n技术错误信息: " + (err instanceof Error ? err.message : String(err)));
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="relative w-screen h-screen bg-slate-900 flex flex-col items-center justify-center overflow-hidden">
      
      {/* Background Ambience - Dark Mode */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 -z-10" />
      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 via-slate-900 to-slate-900 pointer-events-none" />
      
      {/* Header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none z-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-100 tracking-tight drop-shadow-lg">
            亚临界水热解有机废弃物处理工艺
          </h1>
          <p className="text-slate-400 text-sm mt-1 tracking-wider uppercase font-medium">
            Subcritical Hydrothermal Hydrolysis of Organic Waste Process
          </p>
        </div>
      </div>

      {/* Main Visualization */}
      <div className="w-full h-full max-w-7xl max-h-[800px] p-4 flex items-center justify-center pt-20 pb-40">
        <ProcessDiagram step={state.step} />
      </div>

      {/* Dashboard Controls */}
      <Dashboard 
        state={state} 
        onPlayPause={handlePlayPause} 
        onNext={handleNext}
        onReset={handleReset}
        onRecord={handleRecord}
        isRecording={isRecording}
      />
      
    </div>
  );
};

export default App;