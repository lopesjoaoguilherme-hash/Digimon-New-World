import React, { useState } from 'react';
import { Download, WifiOff, Share, X } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Automatically hide when already running in standalone / TWA mode
  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#00658d] hover:bg-[#004c6b] px-3.5 py-2 text-xs font-mono-tag font-bold text-white border border-[#24201c] tactile-btn transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Instalar Aplicativo (Offline)</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#ede7db] hover:bg-[#ded7c8] px-3.5 py-2 text-xs font-mono-tag font-bold text-[#24201c] border border-[#5c554b] transition-colors cursor-pointer"
        >
          <Share className="w-3.5 h-3.5 text-[#00658d]" />
          <span>Instalar na Tela Inicial (iOS)</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-sm rounded-xl bg-[#fcfaf6] border-2 border-[#5c554b] p-5 shadow-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-display font-bold text-sm text-[#24201c]">
                  Instalar no iPhone / iPad
                </h4>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-[#5c554b] hover:text-[#24201c]"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[#4a433b] leading-relaxed">
                1. Toque no botão <strong>Compartilhar</strong> na barra do Safari.<br />
                2. Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-lg bg-[#24201c] py-2 text-xs font-display font-bold text-white"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-14 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-mono-tag font-bold text-white shadow-lg border border-amber-800"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Modo Offline — Dados salvos localmente no dispositivo</span>
    </div>
  );
};
