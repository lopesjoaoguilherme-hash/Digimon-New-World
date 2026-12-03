import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Swords,
  ShieldAlert,
  Heart,
  Sparkles,
  AlertTriangle,
  Zap,
  Trash2,
  ScrollText,
} from 'lucide-react';
import { CombatLogEntry, CombatLogType } from '../types';
import { playTactileClick } from '../utils/audio';

interface CombatLogPanelProps {
  logs: CombatLogEntry[];
  onClearLogs: () => void;
  soundEnabled?: boolean;
}

export const CombatLogPanel: React.FC<CombatLogPanelProps> = ({
  logs,
  onClearLogs,
  soundEnabled = true,
}) => {
  const [filter, setFilter] = useState<'all' | 'attacks' | 'health'>('all');

  const filteredLogs = logs.filter((log) => {
    if (filter === 'attacks') {
      return log.type === 'attack' || log.type === 'critical' || log.type === 'fumble';
    }
    if (filter === 'health') {
      return log.type === 'damage' || log.type === 'heal';
    }
    return true;
  });

  const getLogBadge = (type: CombatLogType) => {
    switch (type) {
      case 'critical':
        return {
          label: 'CRÍTICO',
          icon: Sparkles,
          className: 'bg-[#ffeedd] text-[#b45309] border-[#fde68a]',
          dotColor: 'bg-[#f59e0b]',
        };
      case 'fumble':
        return {
          label: 'FALHA',
          icon: AlertTriangle,
          className: 'bg-[#fee2e2] text-[#991b1b] border-[#fca5a5]',
          dotColor: 'bg-[#ef4444]',
        };
      case 'damage':
        return {
          label: 'DANO',
          icon: ShieldAlert,
          className: 'bg-[#fee2e2] text-[#b91c1c] border-[#fca5a5]',
          dotColor: 'bg-[#dc2626]',
        };
      case 'heal':
        return {
          label: 'CURA',
          icon: Heart,
          className: 'bg-[#d1fae5] text-[#047857] border-[#a7f3d0]',
          dotColor: 'bg-[#10b981]',
        };
      case 'attack':
        return {
          label: 'ATAQUE',
          icon: Zap,
          className: 'bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd]',
          dotColor: 'bg-[#0284c7]',
        };
      case 'digivolve':
        return {
          label: 'DIGIEVOLUI',
          icon: Sparkles,
          className: 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]',
          dotColor: 'bg-[#f59e0b]',
        };
      case 'info':
      default:
        return {
          label: 'EVENTO',
          icon: ScrollText,
          className: 'bg-[#ede7db] text-[#5c554b] border-[#cfc5b8]',
          dotColor: 'bg-[#8e8477]',
        };
    }
  };

  return (
    <div className="w-full bg-[#fcfaf6] border-2 border-[#cfc5b8] rounded-xl p-3 sm:p-4 tactile-shadow flex flex-col gap-2.5">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ede7db] pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-[#ded7c8] text-[#24201c]">
            <Swords className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-mono-tag font-bold tracking-wider uppercase text-[#24201c]">
              A NOSSA DIGIAVENTURA
            </h3>
            <span className="text-[10px] font-mono-tag text-[#8e8477]">
              {logs.length} {logs.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>
        </div>

        {/* Filter & Actions */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-[#ede7db] p-0.5 rounded-md border border-[#cfc5b8]">
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                setFilter('all');
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-mono-tag font-bold transition-all ${
                filter === 'all'
                  ? 'bg-[#004c6b] text-white shadow-xs'
                  : 'text-[#5c554b] hover:text-[#24201c]'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                setFilter('attacks');
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-mono-tag font-bold transition-all ${
                filter === 'attacks'
                  ? 'bg-[#004c6b] text-white shadow-xs'
                  : 'text-[#5c554b] hover:text-[#24201c]'
              }`}
            >
              Ataques
            </button>
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                setFilter('health');
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-mono-tag font-bold transition-all ${
                filter === 'health'
                  ? 'bg-[#004c6b] text-white shadow-xs'
                  : 'text-[#5c554b] hover:text-[#24201c]'
              }`}
            >
              Dano & Cura
            </button>
          </div>

          {logs.length > 0 && (
            <button
              onClick={() => {
                playTactileClick(soundEnabled);
                onClearLogs();
              }}
              title="Limpar registros da nossa digiaventura"
              className="p-1 rounded bg-[#ede7db] hover:bg-[#ded7c8] text-[#8e8477] hover:text-[#ba1a1a] border border-[#cfc5b8] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Log Entries List */}
      {filteredLogs.length === 0 ? (
        <div className="py-6 text-center text-xs font-mono-tag text-[#8e8477] flex flex-col items-center gap-1.5">
          <ScrollText className="w-5 h-5 text-[#a59c90] stroke-1" />
          <span>Nenhum evento registrado com o filtro selecionado.</span>
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto pr-1 flex flex-col gap-1.5 custom-scrollbar">
          <AnimatePresence initial={false}>
            {filteredLogs.map((entry) => {
              const badge = getLogBadge(entry.type);
              const Icon = badge.icon;
              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-start justify-between gap-2 p-2 rounded-lg bg-[#f4f0e6] border border-[#ede7db] hover:border-[#cfc5b8] transition-colors text-xs font-mono-tag"
                >
                  <div className="flex items-start gap-2 min-w-0">
                    {/* Badge */}
                    <div
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 mt-0.5 ${badge.className}`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{badge.label}</span>
                    </div>

                    {/* Narrative text */}
                    <div className="flex flex-col min-w-0">
                      <span className="text-[#24201c] font-medium leading-tight break-words">
                        {entry.text}
                      </span>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <span className="text-[10px] text-[#8e8477] shrink-0 mt-0.5">
                    {entry.timestamp}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
