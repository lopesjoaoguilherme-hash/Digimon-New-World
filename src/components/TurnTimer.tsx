import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Play, Pause, RotateCcw, AlertTriangle, BellRing } from 'lucide-react';
import { playTactileClick, playTimerTick, playTimerAlarmSound } from '../utils/audio';

interface TurnTimerProps {
  activeTamerId: string;
  activeTamerName?: string;
  soundEnabled: boolean;
  onNextTurn?: () => void;
  defaultDuration?: number; // default duration in seconds (e.g. 120s = 2min)
}

export const TurnTimer: React.FC<TurnTimerProps> = ({
  activeTamerId,
  activeTamerName,
  soundEnabled,
  onNextTurn,
  defaultDuration = 120,
}) => {
  const [timeLeft, setTimeLeft] = useState(defaultDuration);
  const [isRunning, setIsRunning] = useState(true);
  const [isAlarming, setIsAlarming] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const prevTamerIdRef = useRef(activeTamerId);

  // When active tamer changes, automatically restart timer to defaultDuration
  useEffect(() => {
    if (prevTamerIdRef.current !== activeTamerId) {
      prevTamerIdRef.current = activeTamerId;
      setTimeLeft(defaultDuration);
      setIsRunning(true);
      setIsAlarming(false);
    }
  }, [activeTamerId, defaultDuration]);

  // Synchronize when defaultDuration prop changes
  useEffect(() => {
    setTimeLeft(defaultDuration);
    setIsAlarming(false);
  }, [defaultDuration]);

  // Interval loop
  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time is up!
          clearInterval(timerRef.current!);
          setIsRunning(false);
          setIsAlarming(true);
          playTimerAlarmSound(soundEnabled);
          return 0;
        }

        // Warning tick for the final 5 seconds
        if (prev <= 6) {
          playTimerTick(soundEnabled);
        }

        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, soundEnabled]);

  const handleTogglePlay = () => {
    playTactileClick(soundEnabled);
    if (isAlarming) {
      setIsAlarming(false);
      setTimeLeft(defaultDuration);
      setIsRunning(true);
    } else {
      setIsRunning((prev) => !prev);
    }
  };

  const handleReset = () => {
    playTactileClick(soundEnabled);
    setIsAlarming(false);
    setTimeLeft(defaultDuration);
    setIsRunning(true);
  };

  const percentage = (timeLeft / defaultDuration) * 100;
  const isUrgent = timeLeft <= 10 && timeLeft > 0;
  const isWarning = timeLeft <= 30 && timeLeft > 10;

  // Format mm:ss (e.g. 02:00, 01:45, 00:30)
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="relative">
      <div
        className={`flex items-center gap-2 px-2.5 py-1 rounded-sm border transition-all ${
          isAlarming
            ? 'bg-red-500/15 border-red-500 shadow-md shadow-red-500/20 ring-2 ring-red-500 animate-pulse'
            : isUrgent
            ? 'bg-amber-500/15 border-amber-500 ring-1 ring-amber-400'
            : isWarning
            ? 'bg-amber-500/10 border-amber-400'
            : 'bg-[#f7f4ed] border-[#c4bcaf]'
        }`}
        title={`Tempo restante do turno: ${formattedTime}`}
      >
        {/* Animated Timer Icon */}
        <div className="flex items-center gap-1.5 shrink-0">
          {isAlarming ? (
            <BellRing className="w-4 h-4 text-red-600 animate-bounce" />
          ) : (
            <Timer
              className={`w-3.5 h-3.5 transition-colors ${
                isUrgent
                  ? 'text-red-600 animate-spin'
                  : isWarning
                  ? 'text-amber-600'
                  : 'text-[#00658d]'
              }`}
              style={{ animationDuration: isUrgent ? '2s' : '0s' }}
            />
          )}
          <span className="inline text-[10px] font-mono-tag font-bold tracking-wider uppercase text-[#655d53]">
            TURNO
          </span>
        </div>

        {/* Digital Time Display (mm:ss) */}
        <div className="flex items-center gap-1">
          <span
            className={`font-mono font-bold text-sm tracking-widest tabular-nums px-1.5 py-0.5 rounded ${
              isAlarming
                ? 'bg-red-600 text-white font-extrabold shadow-sm'
                : isUrgent
                ? 'bg-red-100 text-red-700 font-extrabold'
                : isWarning
                ? 'bg-amber-100 text-amber-800'
                : 'bg-[#ece6da] text-[#24201c]'
            }`}
          >
            {formattedTime}
          </span>
        </div>

        {/* Mini progress bar gauge */}
        <div className="w-12 sm:w-16 h-2 bg-[#dcd4c5] rounded-full overflow-hidden shrink-0 border border-[#b8ae9e]/50 block">
          <motion.div
            className={`h-full transition-colors ${
              isAlarming
                ? 'bg-red-600'
                : isUrgent
                ? 'bg-red-500'
                : isWarning
                ? 'bg-amber-500'
                : 'bg-[#00a8e8]'
            }`}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        {/* Play/Pause Controls */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="p-1 rounded hover:bg-[#e2dacb] text-[#3d372e] transition-colors"
            title={isRunning ? 'Pausar Cronômetro' : 'Iniciar Cronômetro'}
            aria-label={isRunning ? 'Pausar' : 'Iniciar'}
          >
            {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 text-[#00658d]" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-1 rounded hover:bg-[#e2dacb] text-[#3d372e] transition-colors"
            title={`Reiniciar cronômetro (${defaultDuration >= 60 ? `${Math.floor(defaultDuration / 60)} min` : `${defaultDuration}s`})`}
            aria-label="Reiniciar"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Visual Alarm Banner Floating Below/Beside when Time Runs Out */}
      <AnimatePresence>
        {isAlarming && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute top-full left-0 right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 mt-1.5 z-30 flex items-center justify-between gap-2 px-3 py-1.5 bg-red-600 text-white rounded shadow-lg border border-red-700 min-w-[220px]"
          >
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-300 animate-bounce shrink-0" />
              <div>
                <div className="text-[11px] font-display font-bold leading-tight uppercase tracking-wider text-amber-200">
                  TEMPO ESGOTADO!
                </div>
                {activeTamerName && (
                  <div className="text-[10px] text-white/90 truncate max-w-[140px]">
                    Fim do turno de {activeTamerName}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="text-[10px] font-bold bg-white text-red-700 hover:bg-amber-100 px-1.5 py-0.5 rounded transition-colors"
              >
                +{defaultDuration >= 60 ? `${Math.floor(defaultDuration / 60)}m` : `${defaultDuration}s`}
              </button>
              {onNextTurn && (
                <button
                  type="button"
                  onClick={() => {
                    handleReset();
                    onNextTurn();
                  }}
                  className="text-[10px] font-bold bg-amber-400 text-red-950 hover:bg-amber-300 px-1.5 py-0.5 rounded transition-colors"
                >
                  Passar
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
