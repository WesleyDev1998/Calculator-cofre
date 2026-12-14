import React, { useState } from 'react';
import {
  Shield,
  Smartphone,
  RotateCcw,
  SlidersHorizontal,
  History,
  Palette,
  Lock,
  Unlock,
} from 'lucide-react';
import {
  CalculationHistoryItem,
  CalculatorState,
  CalculatorThemeConfig,
  DEFAULT_CALCULATOR_THEME,
  INITIAL_CALCULATOR_STATE,
  VaultCredentials,
  VaultType,
} from './utils/calculatorMath';
import {
  INITIAL_DECOY_VAULT_MEDIA,
  INITIAL_REAL_VAULT_MEDIA,
  VaultMediaItem,
} from './data/defaultMedia';
import { ANDROID_PROJECT_FILES } from './data/androidProjectFiles';
import { buildZipArchive } from './utils/zipBuilder';
import { MinimalistAppIcon } from './components/MinimalistAppIcon';
import { XiaomiCalculator } from './components/XiaomiCalculator';
import { VaultScreen } from './components/VaultScreen';
import { AndroidCodeExplorer } from './components/AndroidCodeExplorer';

const INITIAL_CALCULATION_HISTORY: CalculationHistoryItem[] = [
  {
    id: 'hist-seed-1',
    expression: '1.250 × 4',
    result: '5000',
    timestamp: '10:48',
  },
  {
    id: 'hist-seed-2',
    expression: '480 ÷ 12',
    result: '40',
    timestamp: '10:51',
  },
];

