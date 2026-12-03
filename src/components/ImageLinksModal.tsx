import React, { useState } from 'react';
import { X, Link2, Image as ImageIcon, Copy, Check, Sparkles, ExternalLink, RefreshCw } from 'lucide-react';
import { DirectImageLinkItem, Tamer } from '../types';
import { playTactileClick } from '../utils/audio';
import { resolveDirectImageUrl } from '../utils/imageUrl';
import { ATTACHED_AVATARS } from '../data/attachedAvatars';

interface ImageLinksModalProps {
  isOpen: boolean;
  onClose: () => void;
  tamers: Tamer[];
  onApplyImageToTamer: (tamerId: string, imageUrl: string) => void;
  onApplyImageToArena: (imageUrl: string) => void;
  onApplyImageToLogo: (imageUrl: string) => void;
  soundEnabled: boolean;
  currentArenaUrl?: string;
  currentLogoUrl?: string;
}

const ATTACHED_AVATAR_PRESETS: DirectImageLinkItem[] = ATTACHED_AVATARS.map((char) => ({
  id: `preset-${char.id}`,
  title: `${char.characterName} (${char.partnerDigimon})`,
  category: 'digimon',
  url: char.url,
  description: `Parceiro: ${char.partnerDigimon} • Brasão da ${char.crest}`,
}));

const PRESET_DIGIMON_LINKS: DirectImageLinkItem[] = [
  ...ATTACHED_AVATAR_PRESETS,
  {
    id: 'preset-mapa-1',
    title: 'mapa 1.png',
    category: 'arena',
    url: '/mapa 1.png',
    description: 'Cenário: Floresta Digital e clareira (Battle Map)',
  },
  {
    id: 'preset-mapa-2',
    title: 'mapa 2.png',
    category: 'arena',
    url: '/mapa 2.png',
    description: 'Cenário: Hub Ilha Arquivo Área D4 com cristais e fluxo de dados',
  },
  {
    id: 'preset-mapa-3',
    title: 'mapa 3.png',
    category: 'arena',
    url: '/mapa 3.png',
    description: 'Cenário: Praia Digital DW-334 Área A2 com palmeiras e cristais',
  },
  {
    id: 'preset-mapa-4',
    title: 'Mapa 4.png',
    category: 'arena',
    url: '/Mapa 4.png',
    description: 'Cenário: Metrópole Ciberespacial Global com placas de circuito',
  },
  {
    id: 'preset-mesa-madeira',
    title: 'Mesa de madeira.png',
    category: 'arena',
    url: '/Mesa de madeira.png',
    description: 'Superfície de madeira para mesa de batalha e cartas',
  },
  {
    id: 'preset-logo-arena',
    title: 'Logo Arena Digital (Fundo Transparente)',
    category: 'arena',
    url: '/logo.png',
    description: 'Emblema com fundo transparente para cabeçalho e arena',
  },
  {
    id: 'preset-alphamon-boss',
    title: 'Alphamon (Cavaleiro Real)',
    category: 'digimon',
    url: '/alphamon.jpg',
    description: 'Arte de ficha de Boss: Alphamon com armadura negra/dourada e espada Ouryuken',
  },
  {
    id: 'preset-apocalymon-boss',
    title: 'Apocalymon (Chefe das Trevas)',
    category: 'digimon',
    url: '/apocalymon.jpg',
    description: 'Arte de ficha de Boss: Apocalymon com máscara, capa rubra e poliedro dimensional',
  },
  {
    id: 'preset-etemon-boss',
    title: 'Etemon (Rei dos Digimons)',
    category: 'digimon',
    url: '/etemon.jpg',
    description: 'Arte de ficha de Boss: Etemon de óculos escuros nas ruínas digitais',
  },
  {
    id: 'preset-imperador-digimon-boss',
    title: 'Imperador Digimon (Ken & Wormmon)',
    category: 'digimon',
    url: '/imperador_digimon.jpg',
    description: 'Arte de ficha de Boss: Imperador Digimon com óculos, capa imperial e Wormmon',
  },
  {
    id: 'preset-kimeramon-boss',
    title: 'Kimeramon (Quimera Composta)',
    category: 'digimon',
    url: '/kimeramon.jpg',
    description: 'Arte de ficha de Boss: Kimeramon no campo de batalha em chamas',
  },
  {
    id: 'preset-ladydevimon-boss',
    title: 'Lady Devimon (Trevas Nobres)',
    category: 'digimon',
    url: '/ladydevimon.jpg',
    description: 'Arte de ficha de Boss: Lady Devimon em vórtice de códigos digitais',
  },
  {
    id: 'preset-metalseadramon-boss',
    title: 'MetalSeadramon (Dark Master dos Mares)',
    category: 'digimon',
    url: '/metalseadramon.jpg',
    description: 'Arte de ficha de Boss: MetalSeadramon emergindo das ruínas submersas',
  },
  {
    id: 'preset-piedmon-boss',
    title: 'Piedmon (Líder dos Dark Masters)',
    category: 'digimon',
    url: '/piedmon.jpg',
    description: 'Arte de ficha de Boss: Piedmon nas ruínas góticas com Espadas Mágicas',
  },
  {
    id: 'preset-pinocchimon-boss',
    title: 'Pinocchimon / Puppetmon (Dark Master da Floresta)',
    category: 'digimon',
    url: '/pinocchimon.jpg',
    description: 'Arte de ficha de Boss: Pinocchimon no corredor do castelo',
  },
  {
    id: 'preset-vamdemon-boss',
    title: 'Vamdemon / Myotismon (Lorde Vampiro)',
    category: 'digimon',
    url: '/vamdemon.jpg',
    description: 'Arte de ficha de Boss: Vamdemon no castelo gótico',
  },
];

