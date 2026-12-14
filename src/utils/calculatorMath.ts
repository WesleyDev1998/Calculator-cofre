export type SetupState = 'NONE' | 'AWAITING_REAL_PWD' | 'AWAITING_DECOY_PWD';

export type VaultType = 'REAL' | 'DECOY';

export interface CalculationHistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
}

export type CalculatorAccentId = 'orange' | 'blue' | 'emerald' | 'violet' | 'rose';
export type CalculatorButtonShape = 'circle' | 'squircle' | 'minimal';
export type CalculatorBottomCornerMode = 'wide-zero' | 'parens';

export interface CalculatorThemeConfig {
  accentId: CalculatorAccentId;
  accentHex: string;
  buttonShape: CalculatorButtonShape;
  bottomCornerMode: CalculatorBottomCornerMode;
}

export const CALCULATOR_ACCENTS: Record<
  CalculatorAccentId,
  { label: string; hex: string }
> = {
  orange: { label: 'Laranja Xiaomi', hex: '#FF7425' },
  blue: { label: 'Azul HyperOS', hex: '#3B82F6' },
  emerald: { label: 'Verde Esmeralda', hex: '#10B981' },
  violet: { label: 'Roxo Ametista', hex: '#8B5CF6' },
  rose: { label: 'Rosa Rubi', hex: '#F43F5E' },
};

export const DEFAULT_CALCULATOR_THEME: CalculatorThemeConfig = {
  accentId: 'orange',
  accentHex: '#FF7425',
  buttonShape: 'circle',
  bottomCornerMode: 'wide-zero',
};

export interface VaultCredentials {
  isConfigured: boolean;
  realPassword: string;
  decoyPassword: string;
  realMasterKeyId: string;
  decoyMasterKeyId: string;
  realWrapSaltHex: string;
  decoyWrapSaltHex: string;
  lastKeyWrapTimestamp: number;
}

export type PasswordChangeResult =
  | 'PWD_CHANGE_SUCCESS'
  | 'PWD_CHANGE_CONFLICT_OTHER_VAULT'
  | 'PWD_CHANGE_INVALID_FORMAT'
  | 'PWD_CHANGE_ERROR';

export interface CalculatorState {
  currentInput: string;
  displayValue: string;
  historyValue: string;
  setupState: SetupState;
  pendingRealPassword: string | null;
  lastActionWasResult: boolean;
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  currentInput: '',
  displayValue: '0',
  historyValue: '',
  setupState: 'NONE',
  pendingRealPassword: null,
  lastActionWasResult: false,
};

export function isOperator(ch: string): boolean {
  return ch === '+' || ch === '-' || ch === '×' || ch === '÷' || ch === '%';
}

export function isDigitsOnly(str: string): boolean {
  if (!str || str.length === 0) return false;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 48 || c > 57) return false;
  }
  return true;
}

/**
 * Verifica se a expressão contém ao menos uma operação matemática real (+, -, ×, ÷, %).
 * Sequências puramente numéricas (senhas, tentativas de PIN ou código 0000) retornam false.
 */
export function containsMathOperator(expr: string): boolean {
  if (!expr) return false;
  const trimmed = expr.trim();
  if (isDigitsOnly(trimmed)) return false;
  for (let i = 0; i < trimmed.length; i++) {
    if (isOperator(trimmed[i])) {
      // Se for apenas um sinal negativo inicial seguido apenas de dígitos, não é conta entre termos
      if (i === 0 && trimmed[i] === '-' && isDigitsOnly(trimmed.slice(1))) {
        return false;
      }
      return true;
    }
  }
  return false;
}

/**
 * Garante que senhas (principal ou secundária), código furtivo (0000) ou números isolados
 * digitados seguidos de '=' jamais sejam adicionados ao histórico da calculadora.
 */
export function shouldRecordInHistory(
  cleanedExpression: string,
  formattedResult: string,
  credentials?: Pick<VaultCredentials, 'realPassword' | 'decoyPassword'>
): boolean {
  const trimmed = cleanedExpression.trim();
  if (!trimmed || formattedResult === 'Erro') return false;
  if (trimmed === '0000') return false;
  if (credentials) {
    if (trimmed === credentials.realPassword || trimmed === credentials.decoyPassword) {
      return false;
    }
    if (
      formattedResult === credentials.realPassword ||
      formattedResult === credentials.decoyPassword
    ) {
      if (isDigitsOnly(trimmed)) return false;
    }
  }
  if (isDigitsOnly(trimmed)) return false;
  return containsMathOperator(trimmed);
}

export function formatForDisplay(raw: string): string {
  if (!raw || raw.length === 0) return '0';
  return raw.replace(/\./g, ',');
}

export function canAppendDot(expr: string): boolean {
  for (let i = expr.length - 1; i >= 0; i--) {
    const c = expr[i];
    if (c === '.') return false;
    if (isOperator(c) || c === '(' || c === ')') return true;
  }
  return true;
}

/**
 * Insere parêntese de abertura '(' ou fechamento ')' de forma inteligente na expressão.
 */
export function appendSmartParenthesis(expr: string): string {
  let openCount = 0;
  let closeCount = 0;
  for (const ch of expr) {
    if (ch === '(') openCount++;
    if (ch === ')') closeCount++;
  }

  const lastChar = expr.slice(-1);
  const canClose =
    openCount > closeCount &&
    lastChar !== '' &&
    lastChar !== '(' &&
    !isOperator(lastChar);

  if (canClose) {
    return expr + ')';
  }

  if (
    lastChar !== '' &&
    ((lastChar >= '0' && lastChar <= '9') || lastChar === ')' || lastChar === '%')
  ) {
    return expr + '×(';
  }

  return expr + '(';
}

