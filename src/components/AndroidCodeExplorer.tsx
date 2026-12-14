import React, { useState } from 'react';
import {
  Download,
  Copy,
  Check,
  FileCode2,
  FolderGit2,
  Terminal,
} from 'lucide-react';
import { ANDROID_PROJECT_FILES, AndroidSourceFile } from '../data/androidProjectFiles';
import { buildZipArchive } from '../utils/zipBuilder';

interface AndroidCodeExplorerProps {
  onDownloadZip?: () => void;
}

export const AndroidCodeExplorer: React.FC<AndroidCodeExplorerProps> = ({
  onDownloadZip,
}) => {
  const [selectedStage, setSelectedStage] = useState<number>(0); // 0 = All stages
  const [selectedFileIndex, setSelectedFileIndex] = useState<number>(11); // Default to activity_calculator.xml (Stage 3 Xiaomi Layout)
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [zipDownloadedCount, setZipDownloadedCount] = useState<number>(0);

  const visibleFiles =
    selectedStage === 0
      ? ANDROID_PROJECT_FILES
      : ANDROID_PROJECT_FILES.filter((f) => f.stage === selectedStage);

  const activeFile: AndroidSourceFile =
    ANDROID_PROJECT_FILES[selectedFileIndex] || ANDROID_PROJECT_FILES[0];

  const handleCopyCode = (file: AndroidSourceFile) => {
    navigator.clipboard?.writeText(file.content);
    setCopiedPath(file.relativePath);
    window.setTimeout(() => {
      setCopiedPath((prev) => (prev === file.relativePath ? null : prev));
    }, 2000);
  };

  const handleDownloadProjectZip = () => {
    const entries = ANDROID_PROJECT_FILES.map((f) => ({
      path: f.zipPath,
      content: f.content,
    }));
    const zipBytes = buildZipArchive(entries);
    const blob = new Blob([zipBytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CalculatorVault.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setZipDownloadedCount((c) => c + 1);
    onDownloadZip?.();
  };

  return (
    <div
      className="bg-[#121215] border border-zinc-800/90 rounded-2xl overflow-hidden flex flex-col"
      data-testid="android-code-explorer"
    >
      {/* Barra Superior do Explorador de Código Android */}
      <div className="p-4 sm:px-5 bg-[#16161A] border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FolderGit2 className="w-5 h-5 text-[#FF7425] shrink-0" />
          <div>
            <h2 className="text-sm sm:text-base font-bold text-white">
              Código-Fonte Android Studio · Edição Xiaomi v2.0 (Etapas 1 a 5)
            </h2>
            <p className="text-xs text-zinc-400">
              Todos os {ANDROID_PROJECT_FILES.length} arquivos Java, XML e Gradle prontos para compilação sem omissões
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadProjectZip}
          className="px-4 py-2 rounded-xl bg-[#FF7425] hover:bg-[#FF853E] text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-md shadow-[#FF7425]/20"
        >
          <Download className="w-4 h-4" />
          {zipDownloadedCount > 0
            ? `CalculatorVault.zip Baixado (${zipDownloadedCount}x)`
            : 'Baixar CalculatorVault.zip'}
        </button>
      </div>

      {/* Filtro por Etapa (1 a 5) */}
      <div className="px-4 py-2.5 bg-[#0E0E11] border-b border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto">
        {[
          { stage: 0, label: `Todos (${ANDROID_PROJECT_FILES.length})` },
          { stage: 1, label: 'Etapa 1: Gradle & Ícone' },
          { stage: 2, label: 'Etapa 2: Crypto & KeyWrap' },
          { stage: 3, label: 'Etapa 3: Layout Xiaomi' },
          { stage: 4, label: 'Etapa 4: Cofre & Aba Lateral' },
          { stage: 5, label: 'Etapa 5: Swipe & Botões' },
        ].map((tab) => (
          <button
            key={tab.stage}
            type="button"
            onClick={() => {
              setSelectedStage(tab.stage);
              const firstMatchIndex = ANDROID_PROJECT_FILES.findIndex(
                (f) => tab.stage === 0 || f.stage === tab.stage
              );
              if (firstMatchIndex >= 0) {
                setSelectedFileIndex(firstMatchIndex);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedStage === tab.stage
                ? 'bg-[#FF7425] text-white'
                : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Corpo Dividido: Árvore de Arquivos à esquerda + Visualizador de Código à direita */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] max-h-[600px]">
        {/* Lista de Arquivos */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-800/80 bg-[#0D0D10] overflow-y-auto p-2.5 space-y-1">
          {visibleFiles.map((file) => {
            const globalIdx = ANDROID_PROJECT_FILES.indexOf(file);
            const isSelected = globalIdx === selectedFileIndex;
            return (
              <button
                key={file.relativePath}
                type="button"
                onClick={() => setSelectedFileIndex(globalIdx)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors flex items-start gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FF7425]/15 border border-[#FF7425]/40 text-white'
                    : 'hover:bg-zinc-900/80 text-zinc-400 border border-transparent'
                }`}
              >
                <FileCode2
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    isSelected ? 'text-[#FF7425]' : 'text-zinc-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-mono font-medium truncate">
                    {file.relativePath.split('/').pop()}
                  </div>
                  <div className="text-[10px] text-zinc-500 truncate mt-0.5">
                    Etapa {file.stage} · {file.relativePath}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Visualizador do Arquivo Selecionado */}
        <div className="lg:col-span-8 flex flex-col bg-[#09090B] overflow-hidden">
          <div className="px-4 py-3 bg-[#121216] border-b border-zinc-800 flex items-center justify-between gap-2 shrink-0">
            <div className="min-w-0">
              <div className="text-xs font-mono font-semibold text-[#FF7425] truncate">
                {activeFile.relativePath}
              </div>
              <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                {activeFile.description}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopyCode(activeFile)}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              {copiedPath === activeFile.relativePath ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#FF7425]" />
                  Copiar Arquivo
                </>
              )}
            </button>
          </div>

          <pre className="flex-1 p-4 overflow-auto text-xs font-mono text-zinc-200 leading-relaxed select-all">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>

      {/* Rodapé com Comando de Compilação APK */}
      <div className="px-4 py-3 bg-[#141418] border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-[#FF7425] shrink-0" />
          <span>
            Descompacte <strong className="text-zinc-200">CalculatorVault.zip</strong> no Android Studio e execute{' '}
            <code className="text-[#FF7425] font-mono">./gradlew assembleRelease</code>
          </span>
        </div>
        <span className="font-mono text-[11px] text-zinc-500">
          MinSDK 26 · TargetSDK 34 · Java 17
        </span>
      </div>
    </div>
  );
};
