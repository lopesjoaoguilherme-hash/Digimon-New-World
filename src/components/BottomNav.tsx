import React from 'react';
import { Dices, History, Image as ImageIcon, Users } from 'lucide-react';
import { ActiveTab } from '../types';
import { playTactileClick } from '../utils/audio';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  soundEnabled: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  soundEnabled,
}) => {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-[#f5edde] border-t-2 border-[#5c554b] px-3 sm:px-4 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] z-30 shadow-lg select-none">
      <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-around">
        {/* Rolar Dados Tab */}
        <button
          onClick={() => {
            playTactileClick(soundEnabled);
            onChangeTab('rolar');
          }}
          className="flex flex-col items-center gap-0.5 sm:gap-1 group py-0.5 px-2 active:scale-95 transition-transform"
        >
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center border transition-all ${
              activeTab === 'rolar'
                ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff] tactile-shadow scale-105'
                : 'bg-[#ede7db] text-[#5c554b] border-[#bdc8d1] group-hover:border-[#5c554b]'
            }`}
          >
            <Dices className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span
            className={`text-[10px] sm:text-[11px] font-mono-tag font-bold tracking-tight ${
              activeTab === 'rolar' ? 'text-[#00658d]' : 'text-[#5c554b]'
            }`}
          >
            Rolar
          </span>
        </button>

        {/* Histórico Tab */}
        <button
          onClick={() => {
            playTactileClick(soundEnabled);
            onChangeTab('historico');
          }}
          className="flex flex-col items-center gap-0.5 sm:gap-1 group py-0.5 px-2 active:scale-95 transition-transform"
        >
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center border transition-all ${
              activeTab === 'historico'
                ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff] tactile-shadow scale-105'
                : 'bg-[#ede7db] text-[#5c554b] border-[#bdc8d1] group-hover:border-[#5c554b]'
            }`}
          >
            <History className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span
            className={`text-[10px] sm:text-[11px] font-mono-tag font-bold tracking-tight ${
              activeTab === 'historico' ? 'text-[#00658d]' : 'text-[#5c554b]'
            }`}
          >
            Histórico
          </span>
        </button>

        {/* Personalize a arena Tab */}
        <button
          onClick={() => {
            playTactileClick(soundEnabled);
            onChangeTab('imagens');
          }}
          className="flex flex-col items-center gap-0.5 sm:gap-1 group py-0.5 px-2 active:scale-95 transition-transform"
        >
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center border transition-all ${
              activeTab === 'imagens'
                ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff] tactile-shadow scale-105'
                : 'bg-[#ede7db] text-[#5c554b] border-[#bdc8d1] group-hover:border-[#5c554b]'
            }`}
          >
            <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span
            className={`text-[10px] sm:text-[11px] font-mono-tag font-bold tracking-tight text-center leading-tight whitespace-nowrap ${
              activeTab === 'imagens' ? 'text-[#00658d]' : 'text-[#5c554b]'
            }`}
          >
            Arena
          </span>
        </button>

        {/* Tamers Tab */}
        <button
          onClick={() => {
            playTactileClick(soundEnabled);
            onChangeTab('tamers');
          }}
          className="flex flex-col items-center gap-0.5 sm:gap-1 group py-0.5 px-2 active:scale-95 transition-transform"
        >
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center border transition-all ${
              activeTab === 'tamers'
                ? 'bg-[#c6e7ff] text-[#004c6b] border-[#83cfff] tactile-shadow scale-105'
                : 'bg-[#ede7db] text-[#5c554b] border-[#bdc8d1] group-hover:border-[#5c554b]'
            }`}
          >
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <span
            className={`text-[10px] sm:text-[11px] font-mono-tag font-bold tracking-tight ${
              activeTab === 'tamers' ? 'text-[#00658d]' : 'text-[#5c554b]'
            }`}
          >
            Tamers
          </span>
        </button>
      </div>
    </nav>
  );
};
