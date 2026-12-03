import React, { useState, useEffect } from 'react';
import { Music, ExternalLink, Settings2, Check, X } from 'lucide-react';
import { isValidHttpsUrl } from '../utils/imageUrl';

interface SpotifyBannerProps {
  customPlaylistUrl?: string;
  onUpdatePlaylistUrl?: (url: string) => void;
}

export const SpotifyBanner: React.FC<SpotifyBannerProps> = ({
  customPlaylistUrl = '',
  onUpdatePlaylistUrl,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [inputUrl, setInputUrl] = useState(customPlaylistUrl);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setInputUrl(customPlaylistUrl);
  }, [customPlaylistUrl]);

  const hasValidPlaylist = isValidHttpsUrl(customPlaylistUrl);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setErrorMsg('');
      if (onUpdatePlaylistUrl) onUpdatePlaylistUrl('');
      setShowConfig(false);
      return;
    }
    if (!isValidHttpsUrl(trimmed)) {
      setErrorMsg('Informe um endereço HTTPS válido (ex: https://open.spotify.com/playlist/...).');
      return;
    }
    setErrorMsg('');
    if (onUpdatePlaylistUrl) {
      onUpdatePlaylistUrl(trimmed);
    }
    setShowConfig(false);
  };

  return (
    <div className="w-full h-full min-h-[76px] bg-[#035946] text-white rounded-xl p-3 sm:p-4 shadow-md border-2 border-[#024435] relative overflow-hidden flex flex-col justify-center">
      {/* Subtle digital background line */}
      <div className="absolute inset-0 bg-[radial-gradient(#4e91b6_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none"></div>

      <div className="flex items-center justify-between gap-2 sm:gap-3 relative z-10">
        {/* Left side: Icon + Title */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#0a7a60] flex items-center justify-center border border-[#149576] shadow-inner text-white shrink-0">
            <Music className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[9px] sm:text-[10px] font-mono-tag tracking-wider text-[#79d8b7] uppercase leading-none font-bold truncate">
              TRILHA SONORA DA MESA
            </div>
            <h3 className="text-xs sm:text-base font-bold font-display tracking-tight text-white leading-tight uppercase truncate">
              {hasValidPlaylist ? 'PLAYLIST CONFIGURADA' : 'SUA PLAYLIST DE RPG'}
            </h3>
          </div>
        </div>

        {/* Right side: External Link (only if user configured one) + Config Button */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {hasValidPlaylist ? (
            <a
              href={customPlaylistUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-[#16453c] hover:bg-[#1f5c50] text-white border border-[#2a6d5f] font-display font-bold text-xs px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full shadow transition-all hover:scale-105 active:scale-95 shrink-0"
              title="Abrir sua playlist externa em nova aba"
            >
              <span className="w-2 h-2 rounded-full bg-[#79d8b7]"></span>
              <span>ABRIR</span>
              <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-1.5 bg-[#16453c] hover:bg-[#1f5c50] text-white border border-[#2a6d5f] font-display font-bold text-xs px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full shadow transition-all hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
              title="Definir link HTTPS da sua playlist pessoal"
            >
              <span className="w-2 h-2 rounded-full bg-[#79d8b7]"></span>
              <span>CONFIGURAR</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="p-2 text-[#79d8b7] hover:text-white rounded-full hover:bg-[#0a7a60] transition-colors cursor-pointer"
            title="Configurar Link da Trilha Sonora"
            aria-label="Configurar Trilha Sonora"
          >
            {showConfig ? <X className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Config URL drawer */}
      {showConfig && (
        <form onSubmit={handleSave} className="mt-3 pt-3 border-t border-[#0a7a60] space-y-2 relative z-10">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={inputUrl}
              onChange={(e) => {
                setInputUrl(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Cole o link HTTPS da sua playlist pessoal..."
              className="flex-1 bg-[#023f31] text-xs font-mono-tag text-white px-3 py-1.5 rounded border border-[#149576] focus:outline-none focus:border-[#4e91b6]"
            />
            <button
              type="submit"
              className="flex items-center justify-center gap-1 bg-[#16453c] text-white font-bold text-xs px-3.5 py-1.5 rounded hover:bg-[#1f5c50] transition-colors font-display border border-[#2a6d5f] cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Salvar Link</span>
            </button>
          </div>
          {errorMsg && (
            <p className="text-[11px] font-mono-tag text-amber-200">{errorMsg}</p>
          )}
        </form>
      )}
    </div>
  );
};
