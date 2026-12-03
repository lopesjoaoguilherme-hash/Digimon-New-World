import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playTypewriterBlip, playDigievolveFanfare } from '../utils/audio';

interface DigievolveTypewriterAnimationProps {
  tamerName: string;
  digimonName: string;
  avatarUrl?: string;
  onComplete: () => void;
  soundEnabled?: boolean;
}

const TARGET_TEXT = 'DIGIEVOLUI!';

export const DigievolveTypewriterAnimation: React.FC<DigievolveTypewriterAnimationProps> = ({
  tamerName,
  digimonName,
  avatarUrl,
  onComplete,
  soundEnabled = true,
}) => {
  const [displayedLength, setDisplayedLength] = useState<number>(0);
  const [isDoneTyping, setIsDoneTyping] = useState<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      setDisplayedLength(index);
      playTypewriterBlip(soundEnabled, index);

      if (index >= TARGET_TEXT.length) {
        clearInterval(interval);
        setIsDoneTyping(true);

        // Play celebratory sound & confetti on completion
        playDigievolveFanfare(soundEnabled);
        try {
          confetti({
            particleCount: 110,
            spread: 90,
            origin: { y: 0.5 },
            colors: ['#00a8e8', '#f33509', '#ffd700', '#ffffff', '#22c55e'],
          });
        } catch (e) {
          console.error(e);
        }
      }
    }, 110);

    return () => clearInterval(interval);
  }, [soundEnabled]);

  // Allow closing via keyboard (Escape, Enter, Space)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onCompleteRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Window/document click listener: keeps the window open until the user clicks ANYWHERE on the page, then closes and resets
  useEffect(() => {
    let canClose = false;
    // Small guard period (200ms) so the user's initial click that triggered level 10 doesn't instantly dismiss the modal
    const timer = setTimeout(() => {
      canClose = true;
    }, 200);

    const handleGlobalClick = () => {
      if (canClose) {
        onCompleteRef.current();
      }
    };

    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('touchstart', handleGlobalClick);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('touchstart', handleGlobalClick);
    };
  }, []);

  const currentTypedText = TARGET_TEXT.slice(0, displayedLength);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md cursor-pointer select-none"
        onClick={onComplete}
        title="Clique em qualquer lugar para fechar e zerar o nível"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 22, stiffness: 260 }}
          className="w-full max-w-xl bg-radial from-[#1e1b18] to-[#12100e] border-2 border-amber-500 rounded-2xl p-6 sm:p-8 text-center text-white shadow-2xl relative overflow-hidden cursor-pointer"
          onClick={onComplete}
        >
          {/* Cyber Digital Matrix Scanlines Background */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,168,232,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(0,168,232,0.06)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none opacity-60" />

          {/* Glowing Digi-Rays */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Tamer / Digimon Avatar Preview */}
          <div className="relative z-10 flex items-center justify-center gap-3 mb-4">
            {avatarUrl && (
              <motion.img
                initial={{ rotate: -10, scale: 0.8 }}
                animate={{ rotate: 0, scale: 1 }}
                src={avatarUrl}
                alt={tamerName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-amber-400 object-cover shadow-lg ring-4 ring-amber-500/30"
              />
            )}
            <div className="text-left">
              <span className="text-[11px] font-mono-tag font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-amber-400 animate-pulse" />
                Nível 10 / 10 Atingido!
              </span>
              <h3 className="text-lg sm:text-xl font-display font-black text-white leading-tight">
                {tamerName} • <span className="text-cyan-400">{digimonName}</span>
              </h3>
            </div>
          </div>

          {/* Animated Typewriter Display Box */}
          <div className="relative z-10 my-6 py-6 px-4 bg-black/60 rounded-xl border border-amber-500/40 shadow-inner">
            <div className="min-h-[64px] flex items-center justify-center">
              <motion.span
                className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-cyan-400 drop-shadow-[0_0_25px_rgba(245,158,11,0.8)] inline-flex items-center"
              >
                {currentTypedText}
                {/* Blinking Digital Cursor */}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                  className="inline-block w-3 sm:w-4 h-9 sm:h-12 ml-1 bg-amber-400 shadow-[0_0_12px_#f59e0b]"
                />
              </motion.span>
            </div>

            {/* Subtitle / Status indicator */}
            <p className="mt-3 text-xs sm:text-sm font-mono-tag text-zinc-300">
              {isDoneTyping ? (
                <span className="text-emerald-400 font-bold flex items-center justify-center gap-1.5 animate-pulse">
                  <Sparkles className="w-4 h-4 fill-emerald-400" />
                  Digievolução Concluída! Nível pronto para ser reiniciado.
                </span>
              ) : (
                <span className="text-zinc-400">
                  Sintetizando dados de digievolução...
                </span>
              )}
            </p>
          </div>

          {/* Action button & click anywhere hint */}
          <div className="relative z-10 flex flex-col items-center gap-2 mt-2">
            <button
              type="button"
              onClick={onComplete}
              className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-black font-display font-black text-sm tracking-wide uppercase shadow-lg shadow-amber-500/30 active:scale-95 transition-all cursor-pointer border border-amber-300 flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-black" />
              Fechar e Zerar Nível (0)
            </button>
            <span className="text-[11px] font-mono-tag text-zinc-400">
              Ou clique em qualquer lugar da tela para fechar e zerar
            </span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
