import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseAndEvaluate,
  formatMathResult,
  appendSmartParenthesis,
  validateAndChangeVaultPassword,
  shouldRecordInHistory,
  VaultCredentials,
} from './calculatorMath';
import { buildZipArchive } from './zipBuilder';
import { ANDROID_PROJECT_FILES } from '../data/androidProjectFiles';

test('evaluates arithmetic expressions with operator precedence, parentheses, and percentage', () => {
  assert.equal(formatMathResult(parseAndEvaluate('25×4+10')), '110');
  assert.equal(formatMathResult(parseAndEvaluate('25×(4+6)')), '250');
  assert.equal(formatMathResult(parseAndEvaluate('0.1+0.2')), '0.3');
  assert.equal(formatMathResult(parseAndEvaluate('200×15%')), '30');
  assert.equal(formatMathResult(parseAndEvaluate('10÷0')), 'Erro');
});

test('appends smart parentheses correctly', () => {
  assert.equal(appendSmartParenthesis(''), '(');
  assert.equal(appendSmartParenthesis('(25+5'), '(25+5)');
  assert.equal(appendSmartParenthesis('10'), '10×(');
});

test('never records vault passwords, 0000 setup trigger, or standalone PIN numbers in calculation history', () => {
  const creds = { realPassword: '8520', decoyPassword: '1234' };
  assert.equal(shouldRecordInHistory('8520', '8520', creds), false);
  assert.equal(shouldRecordInHistory('1234', '1234', creds), false);
  assert.equal(shouldRecordInHistory('0000', '0', creds), false);
  assert.equal(shouldRecordInHistory('9999', '9999', creds), false);
  assert.equal(shouldRecordInHistory('25×4', '100', creds), true);
  assert.equal(shouldRecordInHistory('1250+250', '1500', creds), true);
});

test('validates and updates active vault password with Key Wrapping without conflicting with the other vault', () => {
  const initialCreds: VaultCredentials = {
    isConfigured: true,
    realPassword: '8520',
    decoyPassword: '1234',
    realMasterKeyId: 'MK-REAL-256-9F8A',
    decoyMasterKeyId: 'MK-DECOY-256-3B1C',
    realWrapSaltHex: '11223344556677889900aabbccddeeff',
    decoyWrapSaltHex: 'ffeeddccbbaa00998877665544332211',
    lastKeyWrapTimestamp: 1700000000000,
  };

  const conflictRes = validateAndChangeVaultPassword(initialCreds, 'REAL', '1234');
  assert.equal(conflictRes.result, 'PWD_CHANGE_CONFLICT_OTHER_VAULT');

  const invalidRes = validateAndChangeVaultPassword(initialCreds, 'REAL', '0000');
  assert.equal(invalidRes.result, 'PWD_CHANGE_INVALID_FORMAT');

  const successRes = validateAndChangeVaultPassword(
    initialCreds,
    'REAL',
    '9630',
    'abcdef0123456789abcdef0123456789'
  );
  assert.equal(successRes.result, 'PWD_CHANGE_SUCCESS');
  assert.equal(successRes.updatedCredentials.realPassword, '9630');
  assert.equal(successRes.updatedCredentials.decoyPassword, '1234');
  assert.equal(successRes.updatedCredentials.realMasterKeyId, 'MK-REAL-256-9F8A');
});

test('builds a valid PKZIP archive with PK headers and EOCD signature', () => {
  const zipBytes = buildZipArchive([
    { path: 'CalculatorVault/settings.gradle', content: "rootProject.name = 'CalculatorVault'\n" },
    { path: 'CalculatorVault/app/build.gradle', content: "plugins { id 'com.android.application' }\n" },
  ]);

  assert.equal(zipBytes[0], 0x50);
  assert.equal(zipBytes[1], 0x4b);
  assert.equal(zipBytes[2], 0x03);
  assert.equal(zipBytes[3], 0x04);

  const eocdOffset = zipBytes.length - 22;
  assert.equal(zipBytes[eocdOffset], 0x50);
  assert.equal(zipBytes[eocdOffset + 1], 0x4b);
  assert.equal(zipBytes[eocdOffset + 2], 0x05);
  assert.equal(zipBytes[eocdOffset + 3], 0x06);
});

test('verifies all Android Java R.id, R.layout, and CryptoManager method symbols exist for clean APK compilation', () => {
  const xmlFiles = ANDROID_PROJECT_FILES.filter((f) => f.language === 'xml');
  const javaFiles = ANDROID_PROJECT_FILES.filter((f) => f.language === 'java');

  // 1. Collect all @+id/... definitions from XML files
  const definedXmlIds = new Set<string>();
  for (const xml of xmlFiles) {
    const matches = xml.content.matchAll(/@\+id\/([A-Za-z0-9_]+)/g);
    for (const m of matches) {
      definedXmlIds.add(m[1]);
    }
  }

  // 2. Collect all layout file names
  const definedLayouts = new Set<string>();
  for (const xml of xmlFiles) {
    const match = xml.relativePath.match(/res\/layout\/([A-Za-z0-9_]+)\.xml$/);
    if (match) {
      definedLayouts.add(match[1]);
    }
  }

  // 3. Collect all public static methods and fields on CryptoManager
  const cryptoManagerFile = javaFiles.find((f) => f.relativePath.endsWith('CryptoManager.java'));
  assert.ok(cryptoManagerFile, 'CryptoManager.java must exist');
  const cryptoSymbols = new Set<string>();
  for (const m of cryptoManagerFile.content.matchAll(/public\s+static\s+(?:synchronized\s+)?(?:final\s+)?[A-Za-z0-9_<>\[\]]+\s+([A-Za-z0-9_]+)/g)) {
    cryptoSymbols.add(m[1]);
  }

  // 4. Verify every Java file reference
  for (const jf of javaFiles) {
    for (const idMatch of jf.content.matchAll(/R\.id\.([A-Za-z0-9_]+)/g)) {
      assert.ok(
        definedXmlIds.has(idMatch[1]),
        `Missing XML @+id/${idMatch[1]} referenced in ${jf.relativePath}`
      );
    }

    for (const layoutMatch of jf.content.matchAll(/R\.layout\.([A-Za-z0-9_]+)/g)) {
      assert.ok(
        definedLayouts.has(layoutMatch[1]),
        `Missing XML layout ${layoutMatch[1]}.xml referenced in ${jf.relativePath}`
      );
    }

    for (const cryptoMatch of jf.content.matchAll(/CryptoManager\.([A-Za-z0-9_]+)/g)) {
      assert.ok(
        cryptoSymbols.has(cryptoMatch[1]),
        `Missing CryptoManager.${cryptoMatch[1]} referenced in ${jf.relativePath}`
      );
    }
  }
});

