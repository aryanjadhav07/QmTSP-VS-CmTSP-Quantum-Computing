"use client";

import { useState } from "react";
import RouteVisualizer from "../components/RouteVisualizer";

interface SolverResult {
  routes: number[][];
  total_distance: number;
  time_taken: number;
}

export default function Home() {
  const [cities, setCities] = useState(6);
  const [salesmen, setSalesmen] = useState(3);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);

  const [classicalData, setClassicalData] = useState<SolverResult | null>(null);
  const [quantumData, setQuantumData] = useState<SolverResult | null>(null);

  const handleRun = async () => {
    setIsRunning(true);
    setHasRun(false);
    
    try {
      const payload = { cities, salesmen };
      
      const [classicalRes, quantumRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/solve-classical', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }),
        fetch('http://127.0.0.1:8000/solve-quantum', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      ]);

      if (!classicalRes.ok || !quantumRes.ok) {
        throw new Error("Backend returned an error");
      }

      const cData = await classicalRes.json();
      const qData = await quantumRes.json();

      setClassicalData(cData);
      setQuantumData(qData);
      setHasRun(true);
    } catch (error) {
      console.error("Error running simulation:", error);
      alert("Failed to connect to backend APIs. Make sure the FastAPI server is running.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setHasRun(false);
    setIsRunning(false);
    setClassicalData(null);
    setQuantumData(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-cyan-500/30">
      {/* Background glowing effects */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px]" />
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-4 py-8 flex flex-col gap-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Quantum vs Classical TSP
            </h1>
            <p className="text-sm text-slate-400 mt-1">Multi-Salesman Route Optimization Visualizer</p>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md">
            <div className="flex items-center gap-3 px-2">
              <label className="text-sm font-medium text-slate-300">Cities</label>
              <input 
                type="number" 
                value={cities}
                onChange={(e) => setCities(Number(e.target.value))}
                min={3} max={15}
                className="w-16 bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-center text-cyan-300 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
              />
            </div>
            <div className="flex items-center gap-3 px-2 border-l border-white/10">
              <label className="text-sm font-medium text-slate-300">Salesmen</label>
              <input 
                type="number" 
                value={salesmen}
                onChange={(e) => setSalesmen(Number(e.target.value))}
                min={1} max={5}
                className="w-16 bg-slate-900 border border-white/10 rounded-lg px-2 py-1 text-center text-purple-300 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              />
            </div>
            <div className="flex gap-2 pl-2 border-l border-white/10">
              <button 
                onClick={handleRun}
                disabled={isRunning}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                  isRunning 
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed" 
                    : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/20 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                }`}
              >
                {isRunning ? (
                  <svg className="animate-spin h-4 w-4 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                )}
                Run Both
              </button>
              <button 
                onClick={handleReset}
                className="p-2 rounded-xl bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white transition-colors"
                title="Reset"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content - Split Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
          
          {/* VS Badge */}
          <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 items-center justify-center w-12 h-12 rounded-full bg-slate-900 border border-white/20 text-slate-400 font-bold text-sm shadow-[0_0_30px_rgba(0,0,0,0.8)]">
            VS
          </div>

          {/* Classical Panel */}
          <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-sm relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
                Classical Greedy
              </h2>
              <span className="px-3 py-1 text-xs font-medium bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20">O(n!)</span>
            </div>
            
            <div className="p-6 min-h-[300px] flex flex-col justify-center">
              {!hasRun && !isRunning && !classicalData ? (
                <div className="text-center text-slate-500 flex flex-col items-center gap-3">
                  <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                  <p>Ready to compute</p>
                </div>
              ) : isRunning ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-pulse flex flex-col items-center gap-4 text-cyan-500/50">
                    <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin"></div>
                    <p className="text-sm font-medium">Computing routes...</p>
                  </div>
                </div>
              ) : classicalData && (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/80 rounded-2xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">Total Distance</p>
                      <p className="text-3xl font-bold text-white">{classicalData.total_distance}</p>
                    </div>
                    <div className="bg-slate-900/80 rounded-2xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">Time Taken</p>
                      <p className="text-3xl font-bold text-cyan-400">{classicalData.time_taken.toFixed(4)}s</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-900/50 rounded-2xl p-4 border border-white/5">
                    <RouteVisualizer 
                      routes={classicalData.routes} 
                      cities={cities} 
                      mode="classical" 
                      title="Optimized Routes" 
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quantum Panel */}
          <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-sm relative group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500"></div>
            <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.05 2a9 9 0 018 7.94m-8-7.94v8m0-8A9 9 0 006.05 2m8 7.94a9 9 0 01-8-7.94m8 7.94A9 9 0 0014.05 2m0 7.94v8m0-8A9 9 0 0122.05 10m-8 7.94a9 9 0 008-7.94M14.05 18a9 9 0 01-8-7.94M14.05 18v8m0-8a9 9 0 008 7.94M14.05 26a9 9 0 01-8-7.94M14.05 26v8m0-8a9 9 0 008 7.94"></path><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"></circle><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3"></path></svg>
                Quantum QAOA
              </h2>
              <span className="px-3 py-1 text-xs font-medium bg-purple-500/10 text-purple-400 rounded-full border border-purple-500/20">O(2^n) QAOA</span>
            </div>
            
            <div className="p-6 min-h-[300px] flex flex-col justify-center">
              {!hasRun && !isRunning && !quantumData ? (
                <div className="text-center text-slate-500 flex flex-col items-center gap-3">
                  <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                  <p>Awaiting quantum states</p>
                </div>
              ) : isRunning ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-pulse flex flex-col items-center gap-4 text-purple-500/50">
                    <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin"></div>
                    <p className="text-sm font-medium">Evolving statevector...</p>
                  </div>
                </div>
              ) : quantumData && (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/80 rounded-2xl p-4 border border-white/5">
                      <p className="text-sm text-slate-400 mb-1">Total Distance</p>
                      <p className="text-3xl font-bold text-white">{quantumData.total_distance}</p>
                    </div>
                    <div className="bg-slate-900/80 rounded-2xl p-4 border border-white/5 relative overflow-hidden">
                      <div className="absolute right-0 top-0 w-16 h-16 bg-purple-500/10 blur-xl rounded-full"></div>
                      <p className="text-sm text-slate-400 mb-1">Time Taken</p>
                      <p className="text-3xl font-bold text-purple-400">{quantumData.time_taken.toFixed(4)}s</p>
                    </div>
                  </div>
                  
                  <div className="bg-slate-900/50 rounded-2xl p-4 border border-white/5">
                    <RouteVisualizer 
                      routes={quantumData.routes} 
                      cities={cities} 
                      mode="quantum" 
                      title="Optimized Routes" 
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Comparison Summary */}
        {hasRun && !isRunning && classicalData && quantumData && (
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-md animate-in slide-in-from-bottom-8 duration-500 mt-4">
            <h3 className="text-lg font-semibold mb-4 text-white">Execution Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <div className="w-12 h-12 rounded-xl bg-cyan-900/30 flex items-center justify-center border border-cyan-500/20 text-cyan-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Classical Speed Advantage</p>
                  <p className="text-xl font-bold text-white">
                    {classicalData.time_taken > 0 ? `${Math.round(quantumData.time_taken / classicalData.time_taken).toLocaleString()}x Faster` : "∞x Faster"}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                <div className="w-12 h-12 rounded-xl bg-emerald-900/30 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Distance Optimality</p>
                  <p className="text-xl font-bold text-white">
                    {classicalData.total_distance === quantumData.total_distance ? "Identical Paths" : `${Math.abs(classicalData.total_distance - quantumData.total_distance)} Difference`}
                  </p>
                </div>
              </div>
              
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