export const ImageLinksModal: React.FC<ImageLinksModalProps> = ({
  isOpen,
  onClose,
  tamers,
  onApplyImageToTamer,
  onApplyImageToArena,
  onApplyImageToLogo,
  soundEnabled,
  currentArenaUrl,
  currentLogoUrl,
}) => {
  const [customUrl, setCustomUrl] = useState('');
  const [targetType, setTargetType] = useState<'tamer' | 'arena' | 'logo'>('tamer');
  const [selectedTamerId, setSelectedTamerId] = useState(tamers[0]?.id || '');
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  if (!isOpen) return null;

  const handleApply = (urlToApply: string, explicitTarget?: 'tamer' | 'arena' | 'logo') => {
    playTactileClick(soundEnabled);
    const resolved = resolveDirectImageUrl(urlToApply.trim());
    if (!resolved) return;

    const target = explicitTarget || targetType;
    if (target === 'tamer') {
      onApplyImageToTamer(selectedTamerId, resolved);
    } else if (target === 'arena') {
      onApplyImageToArena(resolved);
    } else if (target === 'logo') {
      onApplyImageToLogo(resolved);
    }

    onClose();
  };

  const htmlSnippet = `<img src="${customUrl || 'https://sua-imagem.png'}" alt="Digimon Asset" referrerPolicy="no-referrer" />`;

  const copyHtmlSnippet = () => {
    navigator.clipboard.writeText(htmlSnippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-xl bg-[#ded7c8] border-2 border-[#24201c] rounded-xl overflow-hidden tactile-shadow-lg flex flex-col max-h-[90vh] shadow-2xl">
        {/* Header */}
        <div className="bg-[#24201c] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#5c554b]">
          <div className="flex items-center gap-2">
            <Link2 className="w-5 h-5 text-[#00a8e8]" />
            <h3 className="font-display font-bold text-base text-white tracking-wide">
              PERSONALIZE A ARENA & IMAGENS
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-[#bdc8d1] hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-4 overflow-y-auto space-y-4">
          {/* Explanation Banner */}
          <div className="bg-[#c6e7ff]/60 border border-[#83cfff] rounded-lg p-3 text-xs text-[#003952]">
            <p className="font-bold flex items-center gap-1 text-[#004c6b]">
              <Sparkles className="w-3.5 h-3.5" />
              Sim! É possível usar qualquer link direto de imagem no HTML:
            </p>
            <p className="mt-1 leading-relaxed">
              Você pode colar o endereço URL direto de qualquer imagem da internet (terminada em <code>.png</code>, <code>.jpg</code>, <code>.webp</code> ou serviços como Imgur, Discord, Wikimon, etc.) para personalizar os Tamers, a Arena de Batalha ou o Logo!
            </p>
          </div>

          {/* Form to insert custom direct link */}
          <div className="bg-[#fcfaf6] border border-[#cfc5b8] rounded-lg p-3.5 space-y-3">
            <h4 className="text-xs font-mono-tag font-bold uppercase text-[#24201c]">
              1. Colar Link Direto de Imagem (URL)
            </h4>

            <div>
              <input
                type="url"
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  setPreviewError(false);
                }}
                placeholder="https://exemplo.com/imagem-do-seu-digimon.png"
                className="w-full bg-[#f5edde] border border-[#5c554b] rounded px-3 py-2 text-xs font-mono-tag text-[#24201c] focus:outline-none focus:border-[#00a8e8]"
              />
            </div>

            {/* Target selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono-tag">
              <div>
                <label className="block text-[#5c554b] font-bold mb-1">Onde aplicar:</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value as any)}
                  className="w-full bg-[#f5edde] border border-[#5c554b] rounded px-2.5 py-1.5 text-xs text-[#24201c]"
                >
                  <option value="tamer">Avatar de um Tamer</option>
                  <option value="arena">Fundo da Arena de Batalha</option>
                  <option value="logo">Logo Superior do App</option>
                </select>
              </div>

              {targetType === 'tamer' && (
                <div>
                  <label className="block text-[#5c554b] font-bold mb-1">Escolha o Tamer:</label>
                  <select
                    value={selectedTamerId}
                    onChange={(e) => setSelectedTamerId(e.target.value)}
                    className="w-full bg-[#f5edde] border border-[#5c554b] rounded px-2.5 py-1.5 text-xs text-[#24201c]"
                  >
                    {tamers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.digimonName})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Live Preview of the pasted URL */}
            {customUrl && (
              <div className="pt-2 border-t border-[#ede7db] flex items-center gap-3">
                <div className="w-16 h-16 rounded border border-[#5c554b] bg-[#ded7c8] overflow-hidden flex items-center justify-center shrink-0">
                  {!resolveDirectImageUrl(customUrl) || previewError ? (
                    <span className="text-[10px] text-red-600 font-bold text-center px-1">
                      {!resolveDirectImageUrl(customUrl) ? 'Use link HTTPS' : 'Falha ao carregar'}
                    </span>
                  ) : (
                    <img
                      src={resolveDirectImageUrl(customUrl)}
                      alt="Prévia"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={() => setPreviewError(true)}
                    />
                  )}
                </div>

                <div className="flex-1">
                  <span className="text-[11px] font-mono-tag text-[#5c554b] block">
                    {resolveDirectImageUrl(customUrl)
                      ? 'Pré-visualização do link HTTPS'
                      : 'Informe uma URL segura começando com https://'}
                  </span>
                  <button
                    onClick={() => handleApply(customUrl)}
                    disabled={!resolveDirectImageUrl(customUrl) || previewError}
                    className="mt-1.5 bg-[#f33509] hover:bg-[#ff4b24] text-white text-xs font-display font-bold px-3 py-1.5 rounded border border-[#24201c] tactile-btn shadow-xs disabled:opacity-50"
                  >
                    Aplicar Esta Imagem
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* HTML Code Snippet Box */}
          <div className="bg-[#24201c] text-[#c6e7ff] rounded-lg p-3 font-mono-tag text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-white text-[11px] font-bold">
                Tag HTML pronta para copiar e colar:
              </span>
              <button
                onClick={copyHtmlSnippet}
                className="flex items-center gap-1 text-[#00a8e8] hover:text-[#83cfff] transition-colors text-[11px]"
              >
                {copiedSnippet ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSnippet ? 'Copiado!' : 'Copiar HTML'}</span>
              </button>
            </div>
            <code className="text-[#83cfff] break-all block bg-[#181512] p-2 rounded border border-[#5c554b]">
              {htmlSnippet}
            </code>
          </div>

          {/* Preset Library */}
          <div className="space-y-2">
            <h4 className="text-xs font-mono-tag font-bold uppercase text-[#24201c]">
              2. Galeria Rápida de Links Prontos
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRESET_DIGIMON_LINKS.map((preset) => (
                <div
                  key={preset.id}
                  className="bg-[#fcfaf6] border border-[#cfc5b8] hover:border-[#00a8e8] rounded-lg p-2 flex items-center gap-2.5 transition-all group"
                >
                  <img
                    src={preset.url}
                    alt={preset.title}
                    className="w-11 h-11 rounded object-cover border border-[#bdc8d1] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <h5 className="font-display font-bold text-xs text-[#24201c] truncate">
                      {preset.title}
                    </h5>
                    <p className="text-[10px] font-mono-tag text-[#5c554b] truncate">
                      {preset.description}
                    </p>
                    <div className="flex items-center gap-2.5 mt-1">
                      <button
                        onClick={() => {
                          setCustomUrl(preset.url);
                          handleApply(preset.url, preset.category as any);
                        }}
                        className="text-[10px] font-mono-tag font-bold text-[#00658d] hover:underline"
                      >
                        {preset.category === 'arena' ? 'Aplicar na Arena' : preset.category === 'logo' ? 'Aplicar no Logo' : 'Usar no Tamer'}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(preset.url);
                          setCustomUrl(preset.url);
                          setCopiedSnippet(true);
                          setTimeout(() => setCopiedSnippet(false), 2000);
                        }}
                        className="text-[10px] font-mono-tag text-[#5c554b] hover:text-[#24201c] underline"
                      >
                        Copiar Link
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#f5edde] px-4 py-2.5 border-t-2 border-[#5c554b] flex items-center justify-between">
          <span className="text-[10px] font-mono-tag text-[#5c554b]">
            Dica: Links com CORS liberado ou Unsplash/Wikimon funcionam perfeitamente.
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] text-xs font-display font-bold rounded border border-[#5c554b] tactile-btn"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
