import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShieldCheck,
  FileText,
  Scale,
  Trash2,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Mail,
} from 'lucide-react';
import { playTactileClick } from '../utils/audio';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  soundEnabled: boolean;
  onClearAllLocalData: () => void;
  initialTab?: 'privacidade' | 'legal' | 'termos';
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  soundEnabled,
  onClearAllLocalData,
  initialTab = 'privacidade',
}) => {
  const [tab, setTab] = useState<'privacidade' | 'legal' | 'termos'>(initialTab);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setConfirmReset(false);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleConfirmClear = () => {
    playTactileClick(soundEnabled);
    onClearAllLocalData();
    setConfirmReset(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            playTactileClick(soundEnabled);
            onClose();
          }}
          className="absolute inset-0"
        />

        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-xl bg-[#fcfaf6] border-2 border-[#5c554b] rounded-xl shadow-2xl overflow-hidden flex flex-col z-10 max-h-[90vh]"
        >
          {/* Header */}
          <div className="bg-[#24201c] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#5c554b]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#79d8b7]" />
              <div>
                <h3 className="font-display font-bold text-sm sm:text-base tracking-wide">
                  PRIVACIDADE, SEGURANÇA E AVISO LEGAL
                </h3>
                <p className="text-[10px] font-mono-tag text-[#cfc5b8]">
                  Conformidade Google Play • Dados 100% Locais
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="p-1.5 rounded text-[#cfc5b8] hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Section tabs */}
          <div className="flex border-b border-[#dcd4c5] bg-[#f5edde] px-3 pt-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                setTab('privacidade');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono-tag font-bold rounded-t-lg border-t border-x transition-colors ${
                tab === 'privacidade'
                  ? 'bg-[#fcfaf6] text-[#004c6b] border-[#5c554b]'
                  : 'bg-[#ede7db] text-[#5c554b] border-transparent hover:text-[#24201c]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Privacidade</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                setTab('legal');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono-tag font-bold rounded-t-lg border-t border-x transition-colors ${
                tab === 'legal'
                  ? 'bg-[#fcfaf6] text-[#004c6b] border-[#5c554b]'
                  : 'bg-[#ede7db] text-[#5c554b] border-transparent hover:text-[#24201c]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Aviso Legal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                setTab('termos');
              }}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono-tag font-bold rounded-t-lg border-t border-x transition-colors ${
                tab === 'termos'
                  ? 'bg-[#fcfaf6] text-[#004c6b] border-[#5c554b]'
                  : 'bg-[#ede7db] text-[#5c554b] border-transparent hover:text-[#24201c]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Termos</span>
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-[#3a342e] leading-relaxed">
            {tab === 'privacidade' && (
              <>
                <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3 text-emerald-950 space-y-1">
                  <div className="font-display font-bold text-xs uppercase flex items-center gap-1.5 text-emerald-800">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Zero Coleta de Dados Pessoais</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    Este aplicativo não exige cadastro, não coleta dados pessoais, não exibe anúncios, não usa rastreadores e não solicita permissões sensíveis do dispositivo.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <h4 className="font-display font-bold text-[#24201c] uppercase">
                    Armazenamento Exclusivamente Local
                  </h4>
                  <p>
                    Suas fichas de Tamers, histórico de rolagens de dados, logs de combate e preferências visuais são salvos somente no armazenamento local do seu próprio aparelho (<code>localStorage</code>) para que você não perca a mesa de RPG ao recarregar ou jogar offline.
                  </p>
                  <p>
                    Nenhum dado é enviado a servidores externos ou compartilhado com terceiros.
                  </p>
                </div>

                {/* Local data deletion control */}
                <div className="bg-[#f5edde] border border-[#cfc5b8] rounded-lg p-3 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display font-bold text-xs text-[#24201c] uppercase">
                        Gerenciar &amp; Apagar Dados Locais
                      </h4>
                      <p className="text-[11px] text-[#5c554b] mt-0.5">
                        Apaga todas as fichas personalizadas, histórico de dados, logs e preferências salvas neste dispositivo.
                      </p>
                    </div>
                  </div>

                  {resetDone && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded px-2.5 py-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Todos os dados locais foram apagados e restaurados ao padrão!</span>
                    </div>
                  )}

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => {
                        playTactileClick(soundEnabled);
                        setConfirmReset(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ffdad6] hover:bg-[#ffcdc7] text-[#93000a] border border-[#ba1a1a] rounded-md text-xs font-mono-tag font-bold transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Apagar Todos os Dados Locais</span>
                    </button>
                  ) : (
                    <div className="bg-red-50 border border-red-300 rounded-lg p-2.5 space-y-2">
                      <p className="text-[11px] font-bold text-red-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Confirmar exclusão definitiva de todos os dados salvos neste dispositivo?</span>
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleConfirmClear}
                          className="px-3 py-1 bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-mono-tag font-bold rounded"
                        >
                          Sim, Apagar Tudo
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="px-3 py-1 bg-[#ede7db] hover:bg-[#ded7c8] text-[#24201c] text-xs font-mono-tag font-bold rounded border border-[#5c554b]"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                  <a
                    href="/privacidade"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tag font-bold text-[#00658d] hover:underline"
                  >
                    <span>Política de Privacidade (/privacidade)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/excluir-conta"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tag font-bold text-[#93000a] hover:underline"
                  >
                    <span>Exclusão de Conta e Dados (/excluir-conta)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </>
            )}

            {tab === 'legal' && (
              <div className="space-y-3 text-xs">
                <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 text-amber-950 space-y-1">
                  <div className="font-display font-bold uppercase text-amber-900">
                    Projeto Independente de Fãs (Não Oficial)
                  </div>
                  <p>
                    <strong>Digimon New World - Arena Digital</strong> é um aplicativo utilitário independente, gratuito e sem fins comerciais criado para auxiliar sessões de RPG de mesa entre amigos.
                  </p>
                </div>
                <p>
                  Este aplicativo <strong>não é um produto oficial</strong> e não possui afiliação, endosso, patrocínio ou vínculo com Bandai Namco Entertainment, Toei Animation ou quaisquer detentores de marcas comerciais relacionadas.
                </p>
                <p>
                  Todos os efeitos sonoros e o tema musical digital do aplicativo são gerados localmente por síntese de áudio (Web Audio API), sem streaming oculto ou uso indevido de APIs de terceiros.
                </p>
                <div className="bg-[#f5edde] border border-[#cfc5b8] rounded-lg p-3 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#00658d] shrink-0" />
                  <div>
                    <span className="font-bold text-[#24201c]">Contato do Desenvolvedor: </span>
                    <a href="mailto:lopesjoaoguilherme@gmail.com" className="text-[#00658d] font-mono-tag hover:underline">
                      lopesjoaoguilherme@gmail.com
                    </a>
                  </div>
                </div>
              </div>
            )}

            {tab === 'termos' && (
              <div className="space-y-3 text-xs">
                <h4 className="font-display font-bold text-[#24201c] uppercase">
                  Termos de Uso da Arena Digital
                </h4>
                <p>
                  1. O aplicativo é disponibilizado gratuitamente para organização de mesas de RPG, rolagem de dados D6, controle de turnos e registro de combate.
                </p>
                <p>
                  2. Caso o usuário opte por inserir links HTTPS externos para avatares, fundos de arena ou playlists musicais pessoais, o usuário é responsável pelos links escolhidos e pelo respeito aos direitos autorais e termos dos respectivos sites externos.
                </p>
                <p>
                  3. O aplicativo funciona de modo offline após o primeiro carregamento e mantém os registros localmente no dispositivo do usuário.
                </p>
                <a
                  href="/terms.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono-tag font-bold text-[#00658d] hover:underline pt-1"
                >
                  <span>Abrir Termos de Uso completos (HTML)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-[#f5edde] px-4 py-2.5 border-t border-[#dcd4c5] flex items-center justify-between">
            <span className="text-[10px] font-mono-tag text-[#5c554b]">
              Arena Digital • Companion RPG Independente
            </span>
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onClose();
              }}
              className="px-4 py-1.5 bg-[#24201c] hover:bg-[#38332d] text-white text-xs font-display font-bold rounded-lg transition-colors"
            >
              Fechar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
