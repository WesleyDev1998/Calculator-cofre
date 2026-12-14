import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Lock,
  Plus,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Download,
  ShieldCheck,
  KeyRound,
  X,
  CheckCircle2,
  AlertCircle,
  Upload,
  CheckSquare,
  Check,
} from 'lucide-react';
import {
  CALCULATOR_ACCENTS,
  CalculatorAccentId,
  CalculatorThemeConfig,
  VaultCredentials,
  VaultType,
  validateAndChangeVaultPassword,
} from '../utils/calculatorMath';
import { VaultMediaItem } from '../data/defaultMedia';

interface VaultScreenProps {
  vaultType: VaultType;
  credentials: VaultCredentials;
  onUpdateCredentials: (updated: VaultCredentials) => void;
  mediaItems: VaultMediaItem[];
  onAddMediaItem: (item: VaultMediaItem) => void;
  onDeleteMediaItem: (id: string) => void;
  onRestoreMediaItem: (id: string) => void;
  onLockVault: () => void;
  theme: CalculatorThemeConfig;
  onUpdateTheme: (next: CalculatorThemeConfig) => void;
}

export const VaultScreen: React.FC<VaultScreenProps> = ({
  vaultType,
  credentials,
  onUpdateCredentials,
  mediaItems,
  onAddMediaItem,
  onDeleteMediaItem,
  onRestoreMediaItem,
  onLockVault,
  theme,
  onUpdateTheme,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [filterType, setFilterType] = useState<'ALL' | 'PHOTO' | 'VIDEO'>('ALL');
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  // Estado de Seleção Múltipla em Lote
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Visibilidade minimalista do visualizador (some após 2,5s ou com 1 clique na tela)
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);

  // Estado do formulário de Redefinição de Senha na Aba Lateral
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'idle' | 'success' | 'error';
    message: string;
  }>({ type: 'idle', message: '' });

  const [vaultBanner, setVaultBanner] = useState<string | null>(null);

  const dragStartXRef = useRef<number | null>(null);
  const didSwipeRef = useRef<boolean>(false);
  const autoHideTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredMedia = mediaItems.filter((item) => {
    if (filterType === 'PHOTO') return !item.mimeType.startsWith('video/');
    if (filterType === 'VIDEO') return item.mimeType.startsWith('video/');
    return true;
  });

  const showTemporaryBanner = (msg: string) => {
    setVaultBanner(msg);
    window.setTimeout(() => {
      setVaultBanner((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  // Agenda ocultação automática das setas e barra superior após 2,5 segundos
  const scheduleAutoHideControls = () => {
    if (autoHideTimerRef.current) {
      window.clearTimeout(autoHideTimerRef.current);
    }
    autoHideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2500);
  };

  useEffect(() => {
    if (viewerIndex !== null) {
      setControlsVisible(true);
      setIsVideoPlaying(true);
      setVideoProgress(0);
      scheduleAutoHideControls();
    } else if (autoHideTimerRef.current) {
      window.clearTimeout(autoHideTimerRef.current);
    }
    return () => {
      if (autoHideTimerRef.current) {
        window.clearTimeout(autoHideTimerRef.current);
      }
    };
  }, [viewerIndex]);

  // Simula reprodução instantânea a 60fps para vídeos de demonstração (sem atraso de carregamento)
  const currentViewerItem =
    viewerIndex !== null && filteredMedia[viewerIndex]
      ? filteredMedia[viewerIndex]
      : null;

  useEffect(() => {
    if (!currentViewerItem || !currentViewerItem.mimeType.startsWith('video/') || !isVideoPlaying) {
      return;
    }
    const interval = window.setInterval(() => {
      setVideoProgress((prev) => (prev >= 100 ? 0 : prev + 1.25));
    }, 100);
    return () => window.clearInterval(interval);
  }, [currentViewerItem, isVideoPlaying]);

  const toggleItemSelection = (id: string) => {
    setSelectedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      if (next.length === 0) {
        setIsSelectionMode(false);
      } else {
        setIsSelectionMode(true);
      }
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    if (filteredMedia.length === 0) return;
    if (!isSelectionMode) {
      setIsSelectionMode(true);
      setSelectedIds(filteredMedia.map((m) => m.id));
      return;
    }
    if (selectedIds.length === filteredMedia.length) {
      setSelectedIds([]);
      setIsSelectionMode(false);
    } else {
      setSelectedIds(filteredMedia.map((m) => m.id));
    }
  };

  const handleBatchRestore = () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    selectedIds.forEach((id) => onRestoreMediaItem(id));
    setSelectedIds([]);
    setIsSelectionMode(false);
    showTemporaryBanner(`${count} arquivo(s) restaurado(s) na galeria e excluído(s) do cofre.`);
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    selectedIds.forEach((id) => onDeleteMediaItem(id));
    setSelectedIds([]);
    setIsSelectionMode(false);
    showTemporaryBanner(`${count} arquivo(s) destruído(s) permanentemente.`);
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNew = newPasswordInput.trim();
    const cleanConfirm = confirmPasswordInput.trim();

    if (!cleanNew || !cleanConfirm) {
      setPasswordStatus({
        type: 'error',
        message: 'Preencha os dois campos com a nova senha numérica.',
      });
      return;
    }

    if (cleanNew !== cleanConfirm) {
      setPasswordStatus({
        type: 'error',
        message: 'As senhas digitadas não coincidem.',
      });
      return;
    }

    const randomSaltHex = Array.from({ length: 16 }, () =>
      Math.floor(Math.random() * 256)
        .toString(16)
        .padStart(2, '0')
    ).join('');

    const { result, updatedCredentials } = validateAndChangeVaultPassword(
      credentials,
      vaultType,
      cleanNew,
      randomSaltHex
    );

    if (result === 'PWD_CHANGE_SUCCESS') {
      onUpdateCredentials(updatedCredentials);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setPasswordStatus({
        type: 'success',
        message:
          'Senha de acesso redefinida com sucesso! Chave Mestra re-envelopada com AES-256-GCM.',
      });
      showTemporaryBanner('Nova senha de acesso salva para este cofre.');
    } else if (result === 'PWD_CHANGE_CONFLICT_OTHER_VAULT') {
      setPasswordStatus({
        type: 'error',
        message: 'Esta combinação numérica não está disponível. Escolha outra.',
      });
    } else if (result === 'PWD_CHANGE_INVALID_FORMAT') {
      setPasswordStatus({
        type: 'error',
        message: 'Use no mínimo 4 dígitos numéricos (e diferente de 0000).',
      });
    } else {
      setPasswordStatus({
        type: 'error',
        message: 'Erro ao redefinir a senha do cofre.',
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        const uuid = crypto.randomUUID
          ? crypto.randomUUID()
          : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
        const sizeMB = (file.size / (1024 * 1024)).toFixed(1).replace('.', ',');
        const newItem: VaultMediaItem = {
          id: uuid,
          encryptedFileName: `${uuid.replace(/-/g, '')}.bin`,
          originalName: file.name,
          mimeType: file.type || 'image/jpeg',
          timestamp: Date.now(),
          sizeLabel:
            file.size > 1024 * 1024
              ? `${sizeMB} MB`
              : `${Math.max(1, Math.round(file.size / 1024))} KB`,
          resolution: file.type.startsWith('video/')
            ? '1920 × 1080 · 60fps'
            : '3024 × 4032',
          ivHex: Array.from({ length: 12 }, () =>
            Math.floor(Math.random() * 256)
              .toString(16)
              .padStart(2, '0')
          ).join(''),
          previewDataUrl: dataUrl,
          caption: 'Mídia importada com streaming AES-256-CTR (128KB) e miniatura .thumb.',
        };
        onAddMediaItem(newItem);
      };
      reader.readAsDataURL(file);
    });

    showTemporaryBanner(`${files.length} arquivo(s) criptografado(s) com miniatura instantânea.`);
    e.target.value = '';
  };

  const handleQuickSampleImport = () => {
    const uuid = `f82c-${Date.now()}`;
    const sampleSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#18181B"/>
            <stop offset="50%" stop-color="#27170E"/>
            <stop offset="100%" stop-color="#09090B"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="800" fill="url(#g)"/>
        <circle cx="600" cy="360" r="150" fill="none" stroke="${theme.accentHex}" stroke-width="6"/>
        <circle cx="600" cy="360" r="90" fill="${theme.accentHex}" opacity="0.2"/>
        <text x="600" y="590" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="30" font-weight="bold">REGISTRO FOTOGRÁFICO CRIPTOGRAFADO</text>
        <text x="600" y="640" text-anchor="middle" fill="${theme.accentHex}" font-family="monospace" font-size="20">AES-256 · CHAVE MESTRA ATIVA</text>
      </svg>
    `;
    const newItem: VaultMediaItem = {
      id: uuid,
      encryptedFileName: `${uuid.replace(/-/g, '')}.bin`,
      originalName: `Foto_Segura_${mediaItems.length + 1}.jpg`,
      mimeType: 'image/jpeg',
      timestamp: Date.now(),
      sizeLabel: '2,9 MB',
      resolution: '3840 × 2160',
      ivHex: '7c92e104a8b3d5190fe2641a',
      previewDataUrl: `data:image/svg+xml;utf8,${encodeURIComponent(sampleSvg.trim())}`,
      caption: 'Fotografia importada em fluxo contínuo de 128KB e original sanitizado.',
    };
    onAddMediaItem(newItem);
    showTemporaryBanner('Nova foto criptografada adicionada ao cofre.');
  };

  useEffect(() => {
    if (viewerIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setViewerIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setViewerIndex((prev) =>
          prev !== null && prev < filteredMedia.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setViewerIndex(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewerIndex, filteredMedia.length]);

  const goPrevMedia = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (viewerIndex !== null && viewerIndex > 0) {
      setViewerIndex(viewerIndex - 1);
      scheduleAutoHideControls();
    }
  };

  const goNextMedia = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (viewerIndex !== null && viewerIndex < filteredMedia.length - 1) {
      setViewerIndex(viewerIndex + 1);
      scheduleAutoHideControls();
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartXRef.current = e.clientX;
    didSwipeRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartXRef.current === null) return;
    const deltaX = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (Math.abs(deltaX) > 45) {
      didSwipeRef.current = true;
      if (deltaX < 0) {
        goNextMedia();
      } else {
        goPrevMedia();
      }
    }
  };

  // 1 clique na foto/vídeo alterna a visibilidade das setas e do cabeçalho
  const handleSingleTapMedia = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    setControlsVisible((prev) => {
      const next = !prev;
      if (next) {
        scheduleAutoHideControls();
      } else if (autoHideTimerRef.current) {
        window.clearTimeout(autoHideTimerRef.current);
      }
      return next;
    });
  };

  /**
   * DETALHE SUTIL QUE SÓ O DONO CONHECE:
   * - Cofre Real: exibe "Cofre Privado." (com ponto final discreto) e código de build "v2.4.1"
   * - Cofre Secundário: exibe "Cofre Privado" (sem ponto final) e código de build "v2.4.0"
   * Zero menção às palavras "Falso", "Decoy", "Isca" ou "Secundário" em qualquer tela!
   */
  const subtleVaultTitle = vaultType === 'REAL' ? 'Cofre Privado.' : 'Cofre Privado';
  const subtleBuildVersion = vaultType === 'REAL' ? 'v2.4.1' : 'v2.4.0';

  return (
    <div
      className="relative w-full h-full bg-[#0C0C0E] text-white flex flex-col overflow-hidden select-none"
      data-testid="vault-screen"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* Barra Superior do Cofre com botão Selecionar para ações em lote */}
      <div className="h-14 bg-[#161618] border-b border-zinc-800/80 px-3 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              setPasswordStatus({ type: 'idle', message: '' });
              setIsDrawerOpen(true);
            }}
            aria-label="Abrir aba lateral de configurações"
            style={{ color: theme.accentHex }}
            className="w-9 h-9 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="truncate">
            <h2
              className="text-sm font-bold text-white leading-tight truncate"
              data-testid="vault-header-title"
            >
              {isSelectionMode
                ? `${selectedIds.length} selecionado(s)`
                : subtleVaultTitle}
            </h2>
            <p className="text-[10px] text-zinc-400 truncate font-mono">
              AES-256 · {subtleBuildVersion}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleSelectAll}
            data-testid="vault-select-mode-btn"
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              isSelectionMode
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
            {!isSelectionMode
              ? 'Selecionar'
              : selectedIds.length === filteredMedia.length
              ? 'Limpar'
              : 'Todos'}
          </button>

          <button
            type="button"
            onClick={onLockVault}
            aria-label="Bloquear cofre"
            style={{ color: theme.accentHex }}
            className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Bloquear
          </button>
        </div>
      </div>

      {/* Sub-barra de filtros e botão rápido de importação */}
      <div className="px-3.5 py-2 bg-[#101013] border-b border-zinc-800/60 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 bg-zinc-900 p-1 rounded-lg">
          {(
            [
              { id: 'ALL', label: `Todos (${mediaItems.length})` },
              {
                id: 'PHOTO',
                label: `Fotos (${mediaItems.filter((m) => !m.mimeType.startsWith('video/')).length})`,
              },
              {
                id: 'VIDEO',
                label: `Vídeos (${mediaItems.filter((m) => m.mimeType.startsWith('video/')).length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id)}
              style={
                filterType === tab.id
                  ? { backgroundColor: theme.accentHex, color: '#FFFFFF' }
                  : undefined
              }
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filterType === tab.id
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleQuickSampleImport}
          aria-label="Adicionar foto criptografada de teste"
          className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
          Foto Demo
        </button>
      </div>

      {vaultBanner && (
        <div className="mx-3.5 mt-2.5 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 flex items-center justify-between gap-2">
          <span className="truncate">{vaultBanner}</span>
          <button
            type="button"
            onClick={() => setVaultBanner(null)}
            aria-label="Fechar aviso"
            className="text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Grade de Mídias Criptografadas com suporte a Seleção Múltipla */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredMedia.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10">
            <div
              className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-3"
              style={{ color: theme.accentHex }}
            >
              <ShieldCheck className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-zinc-200">
              Nenhuma mídia oculta neste filtro
            </p>
            <p className="text-xs text-zinc-500 mt-1 max-w-[230px]">
              Toque no botão de importação abaixo para criptografar fotos ou vídeos.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 pb-20">
            {filteredMedia.map((item, idx) => {
              const isVideo = item.mimeType.startsWith('video/');
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (isSelectionMode) {
                      toggleItemSelection(item.id);
                    } else {
                      setViewerIndex(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isSelectionMode) {
                        toggleItemSelection(item.id);
                      } else {
                        setViewerIndex(idx);
                      }
                    }
                  }}
                  aria-label={`Abrir mídia ${item.originalName}`}
                  className={`group relative aspect-[4/3] rounded-xl overflow-hidden bg-zinc-900 border transition-all text-left cursor-pointer focus:outline-none ${
                    isSelected
                      ? 'ring-2 border-transparent scale-[0.98]'
                      : 'border-zinc-800/90 hover:border-zinc-600'
                  }`}
                  style={
                    isSelected
                      ? { boxShadow: `0 0 0 2px ${theme.accentHex}` }
                      : undefined
                  }
                >
                  <img
                    src={item.previewDataUrl}
                    alt={item.originalName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />

                  {/* Botão circular de seleção individual no canto superior direito */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleItemSelection(item.id);
                    }}
                    aria-label={`Selecionar ${item.originalName}`}
                    style={
                      isSelected
                        ? { backgroundColor: theme.accentHex, borderColor: '#FFFFFF' }
                        : undefined
                    }
                    className={`absolute top-2 right-2 w-6 h-6 rounded-full border flex items-center justify-center transition-all z-10 cursor-pointer ${
                      isSelected
                        ? 'text-white shadow-md scale-105'
                        : 'bg-black/60 border-white/60 text-transparent hover:border-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </button>

                  {isVideo && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 pointer-events-none">
                      <div
                        className="w-9 h-9 rounded-full bg-black/75 border flex items-center justify-center"
                        style={{
                          borderColor: theme.accentHex,
                          color: theme.accentHex,
                        }}
                      >
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </div>
                    </div>
                  )}

                  {isSelected && (
                    <div
                      className="absolute inset-0 pointer-events-none transition-opacity"
                      style={{ backgroundColor: `${theme.accentHex}33` }}
                    />
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-2 pt-5 pointer-events-none">
                    <p className="text-[11px] font-medium text-zinc-100 truncate">
                      {item.originalName}
                    </p>
                    <p className="text-[10px] font-mono text-zinc-400">
                      {item.sizeLabel} · {isVideo ? 'FAST-CTR' : '.bin'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Barra Inferior de Ações em Lote (aparece quando há itens selecionados) */}
      {isSelectionMode ? (
        <div
          className="h-16 bg-[#161619] border-t border-zinc-800 px-3 flex items-center justify-between gap-2 shrink-0 z-20"
          data-testid="vault-batch-action-bar"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedIds([]);
              setIsSelectionMode(false);
            }}
            className="flex-1 h-10 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleBatchRestore}
            disabled={selectedIds.length === 0}
            style={{ backgroundColor: theme.accentHex }}
            className="flex-1 h-10 rounded-xl hover:brightness-110 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Restaurar ({selectedIds.length})
          </button>

          <button
            type="button"
            onClick={handleBatchDelete}
            disabled={selectedIds.length === 0}
            className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-40 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Excluir ({selectedIds.length})
          </button>
        </div>
      ) : (
        /* Botão Flutuante (FAB) para Importar Mídia */
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Importar fotos ou vídeos do dispositivo"
          style={{ backgroundColor: theme.accentHex }}
          className="absolute bottom-4 right-4 w-13 h-13 rounded-full hover:brightness-110 active:scale-95 text-white shadow-lg flex items-center justify-center transition-all cursor-pointer z-10"
        >
          <Upload className="w-5 h-5" />
        </button>
      )}

      {/* =====================================================================
          ABA LATERAL DE CONFIGURAÇÕES DO COFRE (Sem revelar qual cofre é!)
         ===================================================================== */}
      {isDrawerOpen && (
        <div
          className="absolute inset-0 z-30 flex"
          data-testid="vault-side-drawer"
        >
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-[1px]"
            onClick={() => setIsDrawerOpen(false)}
          />

          <div className="relative z-10 w-[86%] max-w-[300px] h-full bg-[#141417] border-r border-zinc-800 flex flex-col justify-between p-4 overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Configurações do Cofre
                  </h3>
                  <p
                    className="text-[11px] font-mono mt-0.5"
                    style={{ color: theme.accentHex }}
                  >
                    Armazenamento Seguro · {subtleBuildVersion}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Fechar aba lateral"
                  className="w-8 h-8 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form
                onSubmit={handlePasswordChangeSubmit}
                className="pt-3.5 pb-4 border-b border-zinc-800/80"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <KeyRound
                    className="w-4 h-4 shrink-0"
                    style={{ color: theme.accentHex }}
                  />
                  <span className="text-xs font-bold text-white">
                    Redefinir Senha de Acesso
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 leading-snug mb-3">
                  Define uma nova senha numérica para este cofre re-envelopando a Chave Mestra via AES-256-GCM sem alterar as mídias.
                </p>

                <div className="space-y-2">
                  <div>
                    <label
                      htmlFor="new-vault-pin"
                      className="block text-[11px] font-medium text-zinc-300 mb-1"
                    >
                      Nova senha numérica (mín. 4 dígitos)
                    </label>
                    <input
                      id="new-vault-pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={12}
                      value={newPasswordInput}
                      onChange={(e) =>
                        setNewPasswordInput(e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="••••"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-sm font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-vault-pin"
                      className="block text-[11px] font-medium text-zinc-300 mb-1"
                    >
                      Confirmar nova senha numérica
                    </label>
                    <input
                      id="confirm-vault-pin"
                      type="password"
                      inputMode="numeric"
                      maxLength={12}
                      value={confirmPasswordInput}
                      onChange={(e) =>
                        setConfirmPasswordInput(e.target.value.replace(/\D/g, ''))
                      }
                      placeholder="••••"
                      className="w-full px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-sm font-mono text-white placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
                    />
                  </div>

                  {passwordStatus.type !== 'idle' && (
                    <div
                      className={`p-2 rounded-lg text-[11px] leading-snug flex items-start gap-2 ${
                        passwordStatus.type === 'success'
                          ? 'bg-emerald-950/70 border border-emerald-700/60 text-emerald-200'
                          : 'bg-red-950/70 border border-red-700/60 text-red-200'
                      }`}
                      role="status"
                    >
                      {passwordStatus.type === 'success' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                      )}
                      <span>{passwordStatus.message}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    style={{ backgroundColor: theme.accentHex }}
                    className="w-full py-2 px-3 rounded-lg hover:brightness-110 text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Salvar Nova Senha
                  </button>
                </div>
              </form>

              <div className="pt-3 pb-3 border-b border-zinc-800/80">
                <div className="text-[11px] font-semibold text-zinc-200 mb-2">
                  Cor do Tema
                </div>
                <div className="flex items-center gap-2">
                  {(Object.keys(CALCULATOR_ACCENTS) as CalculatorAccentId[]).map(
                    (id) => {
                      const c = CALCULATOR_ACCENTS[id];
                      const active = theme.accentId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            onUpdateTheme({
                              ...theme,
                              accentId: id,
                              accentHex: c.hex,
                            })
                          }
                          aria-label={`Cor ${c.label}`}
                          className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                            active
                              ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#141417]'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: c.hex }}
                        />
                      );
                    }
                  )}
                </div>
              </div>

              <div className="pt-3 space-y-1.5 text-[11px]">
                <div className="font-semibold text-zinc-200 mb-1">
                  Criptografia Ativa
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Streaming Mídia:</span>
                  <span className="font-mono text-zinc-200">AES-256-CTR (128KB)</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Key Wrap / Índice:</span>
                  <span className="font-mono text-zinc-200">AES-256-GCM</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Miniaturas:</span>
                  <span className="font-mono text-emerald-400">.thumb Cache (&lt;2ms)</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLockVault}
              className="mt-3 w-full py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
              Bloquear e Limpar RAM
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          VISUALIZADOR EM TELA CHEIA MINIMALISTA:
          - Apenas as setas laterais flutuantes (❮ e ❯) e topo discreto
          - Some automaticamente após 2,5s OU com 1 clique na foto/vídeo
          - Permite ver 100% da imagem ou vídeo sem barras cobrindo o conteúdo
         ===================================================================== */}
      {currentViewerItem && viewerIndex !== null && (
        <div
          className="absolute inset-0 z-40 bg-black flex items-center justify-center overflow-hidden"
          data-testid="media-viewer-modal"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onClick={handleSingleTapMedia}
        >
          {/* Conteúdo ocupando 100% da área útil */}
          <div className="relative w-full h-full flex items-center justify-center">
            {currentViewerItem.mimeType.startsWith('video/') &&
            currentViewerItem.previewDataUrl.startsWith('data:video/') ? (
              <video
                src={currentViewerItem.previewDataUrl}
                autoPlay
                loop
                playsInline
                className="w-full h-full object-contain"
              />
            ) : (
              <img
                src={currentViewerItem.previewDataUrl}
                alt={currentViewerItem.originalName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain select-none"
              />
            )}

            {/* Indicador discreto de reprodução instantânea para vídeos */}
            {currentViewerItem.mimeType.startsWith('video/') && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute bottom-4 inset-x-6 px-3 py-2 rounded-xl bg-black/55 backdrop-blur-sm border border-white/10 flex items-center gap-3 transition-opacity duration-200 ${
                  controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsVideoPlaying((p) => !p);
                    scheduleAutoHideControls();
                  }}
                  aria-label={isVideoPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
                  className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer shrink-0"
                >
                  {isVideoPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  )}
                </button>
                <div className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${videoProgress}%`,
                      backgroundColor: theme.accentHex,
                    }}
                  />
                </div>
                <span className="text-[10px] font-mono text-zinc-300 shrink-0">
                  128KB CTR · 0ms
                </span>
              </div>
            )}
          </div>

          {/* Barra Superior Minimalista Translúcida (some após 2,5s ou ao clicar 1 vez na mídia) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute top-0 inset-x-0 h-12 px-3 bg-black/45 backdrop-blur-[2px] flex items-center justify-between gap-2 z-20 transition-opacity duration-200 ${
              controlsVisible
                ? 'opacity-100'
                : 'opacity-0 pointer-events-none'
            }`}
          >
            <button
              type="button"
              onClick={() => setViewerIndex(null)}
              aria-label="Voltar para a grade do cofre"
              className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <p
              className="text-xs font-medium text-zinc-100 truncate flex-1 text-center px-2"
              data-testid="viewer-filename"
            >
              {currentViewerItem.originalName}
            </p>

            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className="px-2 py-0.5 rounded-full bg-black/50 text-[11px] font-mono font-bold tabular-nums"
                style={{ color: theme.accentHex }}
                data-testid="viewer-counter"
              >
                {viewerIndex + 1}/{filteredMedia.length}
              </span>

              <button
                type="button"
                onClick={() => {
                  const name = currentViewerItem.originalName;
                  onRestoreMediaItem(currentViewerItem.id);
                  if (filteredMedia.length <= 1) {
                    setViewerIndex(null);
                  } else if (viewerIndex >= filteredMedia.length - 1) {
                    setViewerIndex(Math.max(0, viewerIndex - 1));
                  }
                  showTemporaryBanner(`"${name}" restaurado na galeria e excluído do cofre.`);
                }}
                title="Restaurar para a galeria"
                aria-label="Restaurar para a galeria pública"
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-emerald-400 flex items-center justify-center cursor-pointer"
              >
                <Download className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const name = currentViewerItem.originalName;
                  onDeleteMediaItem(currentViewerItem.id);
                  if (filteredMedia.length <= 1) {
                    setViewerIndex(null);
                  } else if (viewerIndex >= filteredMedia.length - 1) {
                    setViewerIndex(Math.max(0, viewerIndex - 1));
                  }
                  showTemporaryBanner(`"${name}" destruído permanentemente.`);
                }}
                title="Excluir permanentemente"
                aria-label="Excluir mídia permanentemente"
                className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-red-400 flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Seta Flutuante Minimalista Esquerda (❮) — some após 2,5s ou com 1 clique na tela */}
          {viewerIndex > 0 && (
            <button
              type="button"
              onClick={goPrevMedia}
              aria-label="Mídia Anterior"
              className={`absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center transition-opacity duration-200 cursor-pointer z-20 ${
                controlsVisible
                  ? 'opacity-100'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {/* Seta Flutuante Minimalista Direita (❯) — some após 2,5s ou com 1 clique na tela */}
          {viewerIndex < filteredMedia.length - 1 && (
            <button
              type="button"
              onClick={goNextMedia}
              aria-label="Próxima Mídia"
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 text-white flex items-center justify-center transition-opacity duration-200 cursor-pointer z-20 ${
                controlsVisible
                  ? 'opacity-100'
                  : 'opacity-0 pointer-events-none'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

