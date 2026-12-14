import React, { useEffect, useState } from 'react';
import { Delete, History, Palette, Trash2, X, Check } from 'lucide-react';
import {
  CALCULATOR_ACCENTS,
  CalculationHistoryItem,
  CalculatorAccentId,
  CalculatorBottomCornerMode,
  CalculatorButtonShape,
  CalculatorState,
  CalculatorThemeConfig,
  VaultCredentials,
  VaultType,
  appendSmartParenthesis,
  canAppendDot,
  formatForDisplay,
  formatMathResult,
  isDigitsOnly,
  isOperator,
  parseAndEvaluate,
  shouldRecordInHistory,
} from '../utils/calculatorMath';

interface XiaomiCalculatorProps {
  calcState: CalculatorState;
  setCalcState: React.Dispatch<React.SetStateAction<CalculatorState>>;
  credentials: VaultCredentials;
  onConfigurePasswords: (realPwd: string, decoyPwd: string) => void;
  onUnlockVault: (vaultType: VaultType) => void;
  historyItems: CalculationHistoryItem[];
  onAddHistoryItem: (expression: string, result: string) => void;
  onClearHistory: () => void;
  theme: CalculatorThemeConfig;
  onUpdateTheme: (next: CalculatorThemeConfig) => void;
}

export const XiaomiCalculator: React.FC<XiaomiCalculatorProps> = ({
  calcState,
  setCalcState,
  credentials,
  onConfigurePasswords,
  onUnlockVault,
  historyItems,
  onAddHistoryItem,
  onClearHistory,
  theme,
  onUpdateTheme,
}) => {
  const [activeSheet, setActiveSheet] = useState<'NONE' | 'HISTORY' | 'SETTINGS'>('NONE');

  const {
    currentInput,
    displayValue,
    historyValue,
    setupState,
    pendingRealPassword,
    lastActionWasResult,
  } = calcState;

  const shapeClass =
    theme.buttonShape === 'circle'
      ? 'rounded-full'
      : theme.buttonShape === 'squircle'
      ? 'rounded-2xl'
      : 'rounded-xl border border-zinc-800/90';

  const handleDigit = (digit: string) => {
    setCalcState((prev) => {
      const baseInput = prev.lastActionWasResult ? '' : prev.currentInput;
      const nextHistory = prev.lastActionWasResult ? '' : prev.historyValue;

      if (baseInput.length >= 36) return prev;
      const nextInput = baseInput + digit;
      return {
        ...prev,
        currentInput: nextInput,
        displayValue: formatForDisplay(nextInput),
        historyValue: nextHistory,
        lastActionWasResult: false,
      };
    });
  };

  const handleDot = () => {
    if (setupState !== 'NONE') return;
    setCalcState((prev) => {
      const baseInput = prev.lastActionWasResult ? '' : prev.currentInput;
      const nextHistory = prev.lastActionWasResult ? '' : prev.historyValue;
      if (!canAppendDot(baseInput)) return prev;

      const lastChar = baseInput.slice(-1);
      const nextInput =
        baseInput.length === 0 || isOperator(lastChar) || lastChar === '('
          ? `${baseInput}0.`
          : `${baseInput}.`;

      return {
        ...prev,
        currentInput: nextInput,
        displayValue: formatForDisplay(nextInput),
        historyValue: nextHistory,
        lastActionWasResult: false,
      };
    });
  };

  const handleParenthesis = () => {
    if (setupState !== 'NONE') return;
    setCalcState((prev) => {
      const baseInput = prev.lastActionWasResult ? '' : prev.currentInput;
      const nextInput = appendSmartParenthesis(baseInput);
      return {
        ...prev,
        currentInput: nextInput,
        displayValue: formatForDisplay(nextInput),
        lastActionWasResult: false,
      };
    });
  };

  const handleOperator = (op: string) => {
    if (setupState !== 'NONE') return;
    setCalcState((prev) => {
      const base = prev.currentInput;
      if (base.length === 0) {
        if (op === '-') {
          return {
            ...prev,
            currentInput: '-',
            displayValue: '-',
            lastActionWasResult: false,
          };
        }
        return prev;
      }

      const lastChar = base.slice(-1);
      if (lastChar === '.' || lastChar === '(') return prev;

      let nextInput = base;
      if (isOperator(lastChar)) {
        if (lastChar === '%' && op !== '%') {
          nextInput = base + op;
        } else {
          nextInput = base.slice(0, -1) + op;
        }
      } else {
        nextInput = base + op;
      }

      return {
        ...prev,
        currentInput: nextInput,
        displayValue: formatForDisplay(nextInput),
        lastActionWasResult: false,
      };
    });
  };

  const handleClear = () => {
    setCalcState((prev) => {
      if (prev.setupState === 'AWAITING_REAL_PWD') {
        return {
          ...prev,
          currentInput: '',
          displayValue: 'DEFINIR SENHA REAL + =',
          lastActionWasResult: false,
        };
      }
      if (prev.setupState === 'AWAITING_DECOY_PWD') {
        return {
          ...prev,
          currentInput: '',
          displayValue: 'DEFINIR SENHA SECUNDÁRIA + =',
          lastActionWasResult: false,
        };
      }
      return {
        ...prev,
        currentInput: '',
        displayValue: '0',
        historyValue: '',
        lastActionWasResult: false,
      };
    });
  };

  const handleBackspace = () => {
    setCalcState((prev) => {
      if (prev.lastActionWasResult) {
        return {
          ...prev,
          currentInput: '',
          displayValue: '0',
          lastActionWasResult: false,
        };
      }
      if (prev.currentInput.length === 0) return prev;
      const nextInput = prev.currentInput.slice(0, -1);
      if (nextInput.length === 0) {
        const promptDisplay =
          prev.setupState === 'AWAITING_REAL_PWD'
            ? 'DEFINIR SENHA REAL + ='
            : prev.setupState === 'AWAITING_DECOY_PWD'
            ? 'DEFINIR SENHA SECUNDÁRIA + ='
            : '0';
        return {
          ...prev,
          currentInput: '',
          displayValue: promptDisplay,
        };
      }
      return {
        ...prev,
        currentInput: nextInput,
        displayValue: formatForDisplay(nextInput),
      };
    });
  };

  const handleEquals = () => {
    const rawInput = currentInput.trim();

    // 1. Etapas de Configuração Furtiva (Stealth Setup 0000=) — Jamais salva no histórico
    if (setupState !== 'NONE') {
      if (setupState === 'AWAITING_REAL_PWD') {
        if (!isDigitsOnly(rawInput) || rawInput.length < 4 || rawInput === '0000') {
          setCalcState((prev) => ({
            ...prev,
            currentInput: '',
            historyValue: 'MÍNIMO 4 DÍGITOS (DIFERENTE DE 0000)',
            displayValue: 'DEFINIR SENHA REAL + =',
          }));
          return;
        }
        setCalcState((prev) => ({
          ...prev,
          currentInput: '',
          setupState: 'AWAITING_DECOY_PWD',
          pendingRealPassword: rawInput,
          historyValue: 'SEGUNDA PARTIÇÃO CRIPTOGRAFADA',
          displayValue: 'DEFINIR SENHA SECUNDÁRIA + =',
        }));
        return;
      }

      if (setupState === 'AWAITING_DECOY_PWD') {
        if (!isDigitsOnly(rawInput) || rawInput.length < 4) {
          setCalcState((prev) => ({
            ...prev,
            currentInput: '',
            historyValue: 'MÍNIMO 4 DÍGITOS NUMÉRICOS',
            displayValue: 'DEFINIR SENHA SECUNDÁRIA + =',
          }));
          return;
        }
        if (rawInput === pendingRealPassword) {
          setCalcState((prev) => ({
            ...prev,
            currentInput: '',
            historyValue: 'DEVE SER DIFERENTE DA PRIMEIRA SENHA',
            displayValue: 'DEFINIR SENHA SECUNDÁRIA + =',
          }));
          return;
        }

        const realPwd = pendingRealPassword || '8520';
        onConfigurePasswords(realPwd, rawInput);
        setCalcState({
          currentInput: '',
          displayValue: 'CONFIGURADO',
          historyValue: '',
          setupState: 'NONE',
          pendingRealPassword: null,
          lastActionWasResult: true,
        });
        return;
      }
    }

    // 2. Comando Furtivo "0000=" — Jamais salva no histórico
    if (!credentials.isConfigured && rawInput === '0000') {
      setCalcState({
        currentInput: '',
        displayValue: 'DEFINIR SENHA REAL + =',
        historyValue: 'MODO DE CONFIGURAÇÃO FURTIVA',
        setupState: 'AWAITING_REAL_PWD',
        pendingRealPassword: null,
        lastActionWasResult: false,
      });
      return;
    }

    // 3. Autenticação Invisível (Senhas Principal e Secundária NUNCA entram no histórico)
    if (credentials.isConfigured && isDigitsOnly(rawInput)) {
      if (rawInput === credentials.realPassword) {
        setCalcState({
          currentInput: '',
          displayValue: '0',
          historyValue: '',
          setupState: 'NONE',
          pendingRealPassword: null,
          lastActionWasResult: false,
        });
        onUnlockVault('REAL');
        return;
      }
      if (rawInput === credentials.decoyPassword) {
        setCalcState({
          currentInput: '',
          displayValue: '0',
          historyValue: '',
          setupState: 'NONE',
          pendingRealPassword: null,
          lastActionWasResult: false,
        });
        onUnlockVault('DECOY');
        return;
      }
    }

    // 4. Avaliação Matemática Normal da Calculadora Xiaomi
    // Nota de Segurança: apenas operações matemáticas reais (com +, -, ×, ÷, %) entram no histórico.
    // Senhas, tentativas de PIN ou números puros sem operador jamais são gravados no histórico.
    if (!rawInput) return;

    let cleaned = rawInput;
    while (cleaned.length > 0) {
      const last = cleaned.slice(-1);
      if ((isOperator(last) && last !== '%') || last === '.' || last === '(') {
        cleaned = cleaned.slice(0, -1);
      } else {
        break;
      }
    }
    if (!cleaned) return;

    try {
      const numericResult = parseAndEvaluate(cleaned);
      const formattedPlain = formatMathResult(numericResult);
      const displayExpr = formatForDisplay(cleaned);
      const displayRes = formatForDisplay(formattedPlain);

      const canRecord = shouldRecordInHistory(cleaned, formattedPlain, credentials);
      if (canRecord) {
        onAddHistoryItem(displayExpr, displayRes);
      }

      setCalcState((prev) => ({
        ...prev,
        historyValue: canRecord ? `${displayExpr} =` : '',
        currentInput: formattedPlain === 'Erro' ? '' : formattedPlain,
        displayValue: displayRes,
        lastActionWasResult: true,
      }));
    } catch {
      setCalcState((prev) => ({
        ...prev,
        historyValue: '',
        currentInput: '',
        displayValue: 'Erro',
        lastActionWasResult: true,
      }));
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === ',' || e.key === '.') {
        e.preventDefault();
        handleDot();
      } else if (e.key === '+' || e.key === '-') {
        e.preventDefault();
        handleOperator(e.key);
      } else if (e.key === '*') {
        e.preventDefault();
        handleOperator('×');
      } else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === '%') {
        e.preventDefault();
        handleOperator('%');
      } else if (e.key === '(' || e.key === ')') {
        e.preventDefault();
        handleParenthesis();
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (activeSheet !== 'NONE') {
          setActiveSheet('NONE');
        } else {
          handleClear();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isLongPrompt = displayValue.length > 11;

  return (
    <div
      className="relative w-full h-full bg-[#000000] text-white flex flex-col justify-between select-none px-5 pt-3.5 pb-6 overflow-hidden"
      data-testid="xiaomi-calculator"
    >
      {/* Topo da Calculadora (Sem "Conversor" — com botões funcionais de Histórico e Configurações de Layout/Cor) */}
      <div className="flex items-center justify-between px-1 pt-0.5 z-40 relative">
        <span
          className="text-sm font-semibold tracking-tight"
          style={{ color: theme.accentHex }}
        >
          Calculadora
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setActiveSheet((prev) => (prev === 'HISTORY' ? 'NONE' : 'HISTORY'))
            }
            aria-label="Histórico de cálculos"
            className={`h-8 px-2.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeSheet === 'HISTORY'
                ? 'bg-zinc-800 text-white'
                : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300'
            }`}
          >
            <History className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
            <span className="tabular-nums">Histórico ({historyItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setActiveSheet((prev) => (prev === 'SETTINGS' ? 'NONE' : 'SETTINGS'))
            }
            aria-label="Configurações da calculadora"
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              activeSheet === 'SETTINGS'
                ? 'bg-zinc-800 text-white'
                : 'bg-zinc-900/90 hover:bg-zinc-800 text-zinc-300'
            }`}
          >
            <Palette className="w-4 h-4" style={{ color: theme.accentHex }} />
          </button>
        </div>
      </div>

      {/* Área do Visor */}
      <div className="flex-1 flex flex-col justify-end items-end px-2 pb-4 min-h-[135px] overflow-hidden">
        <div
          className="text-zinc-500 text-lg font-normal text-right w-full truncate min-h-[28px] tabular-nums"
          data-testid="calculator-history"
        >
          {historyValue}
        </div>
        <div
          className={`w-full text-right font-light tracking-tight transition-all duration-100 tabular-nums break-all ${
            isLongPrompt
              ? 'text-xl sm:text-2xl font-semibold leading-snug mt-1'
              : 'text-5xl sm:text-[54px] text-white leading-none mt-1'
          }`}
          style={isLongPrompt ? { color: theme.accentHex } : undefined}
          data-testid="calculator-display"
          aria-live="polite"
        >
          {displayValue}
        </div>
      </div>

      {/* Linha Divisória Fina Xiaomi */}
      <div className="w-full h-px bg-[#1A1A1A] mb-3.5" />

      {/* Grade 5x4 com Estilo e Cor Personalizáveis */}
      <div className="grid grid-cols-4 gap-3 sm:gap-3.5 w-full max-w-[330px] mx-auto">
        {/* Linha 1: AC, Backspace, %, ÷ */}
        <button
          type="button"
          onClick={handleClear}
          aria-label="Limpar visor AC"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-xl font-semibold cursor-pointer`}
        >
          AC
        </button>
        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Apagar último dígito"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center cursor-pointer`}
        >
          <Delete className="w-6 h-6 stroke-[2.2]" />
        </button>
        <button
          type="button"
          onClick={() => handleOperator('%')}
          aria-label="Porcentagem"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-2xl font-medium cursor-pointer`}
        >
          %
        </button>
        <button
          type="button"
          onClick={() => handleOperator('÷')}
          aria-label="Dividir"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-3xl font-normal cursor-pointer`}
        >
          ÷
        </button>

        {/* Linha 2: 7, 8, 9, × */}
        {['7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            aria-label={`Dígito ${d}`}
            className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-white text-[26px] font-normal tabular-nums cursor-pointer`}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('×')}
          aria-label="Multiplicar"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-3xl font-normal cursor-pointer`}
        >
          ×
        </button>

        {/* Linha 3: 4, 5, 6, - */}
        {['4', '5', '6'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            aria-label={`Dígito ${d}`}
            className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-white text-[26px] font-normal tabular-nums cursor-pointer`}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('-')}
          aria-label="Subtrair"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-3xl font-normal cursor-pointer`}
        >
          -
        </button>

        {/* Linha 4: 1, 2, 3, + */}
        {['1', '2', '3'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => handleDigit(d)}
            aria-label={`Dígito ${d}`}
            className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-white text-[26px] font-normal tabular-nums cursor-pointer`}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          onClick={() => handleOperator('+')}
          aria-label="Somar"
          style={{ color: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-3xl font-normal cursor-pointer`}
        >
          +
        </button>

        {/* Linha 5: Sem o botão '00' ou '±' no canto!
            Modo Padrão ('wide-zero'): Botão 0 Largo (2 colunas) + ',' + '='
            Modo Alternativo ('parens'): Botão '( )' + '0' + ',' + '=' */}
        {theme.bottomCornerMode === 'wide-zero' ? (
          <button
            type="button"
            onClick={() => handleDigit('0')}
            aria-label="Dígito 0"
            className={`col-span-2 w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-[0.98] transition-all flex items-center justify-center text-white text-[26px] font-normal tabular-nums cursor-pointer`}
          >
            0
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handleParenthesis}
              aria-label="Parênteses"
              style={{ color: theme.accentHex }}
              className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-xl font-semibold cursor-pointer`}
            >
              ( )
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              aria-label="Dígito 0"
              className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-white text-[26px] font-normal tabular-nums cursor-pointer`}
            >
              0
            </button>
          </>
        )}

        <button
          type="button"
          onClick={handleDot}
          aria-label="Vírgula decimal"
          className={`aspect-square w-full ${shapeClass} bg-[#1F1F1F] hover:bg-[#2A2A2A] active:scale-95 transition-all flex items-center justify-center text-white text-[26px] font-bold cursor-pointer`}
        >
          ,
        </button>
        <button
          type="button"
          onClick={handleEquals}
          aria-label="Igual"
          style={{ backgroundColor: theme.accentHex }}
          className={`aspect-square w-full ${shapeClass} hover:brightness-110 active:scale-95 transition-all flex items-center justify-center text-white text-3xl font-semibold shadow-md cursor-pointer`}
        >
          =
        </button>
      </div>

      {/* =====================================================================
          PAINEL DE HISTÓRICO DE CONTAS FEITAS (Com botão Limpar Histórico)
         ===================================================================== */}
      {activeSheet === 'HISTORY' && (
        <div
          className="absolute top-13 bottom-0 left-0 right-0 z-30 bg-black/95 backdrop-blur-xs flex flex-col justify-between p-4 border-t border-zinc-800/80"
          data-testid="calculator-history-panel"
        >
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4" style={{ color: theme.accentHex }} />
              <h3 className="text-sm font-bold text-white">
                Histórico de Contas ({historyItems.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet('NONE')}
              aria-label="Fechar histórico"
              className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {historyItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <p className="text-sm font-medium text-zinc-400">
                  Nenhuma conta registrada no histórico
                </p>
                <p className="text-xs text-zinc-600 mt-1">
                  As contas matemáticas que você fizer aparecerão aqui para consulta rápida.
                </p>
              </div>
            ) : (
              historyItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const plainVal = item.result.replace(/,/g, '.');
                    setCalcState((prev) => ({
                      ...prev,
                      currentInput: plainVal,
                      displayValue: item.result,
                      historyValue: `${item.expression} =`,
                      lastActionWasResult: true,
                    }));
                    setActiveSheet('NONE');
                  }}
                  className="w-full text-right p-3 rounded-xl bg-zinc-900/90 hover:bg-zinc-800/90 border border-zinc-800/80 transition-colors cursor-pointer block"
                >
                  <div className="text-xs text-zinc-400 font-mono tabular-nums">
                    {item.expression} =
                  </div>
                  <div
                    className="text-xl font-semibold font-mono tabular-nums mt-0.5"
                    style={{ color: theme.accentHex }}
                  >
                    {item.result}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center gap-2">
            <button
              type="button"
              onClick={onClearHistory}
              disabled={historyItems.length === 0}
              aria-label="Limpar histórico de cálculos"
              className="flex-1 py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-red-950/60 disabled:opacity-40 disabled:pointer-events-none text-zinc-200 hover:text-red-200 border border-zinc-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
              Limpar Histórico
            </button>
            <button
              type="button"
              onClick={() => setActiveSheet('NONE')}
              style={{ backgroundColor: theme.accentHex }}
              className="py-2.5 px-4 rounded-xl text-white text-xs font-semibold cursor-pointer"
            >
              Voltar
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          ABA DE CONFIGURAÇÕES DA CALCULADORA (Cores e Estilo do Layout)
         ===================================================================== */}
      {activeSheet === 'SETTINGS' && (
        <div
          className="absolute top-13 bottom-0 left-0 right-0 z-30 bg-black/95 backdrop-blur-xs flex flex-col justify-between p-4 border-t border-zinc-800/80"
          data-testid="calculator-settings-panel"
        >
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: theme.accentHex }} />
              <h3 className="text-sm font-bold text-white">
                Layout e Cores da Calculadora
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveSheet('NONE')}
              aria-label="Fechar configurações da calculadora"
              className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-5">
            {/* 1. Escolha da Cor de Destaque */}
            <div>
              <div className="text-xs font-semibold text-zinc-200 mb-2">
                Cor de Destaque dos Operadores
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {(Object.keys(CALCULATOR_ACCENTS) as CalculatorAccentId[]).map(
                  (id) => {
                    const item = CALCULATOR_ACCENTS[id];
                    const isSelected = theme.accentId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          onUpdateTheme({
                            ...theme,
                            accentId: id,
                            accentHex: item.hex,
                          })
                        }
                        className={`w-full px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 border-zinc-600 text-white'
                            : 'bg-zinc-950 border-zinc-800/80 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-full shrink-0"
                            style={{ backgroundColor: item.hex }}
                          />
                          <span>{item.label}</span>
                        </div>
                        {isSelected && (
                          <Check
                            className="w-4 h-4"
                            style={{ color: item.hex }}
                          />
                        )}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* 2. Formato Geométrico dos Botões */}
            <div>
              <div className="text-xs font-semibold text-zinc-200 mb-2">
                Formato dos Botões (Layout)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'circle', label: 'Circular 1:1' },
                    { id: 'squircle', label: 'Squircle' },
                    { id: 'minimal', label: 'Minimalista' },
                  ] as { id: CalculatorButtonShape; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateTheme({ ...theme, buttonShape: opt.id })
                    }
                    style={
                      theme.buttonShape === opt.id
                        ? { borderColor: theme.accentHex, color: '#FFFFFF' }
                        : undefined
                    }
                    className={`py-2 px-2 rounded-xl border text-[11px] font-semibold text-center transition-colors cursor-pointer ${
                      theme.buttonShape === opt.id
                        ? 'bg-zinc-900'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Estilo da Linha Inferior (Sem botão extra no canto vs Parênteses) */}
            <div>
              <div className="text-xs font-semibold text-zinc-200 mb-2">
                Linha Inferior do Teclado
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'wide-zero', label: 'Botão 0 Largo (Clean)' },
                    { id: 'parens', label: 'Com Parênteses ( )' },
                  ] as { id: CalculatorBottomCornerMode; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateTheme({ ...theme, bottomCornerMode: opt.id })
                    }
                    style={
                      theme.bottomCornerMode === opt.id
                        ? { borderColor: theme.accentHex, color: '#FFFFFF' }
                        : undefined
                    }
                    className={`py-2 px-2.5 rounded-xl border text-[11px] font-semibold text-center transition-colors cursor-pointer ${
                      theme.bottomCornerMode === opt.id
                        ? 'bg-zinc-900'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveSheet('NONE')}
            style={{ backgroundColor: theme.accentHex }}
            className="w-full py-2.5 rounded-xl text-white text-xs font-semibold cursor-pointer"
          >
            Aplicar e Voltar para Calculadora
          </button>
        </div>
      )}
    </div>
  );
};
