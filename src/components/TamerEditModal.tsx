import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Heart, Sparkles, Image as ImageIcon, Check, CheckCircle2, User, RefreshCw } from 'lucide-react';
import { Tamer } from '../types';
import { playTactileClick } from '../utils/audio';
import { resolveDirectImageUrl } from '../utils/imageUrl';
import { ATTACHED_AVATARS, findAttachedAvatar, AttachedAvatar, CREST_OPTIONS, DIGIMON_PARTNER_OPTIONS } from '../data/attachedAvatars';

interface TamerEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  tamer: Tamer | null;
  onSave: (updated: Tamer) => void;
  onDelete?: (id: string) => void;
  soundEnabled: boolean;
}

export const TamerEditModal: React.FC<TamerEditModalProps> = ({
  isOpen,
  onClose,
  tamer,
  onSave,
  onDelete,
  soundEnabled,
}) => {
  const [formData, setFormData] = useState<Partial<Tamer>>({});
  const [imageError, setImageError] = useState(false);
  const [avatarMode, setAvatarMode] = useState<'gallery' | 'custom'>('gallery');

  useEffect(() => {
    if (tamer) {
      setFormData({ ...tamer });
      setImageError(false);
      // Auto-detect if current avatar is one of the attached ones
      const matched = findAttachedAvatar(tamer.avatarUrl);
      if (matched) {
        setAvatarMode('gallery');
      }
    }
  }, [tamer]);

  if (!isOpen || !tamer) return null;

  const currentAttached = findAttachedAvatar(formData.avatarUrl);

  const handleSelectAttachedAvatar = (char: AttachedAvatar) => {
    playTactileClick(soundEnabled);
    setFormData((prev) => ({
      ...prev,
      avatarUrl: char.url,
      badgeColor: char.badgeColor,
      crest: char.crest || prev.crest || 'Brasão da Coragem',
      digimonName: char.partnerDigimon || prev.digimonName || 'Agumon',
    }));
    setImageError(false);
  };

  const handleApplyCharacterInfo = (char: AttachedAvatar) => {
    playTactileClick(soundEnabled);
    setFormData((prev) => ({
      ...prev,
      name: char.characterName,
      digimonName: char.partnerDigimon,
      crest: char.crest,
      avatarUrl: char.url,
      badgeColor: char.badgeColor,
    }));
    setImageError(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playTactileClick(soundEnabled);
    if (!formData.name?.trim()) return;

    const resolvedAvatar = resolveDirectImageUrl(formData.avatarUrl || '');

    onSave({
      ...tamer,
      name: formData.name || tamer.name,
      totalPts: tamer.totalPts ?? 0,
      currentPv: Number(formData.currentPv) || 20,
      maxPv: Number(formData.maxPv) || 20,
      level: tamer.level ?? 0,
      digimonName: formData.digimonName || tamer.digimonName || 'Agumon',
      digimonStage: formData.digimonStage || 'Rookie (Criança)',
      crest: formData.crest || tamer.crest || 'Brasão da Coragem',
      badgeColor: formData.badgeColor || tamer.badgeColor || '#00a8e8',
      avatarUrl: resolvedAvatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs">
      <div className="w-full max-w-3xl bg-[#ded7c8] border-2 border-[#24201c] rounded-xl overflow-hidden tactile-shadow-lg flex flex-col shadow-2xl max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#24201c] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#5c554b]">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#f33509]" />
            <h3 className="font-display font-bold text-sm tracking-wider uppercase text-[#f33509]">
              FICHA DO JOGADOR / TAMER
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#bdc8d1] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Avatar Section Title & Mode Tabs */}
          <div className="bg-[#fcfaf6] border border-[#cfc5b8] rounded-xl p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ede7db] pb-2.5 mb-3">
              <div>
                <span className="text-xs font-mono-tag font-bold text-[#24201c] uppercase flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#00658d]" />
                  Avatar do Jogador (Anexos Originais)
                </span>
                <p className="text-[11px] font-mono-tag text-[#5c554b]">
                  Selecione um dos 8 avatares idênticos aos anexos oficiais ou insira uma URL
                </p>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex items-center bg-[#ede7db] p-0.5 rounded-lg border border-[#cfc5b8]">
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setAvatarMode('gallery');
                  }}
                  className={`px-3 py-1 text-xs font-mono-tag font-bold rounded-md transition-all flex items-center gap-1.5 cursor-pointer ${
                    avatarMode === 'gallery'
                      ? 'bg-[#004c6b] text-white shadow-xs'
                      : 'text-[#5c554b] hover:text-[#24201c]'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Anexos Originais (8)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setAvatarMode('custom');
                  }}
                  className={`px-3 py-1 text-xs font-mono-tag font-bold rounded-md transition-all cursor-pointer ${
                    avatarMode === 'custom'
                      ? 'bg-[#004c6b] text-white shadow-xs'
                      : 'text-[#5c554b] hover:text-[#24201c]'
                  }`}
                >
                  <span>URL Personalizada</span>
                </button>
              </div>
            </div>

            {/* Current Selection Status & Live Preview */}
            <div className="flex items-center gap-3 bg-[#ede7db] p-2.5 rounded-lg border border-[#cfc5b8] mb-3">
              <div className="w-16 h-16 sm:w-20 sm:h-20 aspect-square rounded-lg bg-white border-2 border-[#5c554b] p-1 overflow-hidden shrink-0 flex items-center justify-center relative shadow-xs">
                {formData.avatarUrl && !imageError ? (
                  <img
                    src={formData.avatarUrl}
                    alt="Avatar Atual"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#5c554b]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono-tag font-bold text-[#24201c]">
                    Avatar Selecionado:
                  </span>
                  {currentAttached ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-tag font-bold px-2 py-0.5 rounded bg-[#f33509] text-white">
                      <Check className="w-3 h-3" />
                      {currentAttached.characterName}
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono-tag text-[#5c554b] truncate">
                      {formData.avatarUrl ? 'Link de imagem externa configurado' : 'Nenhum avatar selecionado'}
                    </span>
                  )}
                </div>

                {currentAttached && (
                  <p className="text-[11px] font-mono-tag text-[#5c554b] mt-1">
                    Parceiro: <span className="font-bold text-[#00658d]">{currentAttached.partnerDigimon}</span> • {currentAttached.crest}
                  </p>
                )}
              </div>
            </div>

            {/* OPTION 1: ATTACHED AVATARS GALLERY - FULL FIDELITY IDENTICAL TO ATTACHMENTS */}
            {avatarMode === 'gallery' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono-tag text-[#5c554b] bg-[#f5edde] px-3 py-1.5 rounded-md border border-[#ded7c8]">
                  <span className="font-bold text-[#24201c]">
                    Escolha seu digiescolhido!
                  </span>
                  <span className="text-[10px] text-[#8e8477]">
                    Clique em um card para aplicar diretamente
                  </span>
                </div>

                {/* Gallery Cards Grid (8 Attached Characters) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  {ATTACHED_AVATARS.map((char) => {
                    const isSelected =
                      formData.avatarUrl === char.url ||
                      formData.avatarUrl === char.fullUrl ||
                      formData.avatarUrl?.includes(`personagem_${char.fileNumber}_`);

                    return (
                      <div
                        key={char.id}
                        onClick={() => handleSelectAttachedAvatar(char)}
                        className={`group relative p-2 rounded-lg border-2 cursor-pointer transition-all flex flex-col items-center text-center ${
                          isSelected
                            ? 'bg-[#fff5f2] border-[#f33509] ring-2 ring-[#f33509]/40 shadow-md'
                            : 'bg-white border-[#cfc5b8] hover:border-[#5c554b] hover:bg-[#fcfaf6] shadow-xs'
                        }`}
                      >
                        {/* Selected Check Badge */}
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#f33509] text-white flex items-center justify-center shadow-xs z-10">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}

                        {/* Avatar Image Frame: 1:1 Square Close-up Shoulder Up */}
                        <div
                          className={`w-full aspect-square rounded-md bg-[#ede7db] border p-1 overflow-hidden flex items-center justify-center mb-1.5 relative ${
                            isSelected ? 'border-[#f33509] bg-white' : 'border-[#cfc5b8]'
                          }`}
                        >
                          <img
                            src={char.url}
                            alt={char.characterName}
                            className="w-full h-full object-cover drop-shadow-sm transition-transform group-hover:scale-105"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Title & Info */}
                        <div className="w-full">
                          <h4 className="text-xs font-display font-bold text-[#24201c] leading-tight truncate">
                            {char.characterName}
                          </h4>
                          <div className="mt-0.5 flex flex-col items-center gap-0.5 text-[10px] font-mono-tag text-[#5c554b]">
                            <span className="text-[#00658d] font-bold truncate max-w-full">
                              {char.partnerDigimon}
                            </span>
                            <span className="text-[9px] text-[#8e8477] truncate">
                              {char.crest}
                            </span>
                          </div>

                          {/* Quick autofill button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleApplyCharacterInfo(char);
                            }}
                            title="Preencher nome e Digimon com os dados deste personagem"
                            className="mt-1.5 w-full text-[9px] font-mono-tag font-bold py-0.5 px-1 rounded bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] border border-[#cfc5b8] transition-colors cursor-pointer"
                          >
                            Usar Dados
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* OPTION 2: CUSTOM IMAGE URL */}
            {avatarMode === 'custom' && (
              <div className="bg-[#f5edde] p-3 rounded-lg border border-[#ded7c8] space-y-2">
                <label className="block text-[11px] font-mono-tag font-bold text-[#5c554b] uppercase">
                  Link Direto da Imagem (URL Externa)
                </label>
                <input
                  type="url"
                  value={formData.avatarUrl || ''}
                  onChange={(e) => {
                    setFormData({ ...formData, avatarUrl: e.target.value });
                    setImageError(false);
                  }}
                  placeholder="https://.../sua-imagem.png"
                  className="w-full bg-white text-xs font-mono-tag text-[#24201c] px-3 py-2 rounded border border-[#5c554b] focus:outline-none focus:border-[#00a8e8]"
                />
                <p className="text-[10px] font-mono-tag text-[#8e8477]">
                  Cole um link HTTPS direto de imagem pública (.png, .jpg ou .webp).
                </p>
              </div>
            )}
          </div>

          {/* Tamer Name & Digimon Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-tag font-bold text-[#5c554b] uppercase mb-1">
                Nome do Tamer / Jogador
              </label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#fcfaf6] border border-[#5c554b] rounded px-3 py-1.5 text-xs font-display font-bold text-[#24201c] focus:outline-none focus:border-[#00a8e8]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono-tag font-bold text-[#5c554b] uppercase mb-1">
                Parceiro Digimon
              </label>
              <select
                value={formData.digimonName || 'Agumon'}
                onChange={(e) => setFormData({ ...formData, digimonName: e.target.value })}
                className="w-full bg-[#fcfaf6] border border-[#5c554b] rounded px-3 py-1.5 text-xs font-display font-bold text-[#24201c] focus:outline-none focus:border-[#00a8e8]"
              >
                {DIGIMON_PARTNER_OPTIONS.map((digi) => (
                  <option key={digi} value={digi}>
                    {digi}
                  </option>
                ))}
                {formData.digimonName && !(DIGIMON_PARTNER_OPTIONS as readonly string[]).includes(formData.digimonName) && (
                  <option value={formData.digimonName}>{formData.digimonName}</option>
                )}
              </select>
            </div>
          </div>

          {/* Brasão (Crest) & Estágio Digimon */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono-tag font-bold text-[#5c554b] uppercase mb-1">
                Brasão / Crest
              </label>
              <select
                value={formData.crest || 'Brasão da Coragem'}
                onChange={(e) => setFormData({ ...formData, crest: e.target.value })}
                className="w-full bg-[#fcfaf6] border border-[#5c554b] rounded px-3 py-1.5 text-xs font-display font-bold text-[#24201c] focus:outline-none focus:border-[#00a8e8]"
              >
                {CREST_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
                {formData.crest && !(CREST_OPTIONS as readonly string[]).includes(formData.crest) && (
                  <option value={formData.crest}>{formData.crest}</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono-tag font-bold text-[#5c554b] uppercase mb-1">
                Estágio Digimon
              </label>
              <select
                value={formData.digimonStage || 'Rookie (Criança)'}
                onChange={(e) => setFormData({ ...formData, digimonStage: e.target.value })}
                className="w-full bg-[#fcfaf6] border border-[#5c554b] rounded px-3 py-1.5 text-xs font-display font-bold text-[#24201c] focus:outline-none focus:border-[#00a8e8]"
              >
                <option value="Rookie (Criança)">Rookie (Criança)</option>
                <option value="Champion (Adulto)">Champion (Adulto)</option>
                <option value="Ultimate (Perfeito)">Ultimate (Perfeito)</option>
                <option value="Mega (Extremo)">Mega (Extremo)</option>
              </select>
            </div>
          </div>

          {/* PV (Health) */}
          <div className="grid grid-cols-2 gap-3 bg-[#fcfaf6] p-3 rounded-lg border border-[#cfc5b8]">
            <div>
              <label className="block text-[11px] font-mono-tag font-bold text-[#5c554b] uppercase mb-1">
                PV Atual
              </label>
              <input
                type="number"
                min={0}
                max={999}
                value={formData.currentPv ?? 20}
                onChange={(e) => setFormData({ ...formData, currentPv: Number(e.target.value) })}
                className="w-full bg-[#f5edde] border border-[#5c554b] rounded px-2.5 py-1 text-xs font-mono-tag font-bold text-[#24201c]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono-tag font-bold text-[#5c554b] uppercase mb-1">
                PV Máximo
              </label>
              <input
                type="number"
                min={1}
                max={999}
                value={formData.maxPv ?? 20}
                onChange={(e) => setFormData({ ...formData, maxPv: Number(e.target.value) })}
                className="w-full bg-[#f5edde] border border-[#5c554b] rounded px-2.5 py-1 text-xs font-mono-tag font-bold text-[#24201c]"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#cfc5b8]">
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled);
                  onDelete(tamer.id);
                  onClose();
                }}
                className="text-xs font-mono-tag font-bold text-[#ba1a1a] hover:text-[#93000a] flex items-center gap-1 p-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover Jogador</span>
              </button>
            )}

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 bg-[#ece6da] hover:bg-[#ded7c8] text-[#24201c] text-xs font-display font-bold rounded border border-[#5c554b]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#f33509] hover:bg-[#ff4b24] text-white text-xs font-display font-bold rounded border border-[#24201c] tactile-btn shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Salvar Ficha</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