/**
 * Inverte o sinal (±) do último número na expressão.
 */
export function toggleSignInExpression(expr: string): string {
  if (!expr || expr === '0') {
    return '-';
  }
  if (expr === '-') {
    return '';
  }

  let numStart = expr.length;
  while (numStart > 0) {
    const c = expr[numStart - 1];
    if ((c >= '0' && c <= '9') || c === '.') {
      numStart--;
    } else {
      break;
    }
  }

  if (numStart === expr.length) {
    return expr;
  }

  if (numStart === 0) {
    return '-' + expr;
  }

  const signChar = expr[numStart - 1];
  if (signChar === '-') {
    if (numStart - 1 === 0 || isOperator(expr[numStart - 2])) {
      return expr.slice(0, numStart - 1) + expr.slice(numStart);
    }
    return expr.slice(0, numStart - 1) + '+' + expr.slice(numStart);
  } else if (signChar === '+') {
    return expr.slice(0, numStart - 1) + '-' + expr.slice(numStart);
  } else {
    return expr.slice(0, numStart) + '-' + expr.slice(numStart);
  }
}

/**
 * Recursive Descent Parser nativo idêntico ao de CalculatorActivity.java
 * Suporta +, -, ×, ÷, %, parênteses ( ) e decimais com arredondamento de 8 casas.
 */
export function parseAndEvaluate(expression: string): number {
  // Fecha automaticamente parênteses abertos ao final da expressão
  let openParens = 0;
  for (const ch of expression) {
    if (ch === '(') openParens++;
    else if (ch === ')' && openParens > 0) openParens--;
  }
  const str = expression.trim() + ')'.repeat(openParens);

  let pos = -1;
  let ch = -1;

  function nextChar() {
    pos++;
    ch = pos < str.length ? str.charCodeAt(pos) : -1;
  }

  function eat(charToEat: string): boolean {
    while (ch === 32) {
      nextChar();
    }
    if (ch === charToEat.charCodeAt(0)) {
      nextChar();
      return true;
    }
    return false;
  }

  function parseExpression(): number {
    let x = parseTerm();
    for (;;) {
      if (eat('+')) {
        x += parseTerm();
      } else if (eat('-')) {
        x -= parseTerm();
      } else {
        return x;
      }
    }
  }

  function parseTerm(): number {
    let x = parseFactor();
    for (;;) {
      if (eat('×')) {
        x *= parseFactor();
      } else if (eat('÷')) {
        const divisor = parseFactor();
        if (divisor === 0) return Number.NaN;
        x /= divisor;
      } else {
        return x;
      }
    }
  }

  function parseFactor(): number {
    if (eat('+')) return parseFactor();
    if (eat('-')) return -parseFactor();

    let x: number;
    const startPos = pos;
    if (eat('(')) {
      x = parseExpression();
      eat(')');
    } else if ((ch >= 48 && ch <= 57) || ch === 46) {
      while ((ch >= 48 && ch <= 57) || ch === 46) {
        nextChar();
      }
      x = Number.parseFloat(str.slice(startPos, pos));
      if (Number.isNaN(x)) {
        throw new Error('Número inválido');
      }
    } else {
      throw new Error('Número esperado');
    }

    while (eat('%')) {
      x = x / 100.0;
    }

    return x;
  }

  nextChar();
  const result = parseExpression();
  if (pos < str.length) {
    throw new Error('Caractere inesperado');
  }
  return result;
}

export function formatMathResult(value: number): string {
  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return 'Erro';
  }
  const rounded = Math.round((value + Number.EPSILON) * 1e8) / 1e8;
  if (Object.is(rounded, -0) || rounded === 0) {
    return '0';
  }
  return String(rounded);
}

/**
 * Valida e redefine a senha do cofre ativo via Key Wrapping,
 * mantendo a mesma Chave Mestra e gerando novo salt de envelopamento.
 */
export function validateAndChangeVaultPassword(
  credentials: VaultCredentials,
  activeVault: VaultType,
  newPassword: string,
  newSaltHex = 'a94f2c81e30b7d1492bc5a19f08e3d62'
): { result: PasswordChangeResult; updatedCredentials: VaultCredentials } {
  if (!credentials.isConfigured) {
    return { result: 'PWD_CHANGE_ERROR', updatedCredentials: credentials };
  }

  const trimmed = newPassword.trim();
  if (trimmed.length < 4 || trimmed === '0000' || !isDigitsOnly(trimmed)) {
    return { result: 'PWD_CHANGE_INVALID_FORMAT', updatedCredentials: credentials };
  }

  const otherVaultPassword =
    activeVault === 'REAL' ? credentials.decoyPassword : credentials.realPassword;

  if (trimmed === otherVaultPassword) {
    return {
      result: 'PWD_CHANGE_CONFLICT_OTHER_VAULT',
      updatedCredentials: credentials,
    };
  }

  const updated: VaultCredentials = {
    ...credentials,
    realPassword: activeVault === 'REAL' ? trimmed : credentials.realPassword,
    decoyPassword: activeVault === 'DECOY' ? trimmed : credentials.decoyPassword,
    realWrapSaltHex: activeVault === 'REAL' ? newSaltHex : credentials.realWrapSaltHex,
    decoyWrapSaltHex: activeVault === 'DECOY' ? newSaltHex : credentials.decoyWrapSaltHex,
    lastKeyWrapTimestamp: Date.now(),
  };

  return { result: 'PWD_CHANGE_SUCCESS', updatedCredentials: updated };
}