export default function App() {
  // Credenciais pré-configuradas para que o usuário possa testar imediatamente (ou resetar para testar o 0000=)
  const [credentials, setCredentials] = useState<VaultCredentials>({
    isConfigured: true,
    realPassword: '8520',
    decoyPassword: '1234',
    realMasterKeyId: 'MK-REAL-256-9F8A',
    decoyMasterKeyId: 'MK-DECOY-256-3B1C',
    realWrapSaltHex: '7f4a92c108e3d5b61920fa84c3e1092b',
    decoyWrapSaltHex: '3c18e094b2a76d51f083c291a47e601d',
    lastKeyWrapTimestamp: Date.now(),
  });

  const [calcState, setCalcState] = useState<CalculatorState>(
    INITIAL_CALCULATOR_STATE
  );
  const [unlockedVault, setUnlockedVault] = useState<VaultType | null>(null);

  const [historyItems, setHistoryItems] = useState<CalculationHistoryItem[]>(
    INITIAL_CALCULATION_HISTORY
  );

  const [theme, setTheme] = useState<CalculatorThemeConfig>(
    DEFAULT_CALCULATOR_THEME
  );

  const [realVaultMedia, setRealVaultMedia] = useState<VaultMediaItem[]>(
    INITIAL_REAL_VAULT_MEDIA
  );
  const [decoyVaultMedia, setDecoyVaultMedia] = useState<VaultMediaItem[]>(
    INITIAL_DECOY_VAULT_MEDIA
  );

  const handleConfigurePasswords = (realPwd: string, decoyPwd: string) => {
    setCredentials((prev) => ({
      ...prev,
      isConfigured: true,
      realPassword: realPwd,
      decoyPassword: decoyPwd,
      lastKeyWrapTimestamp: Date.now(),
    }));
    // Remove do histórico caso alguma das senhas tenha sido digitada antes
    setHistoryItems((prev) =>
      prev.filter(
        (item) =>
          item.expression !== realPwd &&
          item.expression !== decoyPwd &&
          item.result !== realPwd &&
          item.result !== decoyPwd
      )
    );
  };

  const handleAddHistoryItem = (expression: string, result: string) => {
    if (
      expression === credentials.realPassword ||
      expression === credentials.decoyPassword ||
      expression === '0000'
    ) {
      return;
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const newItem: CalculationHistoryItem = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      expression,
      result,
      timestamp: `${hh}:${mm}`,
    };
    setHistoryItems((prev) => [newItem, ...prev.slice(0, 29)]);
  };

  const handleClearHistory = () => {
    setHistoryItems([]);
  };

  const handleResetToStealthSetup = () => {
    setUnlockedVault(null);
    setCredentials((prev) => ({
      ...prev,
      isConfigured: false,
    }));
    setCalcState({
      currentInput: '',
      displayValue: 'DEFINIR SENHA REAL + =',
      historyValue: 'MODO DE CONFIGURAÇÃO (0000= ATIVADO)',
      setupState: 'AWAITING_REAL_PWD',
      pendingRealPassword: null,
      lastActionWasResult: false,
    });
  };

  const handleQuickDownloadZip = () => {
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
  };

  const activeMediaList =
    unlockedVault === 'REAL' ? realVaultMedia : decoyVaultMedia;

  const handleAddMedia = (item: VaultMediaItem) => {
    if (unlockedVault === 'REAL') {
      setRealVaultMedia((prev) => [item, ...prev]);
    } else if (unlockedVault === 'DECOY') {
      setDecoyVaultMedia((prev) => [item, ...prev]);
    }
  };

  const handleDeleteMedia = (id: string) => {
    if (unlockedVault === 'REAL') {
      setRealVaultMedia((prev) => prev.filter((m) => m.id !== id));
    } else if (unlockedVault === 'DECOY') {
      setDecoyVaultMedia((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleRestoreMedia = (id: string) => {
    handleDeleteMedia(id);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#09090B]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
          <a
            href="#simulador"
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Calculator Vault
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <a
              href="#simulador"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Simulador Xiaomi
            </a>
            <a
              href="#senhas"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Senhas & Sinal Secreto
            </a>
            <a
              href="#arquitetura"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Histórico & Temas
            </a>
            <a
              href="#codigo-android"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Código Android (Etapas 1–5)
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleQuickDownloadZip}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#FF7425] hover:bg-[#FF853E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm shadow-[#FF7425]/20"
            >
              Baixar CalculatorVault.zip
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 space-y-12">
        {/* Seção Principal: Dispositivo Xiaomi Interativo + Painel de Controle */}
        <section
          id="simulador"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Coluna Esquerda (5 cols): Aparelho Smartphone com Calculadora Xiaomi / Cofre */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[385px] rounded-[42px] p-3 bg-[#18181C] border border-zinc-800 shadow-2xl">
              {/* Moldura interna da tela */}
              <div className="w-full h-[690px] rounded-[32px] bg-[#000000] overflow-hidden flex flex-col border border-zinc-900 relative">
                {/* Barra de status simulada do Android */}
                <div className="h-7 px-5 bg-[#000000] flex items-center justify-between text-[11px] font-mono text-zinc-400 shrink-0">
                  <span>10:54</span>
                  <div className="w-16 h-3.5 rounded-full bg-zinc-900 border border-zinc-800/80" />
                  <span>5G · 100%</span>
                </div>

                {/* Tela Ativa: Calculadora Xiaomi ou Cofre Criptografado */}
                <div className="flex-1 overflow-hidden relative">
                  {unlockedVault === null ? (
                    <XiaomiCalculator
                      calcState={calcState}
                      setCalcState={setCalcState}
                      credentials={credentials}
                      onConfigurePasswords={handleConfigurePasswords}
                      onUnlockVault={(vault) => setUnlockedVault(vault)}
                      historyItems={historyItems}
                      onAddHistoryItem={handleAddHistoryItem}
                      onClearHistory={handleClearHistory}
                      theme={theme}
                      onUpdateTheme={setTheme}
                    />
                  ) : (
                    <VaultScreen
                      vaultType={unlockedVault}
                      credentials={credentials}
                      onUpdateCredentials={setCredentials}
                      mediaItems={activeMediaList}
                      onAddMediaItem={handleAddMedia}
                      onDeleteMediaItem={handleDeleteMedia}
                      onRestoreMediaItem={handleRestoreMedia}
                      onLockVault={() => setUnlockedVault(null)}
                      theme={theme}
                      onUpdateTheme={setTheme}
                    />
                  )}
                </div>

                {/* Barra de gesto inferior do Android */}
                <div className="h-5 bg-[#000000] flex items-center justify-center shrink-0">
                  <div className="w-28 h-1 rounded-full bg-zinc-700" />
                </div>
              </div>
            </div>
          </div>

          {/* Coluna Direita (7 cols): Guia Interativo, Credenciais Ativas e Melhorias Xiaomi v2.4 */}
          <div className="lg:col-span-7 space-y-6">
            {/* Cabeçalho com o Ícone Minimalista */}
            <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <MinimalistAppIcon size={64} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-mono text-[#FF7425] mb-1">
                    EDIÇÃO XIAOMI HYPEROS · HISTÓRICO, TEMAS & SINAL SECRETO SUTIL
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
                    Calculadora Xiaomi com Histórico, Personalização de Cores e Cofre Discreto
                  </h1>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                    Sem rótulo de conversor, com <strong className="text-zinc-200">Histórico de Contas</strong> limpável, aba de <strong className="text-zinc-200">Layout e Cores</strong>, botão <code className="text-zinc-200 font-mono">0</code> largo na base e <strong className="text-zinc-200">zero menção a cofre falso</strong> na interface (diferenciado apenas por um ponto final sutil no título que só você conhece).
                  </p>
                </div>
              </div>
            </div>

            {/* Painel de Credenciais e Testes em 1 Clique */}
            <div
              id="senhas"
              className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Senhas Ativas & Detalhe Sutil de Identificação
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Ambos os cofres exibem exatamente a mesma interface &quot;Cofre Privado&quot; — sem qualquer palavra &quot;Falso&quot; ou &quot;Isca&quot;.
                  </p>
                </div>
                <span className="text-xs font-mono text-zinc-400">
                  Status:{' '}
                  <strong className="text-[#FF7425]">
                    {unlockedVault !== null
                      ? 'Cofre Privado Aberto'
                      : credentials.isConfigured
                      ? 'Calculadora Pronta'
                      : 'Aguardando Setup (0000=)'}
                  </strong>
                </span>
              </div>

              {/* Painel Dividido com Linha Fina (Zero Cards Dentro de Cards) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/80 border-t border-b border-zinc-800/80">
                <div className="py-4 sm:pr-5 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                      <span className="whitespace-nowrap">Senha Principal (Cofre 1)</span>
                      <span className="font-mono text-[#FF7425] whitespace-nowrap">
                        Título: &quot;Cofre Privado.&quot;
                      </span>
                    </div>
                    <div
                      className="text-2xl font-mono font-bold text-white mt-1 tabular-nums"
                      data-testid="active-real-pin"
                    >
                      {credentials.isConfigured ? `${credentials.realPassword} =` : 'Não definida'}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Detalhe sutil que só você sabe: possui um <strong className="text-zinc-200">ponto final (.)</strong> após &quot;Cofre Privado.&quot; e build <code className="text-zinc-300 font-mono">v2.4.1</code> no menu.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!credentials.isConfigured) {
                        handleConfigurePasswords('8520', '1234');
                      }
                      setUnlockedVault('REAL');
                    }}
                    className="mt-3.5 w-full py-2 px-3 rounded-lg bg-[#FF7425] hover:bg-[#FF853E] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Testar Senha 1 ({credentials.realPassword}=)
                  </button>
                </div>

                <div className="py-4 sm:pl-5 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                      <span className="whitespace-nowrap">Senha Secundária (Cofre 2)</span>
                      <span className="font-mono text-zinc-400 whitespace-nowrap">
                        Título: &quot;Cofre Privado&quot;
                      </span>
                    </div>
                    <div
                      className="text-2xl font-mono font-bold text-white mt-1 tabular-nums"
                      data-testid="active-decoy-pin"
                    >
                      {credentials.isConfigured ? `${credentials.decoyPassword} =` : 'Não definida'}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Zero menção a cofre falso: o título aparece <strong className="text-zinc-200">sem ponto final</strong> (&quot;Cofre Privado&quot;) e build <code className="text-zinc-300 font-mono">v2.4.0</code> no rodapé.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!credentials.isConfigured) {
                        handleConfigurePasswords('8520', '1234');
                      }
                      setUnlockedVault('DECOY');
                    }}
                    className="mt-3.5 w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5 text-[#FF7425]" />
                    Testar Senha 2 ({credentials.decoyPassword}=)
                  </button>
                </div>
              </div>

              {/* Ações de Simulação de Setup Furtivo 0000= e Retorno à Calculadora */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleResetToStealthSetup}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#FF7425]" />
                  Simular Primeiro Uso (Comando 0000=)
                </button>

                {unlockedVault !== null && (
                  <button
                    type="button"
                    onClick={() => setUnlockedVault(null)}
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#FF7425]" />
                    Voltar para a Calculadora Xiaomi
                  </button>
                )}
              </div>
            </div>

            {/* Grade das 4 Melhorias Solicitadas pelo Usuário */}
            <div
              id="arquitetura"
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Shield className="w-4 h-4 text-[#FF7425] shrink-0" />
                  1. Sinal Sutil (Zero Menção a Falso)
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  Nenhuma tela ou foto menciona &quot;Cofre Falso&quot; ou &quot;Isca&quot;. Só você sabe a diferença pelo ponto discreto em{' '}
                  <code className="text-zinc-200 font-mono">Cofre Privado.</code> vs{' '}
                  <code className="text-zinc-200 font-mono">Cofre Privado</code>.
                </p>
              </div>

              <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <History className="w-4 h-4 text-[#FF7425] shrink-0" />
                  2. Histórico de Contas + Limpar
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  O rótulo &quot;Conversor&quot; foi removido. Toque em{' '}
                  <strong className="text-[#FF7425]">Histórico</strong> no topo da calculadora para rever contas feitas, reutilizar resultados ou clicar em <strong className="text-zinc-200">Limpar Histórico</strong>.
                </p>
              </div>

              <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Palette className="w-4 h-4 text-[#FF7425] shrink-0" />
                  3. Aba de Layout, Cores & Botão 0 Largo
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  O botão do canto inferior esquerdo (<code className="text-zinc-200 font-mono">±</code> / <code className="text-zinc-200 font-mono">00</code>) foi removido para dar lugar ao botão <code className="text-zinc-200 font-mono">0</code> largo, e você pode trocar a cor de destaque e o formato das teclas.
                </p>
              </div>

              <div className="bg-[#121215] border border-zinc-800/90 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <SlidersHorizontal className="w-4 h-4 text-[#FF7425] shrink-0" />
                  4. Aba Lateral do Cofre & Troca de Senha
                </div>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                  Dentro do cofre, abra o menu lateral para redefinir a senha daquela sessão via Key Wrapping ou personalizar o tema visual da calculadora.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Seção Inferior: Explorador Completo dos Arquivos Android Studio (Etapas 1 a 5) + Download .ZIP */}
        <section id="codigo-android" className="scroll-mt-20">
          <AndroidCodeExplorer />
        </section>
      </main>

      {/* Rodapé Limpo */}
      <footer className="border-t border-zinc-800/80 py-6 px-4 sm:px-8 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#FF7425]" />
            <span>
              Calculator Vault v2.4 (Edição Xiaomi) · Criptografia Zero-Knowledge AES-256-GCM
            </span>
          </div>
          <span>Pacote Android: com.secure.calcvault</span>
        </div>
      </footer>
    </div>
  );
}
