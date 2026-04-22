import React from 'react';
import { Route, Clock, Zap, Trophy, Cpu, Zap as ZapIcon } from 'lucide-react';

export interface AlgorithmStats {
  distance: number;
  time: number;
  efficiency: number;
}

export interface ComparisonProps {
  classical: AlgorithmStats;
  quantum: AlgorithmStats;
}

const Comparison: React.FC<ComparisonProps> = ({ classical, quantum }) => {
  // Determine winner for each category
  const distanceWinner = classical.distance < quantum.distance ? 'Classical' : classical.distance > quantum.distance ? 'Quantum' : 'Tie';
  const timeWinner = classical.time < quantum.time ? 'Classical' : classical.time > quantum.time ? 'Quantum' : 'Tie';
  const efficiencyWinner = classical.efficiency > quantum.efficiency ? 'Classical' : classical.efficiency < quantum.efficiency ? 'Quantum' : 'Tie';

  // Calculate overall winner (simple majority)
  let classicalWins = 0;
  let quantumWins = 0;

  [distanceWinner, timeWinner, efficiencyWinner].forEach((winner) => {
    if (winner === 'Classical') classicalWins++;
    if (winner === 'Quantum') quantumWins++;
  });

  const overallWinner = classicalWins > quantumWins ? 'Classical' : quantumWins > classicalWins ? 'Quantum' : 'Tie';

  const getWinnerColor = (winner: string) => {
    if (winner === 'Classical') return 'text-blue-500';
    if (winner === 'Quantum') return 'text-purple-500';
    return 'text-gray-400';
  };

  const getWinnerBg = (winner: string) => {
    if (winner === 'Classical') return 'from-blue-500/20 to-transparent';
    if (winner === 'Quantum') return 'from-purple-500/20 to-transparent';
    return 'from-gray-500/20 to-transparent';
  };

  // Bar Chart Component
  const MetricCard = ({
    title,
    icon: Icon,
    classicalValue,
    quantumValue,
    unit,
    lowerIsBetter = false,
  }: {
    title: string;
    icon: React.ElementType;
    classicalValue: number;
    quantumValue: number;
    unit: string;
    lowerIsBetter?: boolean;
  }) => {
    const maxValue = Math.max(classicalValue, quantumValue);
    
    // If lower is better, the smaller value should appear "better" in some way, 
    // but typically progress bars show magnitude. We will show magnitude.
    const classicalPercent = maxValue === 0 ? 0 : (classicalValue / maxValue) * 100;
    const quantumPercent = maxValue === 0 ? 0 : (quantumValue / maxValue) * 100;

    const cWins = lowerIsBetter ? classicalValue < quantumValue : classicalValue > quantumValue;
    const qWins = lowerIsBetter ? quantumValue < classicalValue : quantumValue > classicalValue;

    return (
      <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-6 transition-all duration-300 hover:bg-white/10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-xl">
              <Icon className="w-5 h-5 text-gray-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-200">{title}</h3>
          </div>
          <div className="px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs font-medium text-gray-400">
            {unit}
          </div>
        </div>

        <div className="space-y-5">
          {/* Classical Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
                <Cpu className="w-4 h-4 text-blue-400" />
                Classical
              </div>
              <span className={`text-base font-bold ${cWins ? 'text-blue-400' : 'text-gray-400'}`}>
                {classicalValue.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </span>
            </div>
            <div className="h-3 w-full bg-gray-800/50 rounded-full overflow-hidden border border-gray-700/50">
              <div
                className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full transition-all duration-1000 ease-out relative"
                style={{ width: `${classicalPercent}%` }}
              >
                {cWins && (
                  <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse" />
                )}
              </div>
            </div>
          </div>

          {/* Quantum Bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
                <ZapIcon className="w-4 h-4 text-purple-400" />
                Quantum
              </div>
              <span className={`text-base font-bold ${qWins ? 'text-purple-400' : 'text-gray-400'}`}>
                {quantumValue.toLocaleString(undefined, { maximumFractionDigits: 4 })}
              </span>
            </div>
            <div className="h-3 w-full bg-gray-800/50 rounded-full overflow-hidden border border-gray-700/50">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full transition-all duration-1000 ease-out relative"
                style={{ width: `${quantumPercent}%` }}
              >
                {qWins && (
                  <div className="absolute top-0 right-0 bottom-0 left-0 bg-white/20 animate-pulse" />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Winner Banner */}
      <div className={`relative overflow-hidden rounded-2xl border border-white/10 p-6 bg-gradient-to-br ${getWinnerBg(overallWinner)}`}>
        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400 mb-1 uppercase tracking-wider">Overall Advantage</p>
            <div className="flex items-center gap-3">
              <Trophy className={`w-8 h-8 ${getWinnerColor(overallWinner)}`} />
              <h2 className="text-3xl font-bold text-white tracking-tight">
                {overallWinner === 'Tie' ? 'Tie' : `${overallWinner} Computing`}
              </h2>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end justify-center">
            <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Metrics Won</div>
            <div className="flex gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${distanceWinner === overallWinner ? getWinnerColor(overallWinner).replace('text-', 'bg-') : 'bg-gray-600'}`} />
              <div className={`w-2.5 h-2.5 rounded-full ${timeWinner === overallWinner ? getWinnerColor(overallWinner).replace('text-', 'bg-') : 'bg-gray-600'}`} />
              <div className={`w-2.5 h-2.5 rounded-full ${efficiencyWinner === overallWinner ? getWinnerColor(overallWinner).replace('text-', 'bg-') : 'bg-gray-600'}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Total Distance"
          icon={Route}
          classicalValue={classical.distance}
          quantumValue={quantum.distance}
          unit="km"
          lowerIsBetter={true}
        />
        <MetricCard
          title="Time Taken"
          icon={Clock}
          classicalValue={classical.time}
          quantumValue={quantum.time}
          unit="sec"
          lowerIsBetter={true}
        />
        <MetricCard
          title="Efficiency Score"
          icon={Zap}
          classicalValue={classical.efficiency}
          quantumValue={quantum.efficiency}
          unit="pts"
          lowerIsBetter={false}
        />
      </div>
    </div>
  );
};

export default Comparison;
