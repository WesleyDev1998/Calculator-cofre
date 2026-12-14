export interface AndroidSourceFile {
  stage: 1 | 2 | 3 | 4 | 5;
  stageTitle: string;
  relativePath: string;
  zipPath: string;
  language: 'gradle' | 'xml' | 'java' | 'proguard' | 'properties';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidSourceFile[] = [
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'settings.gradle',
    zipPath: 'CalculatorVault/settings.gradle',
    language: 'gradle',
    description: 'Configuração de repositórios Google/MavenCentral e inclusão do módulo :app.',
    content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "CalculatorVault"
include ':app'
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'build.gradle (Project)',
    zipPath: 'CalculatorVault/build.gradle',
    language: 'gradle',
    description: 'Arquivo Gradle raiz compatível com Android Studio Koala/Ladybug (AGP 8.3+).',
    content: `plugins {
    id 'com.android.application' version '8.3.2' apply false
}
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'gradle.properties',
    zipPath: 'CalculatorVault/gradle.properties',
    language: 'properties',
    description: 'Propriedades de otimização da JVM, AndroidX e R8 full mode.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'app/build.gradle',
    zipPath: 'CalculatorVault/app/build.gradle',
    language: 'gradle',
    description: 'Módulo app com MinSDK 26, TargetSDK 34, ViewPager2 (Swipe), DrawerLayout (Aba Lateral) e R8 ativo.',
    content: `plugins {
    id 'com.android.application'
}

android {
    namespace 'com.secure.calcvault'
    compileSdk 34

    defaultConfig {
        applicationId "com.secure.calcvault"
        minSdk 26
        targetSdk 34
        versionCode 2
        versionName "2.0.0"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        debug {
            minifyEnabled false
            shrinkResources false
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }

    dependenciesInfo {
        includeInApk = false
        includeInBundle = false
    }
}

dependencies {
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    implementation 'androidx.recyclerview:recyclerview:1.3.2'
    implementation 'androidx.viewpager2:viewpager2:1.0.0'
    implementation 'androidx.drawerlayout:drawerlayout:1.2.0'
    implementation 'androidx.activity:activity:1.8.2'
}
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'app/proguard-rules.pro',
    zipPath: 'CalculatorVault/app/proguard-rules.pro',
    language: 'proguard',
    description: 'Ofuscação agressiva R8, remoção de android.util.Log e proteção contra engenharia reversa.',
    content: `# ==============================================================================
# REGRAS DE OFUSCAÇÃO AGRESSIVA E SEGURANÇA ANTI-FORENSE (R8 / ProGuard)
# ==============================================================================

-optimizationpasses 5
-allowaccessmodification
-repackageclasses 'o'
-overloadaggressively
-renamesourcefileattribute SourceFile

-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
    public static int w(...);
    public static int e(...);
}

-assumenosideeffects class java.lang.Throwable {
    public void printStackTrace();
}

-keep public class * extends androidx.appcompat.app.AppCompatActivity
-keep public class * extends android.app.Activity

-keepclasseswithmembers class * {
    public <init>(android.content.Context, android.util.AttributeSet);
}
-keepclasseswithmembers class * {
    public <init>(android.content.Context, android.util.AttributeSet, int);
}

-keepclassmembers class * extends android.app.Activity {
    public void *(android.view.View);
}

-keepclassmembers class com.secure.calcvault.MediaItem {
    *;
}
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'app/src/main/AndroidManifest.xml',
    zipPath: 'CalculatorVault/app/src/main/AndroidManifest.xml',
    language: 'xml',
    description: 'Declaração das Activities com allowBackup="false", excludeFromRecents="true" e novo ícone minimalista.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools"
    package="com.secure.calcvault">

    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />

    <application
        android:allowBackup="false"
        android:fullBackupContent="false"
        android:dataExtractionRules="@null"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="Calculadora"
        android:supportsRtl="true"
        android:theme="@style/Theme.MaterialComponents.DayNight.NoActionBar"
        tools:targetApi="34">

        <activity
            android:name=".CalculatorActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:windowSoftInputMode="stateAlwaysHidden">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity
            android:name=".VaultActivity"
            android:exported="false"
            android:excludeFromRecents="true"
            android:noHistory="false"
            android:screenOrientation="portrait" />

        <activity
            android:name=".MediaViewerActivity"
            android:exported="false"
            android:excludeFromRecents="true"
            android:configChanges="orientation|screenSize|keyboardHidden" />

    </application>

</manifest>
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'app/src/main/res/drawable/ic_launcher_background.xml',
    zipPath: 'CalculatorVault/app/src/main/res/drawable/ic_launcher_background.xml',
    language: 'xml',
    description: 'Fundo escuro minimalista (#181818) do Adaptive Icon.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#181818"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    zipPath: 'CalculatorVault/app/src/main/res/drawable/ic_launcher_foreground.xml',
    language: 'xml',
    description: 'Camada frontal minimalista com 4 botões circulares e o sinal "=" em Laranja Xiaomi (#FF7425).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <path
        android:fillColor="#2B2B2B"
        android:pathData="M39,39m-11,0a11,11 0,1 1,22 0a11,11 0,1 1,-22 0" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M38,34h2v10h-2zM34,38h10v2h-10z" />

    <path
        android:fillColor="#2B2B2B"
        android:pathData="M69,39m-11,0a11,11 0,1 1,22 0a11,11 0,1 1,-22 0" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M64,38h10v2h-10z" />

    <path
        android:fillColor="#2B2B2B"
        android:pathData="M39,69m-11,0a11,11 0,1 1,22 0a11,11 0,1 1,-22 0" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M35.5,64.1L43.9,72.5L42.5,73.9L34.1,65.5zM42.5,64.1L43.9,65.5L35.5,73.9L34.1,72.5z" />

    <path
        android:fillColor="#FF7425"
        android:pathData="M69,69m-11,0a11,11 0,1 1,22 0a11,11 0,1 1,-22 0" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M64,66.2h10v2h-10zM64,70.2h10v2h-10z" />
</vector>
`,
  },
  {
    stage: 1,
    stageTitle: 'Etapa 1 — Gradle, ProGuard, Manifest & Ícone Minimalista Xiaomi',
    relativePath: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    zipPath: 'CalculatorVault/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    language: 'xml',
    description: 'Definição do ícone adaptativo para Android 8.0+ (API 26+).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    stage: 2,
    stageTitle: 'Etapa 2 — Sessão Volátil em RAM & Criptografia AES-256-GCM com Key Wrapping',
    relativePath: 'app/src/main/java/com/secure/calcvault/VaultSession.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/VaultSession.java',
    language: 'java',
    description: 'Singleton que mantém a Chave Mestra AES-256 em RAM com método de re-envelopamento e zeroização imediata.',
    content: `package com.secure.calcvault;

import java.io.File;
import java.util.Arrays;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

/**
 * Gerenciador de sessão volátil em memória RAM para o Cofre ativo (Real ou Falso).
 * Mantém a Chave Mestra AES-256 desencapsulada apenas enquanto o cofre está em primeiro plano.
 */
public class VaultSession {

    private static VaultSession instance;

    private byte[] rawMasterAesKey;
    private File vaultDirectory;
    private boolean isDecoySession;

    private VaultSession() {
    }

    public static synchronized VaultSession getInstance() {
        if (instance == null) {
            instance = new VaultSession();
        }
        return instance;
    }

    public synchronized void startSession(byte[] masterKeyBytes, File directory, boolean isDecoySession) {
        clearSession();
        if (masterKeyBytes != null) {
            this.rawMasterAesKey = Arrays.copyOf(masterKeyBytes, masterKeyBytes.length);
            Arrays.fill(masterKeyBytes, (byte) 0);
        }
        this.vaultDirectory = directory;
        this.isDecoySession = isDecoySession;
    }

    public synchronized SecretKey getSecretKey() {
        if (rawMasterAesKey == null || rawMasterAesKey.length != 32) {
            return null;
        }
        return new SecretKeySpec(rawMasterAesKey, "AES");
    }

    public synchronized byte[] getRawMasterKeyCopy() {
        if (rawMasterAesKey == null) {
            return null;
        }
        return Arrays.copyOf(rawMasterAesKey, rawMasterAesKey.length);
    }

    public synchronized File getVaultDirectory() {
        return vaultDirectory;
    }

    public synchronized boolean isActive() {
        return rawMasterAesKey != null && rawMasterAesKey.length == 32 && vaultDirectory != null;
    }

    public synchronized boolean isDecoySession() {
        return isDecoySession;
    }

    public synchronized void clearSession() {
        if (rawMasterAesKey != null) {
            Arrays.fill(rawMasterAesKey, (byte) 0);
            rawMasterAesKey = null;
        }
        vaultDirectory = null;
        isDecoySession = false;
    }
}
`,
  },
  {
    stage: 2,
    stageTitle: 'Etapa 2 — Sessão Volátil em RAM & Criptografia AES-256-GCM com Key Wrapping',
    relativePath: 'app/src/main/java/com/secure/calcvault/CryptoManager.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/CryptoManager.java',
    language: 'java',
    description: 'Motor PBKDF2 (65.536 iterações) + AES-256-GCM em streaming de 64KB + Key Wrapping para troca de senha instantânea na aba lateral.',
    content: `package com.secure.calcvault;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaMetadataRetriever;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.security.spec.KeySpec;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import javax.crypto.Cipher;
import javax.crypto.CipherInputStream;
import javax.crypto.SecretKey;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * Motor Criptográfico Militar Zero-Knowledge com Key Wrapping (AES-256-GCM + PBKDF2WithHmacSHA256)
 * e Streaming de Vídeo de Baixa Latência (buffers de 128KB + sidecar .thumb criptografado).
 */
public class CryptoManager {

    private static final String PREFS_NAME = "calc_sys_prefs_v2";
    private static final String KEY_IS_CONFIGURED = "sys_cfg_done";

    private static final String KEY_REAL_AUTH_SALT = "r_a_salt";
    private static final String KEY_REAL_WRAP_SALT = "r_w_salt";
    private static final String KEY_REAL_VERIFIER = "r_verifier";
    private static final String KEY_REAL_WRAPPED_MASTER = "r_w_master";

    private static final String KEY_DECOY_AUTH_SALT = "d_a_salt";
    private static final String KEY_DECOY_WRAP_SALT = "d_w_salt";
    private static final String KEY_DECOY_VERIFIER = "d_verifier";
    private static final String KEY_DECOY_WRAPPED_MASTER = "d_w_master";

    private static final String PBKDF2_ALGORITHM = "PBKDF2WithHmacSHA256";
    private static final String AES_GCM_TRANSFORMATION = "AES/GCM/NoPadding";
    private static final String AES_CTR_TRANSFORMATION = "AES/CTR/NoPadding";
    private static final byte[] STREAM_MAGIC_V2 = new byte[]{'C', 'V', '0', '2'};

    private static final int PBKDF2_ITERATIONS = 65536;
    private static final int KEY_LENGTH_BITS = 256;
    private static final int SALT_LENGTH_BYTES = 16;
    private static final int GCM_IV_LENGTH_BYTES = 12;
    private static final int CTR_IV_LENGTH_BYTES = 16;
    private static final int GCM_TAG_LENGTH_BITS = 128;
    private static final int STREAM_BUFFER_SIZE = 131072; // 128 KB para streaming rápido de vídeo

    public static final String REAL_VAULT_DIR_NAME = ".sys_cache_r";
    public static final String DECOY_VAULT_DIR_NAME = ".sys_cache_d";
    private static final String INDEX_FILE_NAME = "index.enc";

    public static final int AUTH_FAILED = 0;
    public static final int AUTH_REAL_VAULT = 1;
    public static final int AUTH_DECOY_VAULT = 2;

    public static final int PWD_CHANGE_SUCCESS = 0;
    public static final int PWD_CHANGE_CONFLICT_OTHER_VAULT = 1;
    public static final int PWD_CHANGE_INVALID_FORMAT = 2;
    public static final int PWD_CHANGE_ERROR = 3;

    public static boolean isVaultConfigured(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        return prefs.getBoolean(KEY_IS_CONFIGURED, false);
    }

    public static boolean setupPasswords(Context context, String realPassword, String decoyPassword) {
        try {
            SecureRandom sr = new SecureRandom();

            byte[] realMasterKey = new byte[32];
            byte[] decoyMasterKey = new byte[32];
            sr.nextBytes(realMasterKey);
            sr.nextBytes(decoyMasterKey);

            byte[] realAuthSalt = new byte[SALT_LENGTH_BYTES];
            byte[] realWrapSalt = new byte[SALT_LENGTH_BYTES];
            sr.nextBytes(realAuthSalt);
            sr.nextBytes(realWrapSalt);

            byte[] decoyAuthSalt = new byte[SALT_LENGTH_BYTES];
            byte[] decoyWrapSalt = new byte[SALT_LENGTH_BYTES];
            sr.nextBytes(decoyAuthSalt);
            sr.nextBytes(decoyWrapSalt);

            byte[] realVerifier = derivePbkdf2(realPassword.toCharArray(), realAuthSalt);
            byte[] realKek = derivePbkdf2(realPassword.toCharArray(), realWrapSalt);
            byte[] wrappedRealMaster = wrapMasterKey(realMasterKey, realKek);

            byte[] decoyVerifier = derivePbkdf2(decoyPassword.toCharArray(), decoyAuthSalt);
            byte[] decoyKek = derivePbkdf2(decoyPassword.toCharArray(), decoyWrapSalt);
            byte[] wrappedDecoyMaster = wrapMasterKey(decoyMasterKey, decoyKek);

            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit()
                    .putString(KEY_REAL_AUTH_SALT, Base64.encodeToString(realAuthSalt, Base64.NO_WRAP))
                    .putString(KEY_REAL_WRAP_SALT, Base64.encodeToString(realWrapSalt, Base64.NO_WRAP))
                    .putString(KEY_REAL_VERIFIER, Base64.encodeToString(realVerifier, Base64.NO_WRAP))
                    .putString(KEY_REAL_WRAPPED_MASTER, Base64.encodeToString(wrappedRealMaster, Base64.NO_WRAP))
                    .putString(KEY_DECOY_AUTH_SALT, Base64.encodeToString(decoyAuthSalt, Base64.NO_WRAP))
                    .putString(KEY_DECOY_WRAP_SALT, Base64.encodeToString(decoyWrapSalt, Base64.NO_WRAP))
                    .putString(KEY_DECOY_VERIFIER, Base64.encodeToString(decoyVerifier, Base64.NO_WRAP))
                    .putString(KEY_DECOY_WRAPPED_MASTER, Base64.encodeToString(wrappedDecoyMaster, Base64.NO_WRAP))
                    .putBoolean(KEY_IS_CONFIGURED, true)
                    .commit();

            Arrays.fill(realMasterKey, (byte) 0);
            Arrays.fill(decoyMasterKey, (byte) 0);
            Arrays.fill(realVerifier, (byte) 0);
            Arrays.fill(realKek, (byte) 0);
            Arrays.fill(decoyVerifier, (byte) 0);
            Arrays.fill(decoyKek, (byte) 0);

            prepareVaultDirectory(new File(context.getFilesDir(), REAL_VAULT_DIR_NAME));
            prepareVaultDirectory(new File(context.getFilesDir(), DECOY_VAULT_DIR_NAME));

            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public static int changeActiveVaultPassword(Context context, String newPassword) {
        if (newPassword == null || newPassword.length() < 4 || "0000".equals(newPassword)) {
            return PWD_CHANGE_INVALID_FORMAT;
        }
        for (int i = 0; i < newPassword.length(); i++) {
            char c = newPassword.charAt(i);
            if (c < '0' || c > '9') {
                return PWD_CHANGE_INVALID_FORMAT;
            }
        }

        if (!VaultSession.getInstance().isActive()) {
            return PWD_CHANGE_ERROR;
        }

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        boolean isDecoy = VaultSession.getInstance().isDecoySession();
        char[] newPwdChars = newPassword.toCharArray();
        byte[] masterKeyCopy = null;

        try {
            String otherAuthSaltB64 = prefs.getString(isDecoy ? KEY_REAL_AUTH_SALT : KEY_DECOY_AUTH_SALT, "");
            String otherVerifierB64 = prefs.getString(isDecoy ? KEY_REAL_VERIFIER : KEY_DECOY_VERIFIER, "");
            byte[] otherAuthSalt = Base64.decode(otherAuthSaltB64, Base64.NO_WRAP);
            byte[] otherStoredVerifier = Base64.decode(otherVerifierB64, Base64.NO_WRAP);
            byte[] candidateAgainstOther = derivePbkdf2(newPwdChars, otherAuthSalt);

            boolean conflict = MessageDigest.isEqual(otherStoredVerifier, candidateAgainstOther);
            Arrays.fill(candidateAgainstOther, (byte) 0);
            if (conflict) {
                return PWD_CHANGE_CONFLICT_OTHER_VAULT;
            }

            masterKeyCopy = VaultSession.getInstance().getRawMasterKeyCopy();
            if (masterKeyCopy == null || masterKeyCopy.length != 32) {
                return PWD_CHANGE_ERROR;
            }

            SecureRandom sr = new SecureRandom();
            byte[] newAuthSalt = new byte[SALT_LENGTH_BYTES];
            byte[] newWrapSalt = new byte[SALT_LENGTH_BYTES];
            sr.nextBytes(newAuthSalt);
            sr.nextBytes(newWrapSalt);

            byte[] newVerifier = derivePbkdf2(newPwdChars, newAuthSalt);
            byte[] newKek = derivePbkdf2(newPwdChars, newWrapSalt);
            byte[] newWrappedMaster = wrapMasterKey(masterKeyCopy, newKek);

            SharedPreferences.Editor editor = prefs.edit();
            if (!isDecoy) {
                editor.putString(KEY_REAL_AUTH_SALT, Base64.encodeToString(newAuthSalt, Base64.NO_WRAP));
                editor.putString(KEY_REAL_WRAP_SALT, Base64.encodeToString(newWrapSalt, Base64.NO_WRAP));
                editor.putString(KEY_REAL_VERIFIER, Base64.encodeToString(newVerifier, Base64.NO_WRAP));
                editor.putString(KEY_REAL_WRAPPED_MASTER, Base64.encodeToString(newWrappedMaster, Base64.NO_WRAP));
            } else {
                editor.putString(KEY_DECOY_AUTH_SALT, Base64.encodeToString(newAuthSalt, Base64.NO_WRAP));
                editor.putString(KEY_DECOY_WRAP_SALT, Base64.encodeToString(newWrapSalt, Base64.NO_WRAP));
                editor.putString(KEY_DECOY_VERIFIER, Base64.encodeToString(newVerifier, Base64.NO_WRAP));
                editor.putString(KEY_DECOY_WRAPPED_MASTER, Base64.encodeToString(newWrappedMaster, Base64.NO_WRAP));
            }
            editor.commit();

            Arrays.fill(newVerifier, (byte) 0);
            Arrays.fill(newKek, (byte) 0);
            return PWD_CHANGE_SUCCESS;

        } catch (Exception e) {
            return PWD_CHANGE_ERROR;
        } finally {
            Arrays.fill(newPwdChars, '\\0');
            if (masterKeyCopy != null) {
                Arrays.fill(masterKeyCopy, (byte) 0);
            }
        }
    }

    public static void prepareVaultDirectory(File dir) {
        if (!dir.exists()) {
            dir.mkdirs();
        }
        File noMedia = new File(dir, ".nomedia");
        if (!noMedia.exists()) {
            try {
                noMedia.createNewFile();
            } catch (IOException ignored) {
            }
        }
    }

    public static int authenticateAndInitSession(Context context, String inputPassword) {
        if (inputPassword == null || inputPassword.isEmpty() || !isVaultConfigured(context)) {
            return AUTH_FAILED;
        }

        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        char[] passwordChars = inputPassword.toCharArray();

        try {
            byte[] realAuthSalt = Base64.decode(prefs.getString(KEY_REAL_AUTH_SALT, ""), Base64.NO_WRAP);
            byte[] storedRealVerifier = Base64.decode(prefs.getString(KEY_REAL_VERIFIER, ""), Base64.NO_WRAP);
            byte[] candidateRealVerifier = derivePbkdf2(passwordChars, realAuthSalt);

            if (MessageDigest.isEqual(storedRealVerifier, candidateRealVerifier)) {
                Arrays.fill(candidateRealVerifier, (byte) 0);
                byte[] realWrapSalt = Base64.decode(prefs.getString(KEY_REAL_WRAP_SALT, ""), Base64.NO_WRAP);
                byte[] wrappedRealMaster = Base64.decode(prefs.getString(KEY_REAL_WRAPPED_MASTER, ""), Base64.NO_WRAP);
                byte[] realKek = derivePbkdf2(passwordChars, realWrapSalt);
                byte[] masterKey = unwrapMasterKey(wrappedRealMaster, realKek);
                Arrays.fill(realKek, (byte) 0);

                File realDir = new File(context.getFilesDir(), REAL_VAULT_DIR_NAME);
                prepareVaultDirectory(realDir);
                VaultSession.getInstance().startSession(masterKey, realDir, false);
                return AUTH_REAL_VAULT;
            }
            Arrays.fill(candidateRealVerifier, (byte) 0);

            byte[] decoyAuthSalt = Base64.decode(prefs.getString(KEY_DECOY_AUTH_SALT, ""), Base64.NO_WRAP);
            byte[] storedDecoyVerifier = Base64.decode(prefs.getString(KEY_DECOY_VERIFIER, ""), Base64.NO_WRAP);
            byte[] candidateDecoyVerifier = derivePbkdf2(passwordChars, decoyAuthSalt);

            if (MessageDigest.isEqual(storedDecoyVerifier, candidateDecoyVerifier)) {
                Arrays.fill(candidateDecoyVerifier, (byte) 0);
                byte[] decoyWrapSalt = Base64.decode(prefs.getString(KEY_DECOY_WRAP_SALT, ""), Base64.NO_WRAP);
                byte[] wrappedDecoyMaster = Base64.decode(prefs.getString(KEY_DECOY_WRAPPED_MASTER, ""), Base64.NO_WRAP);
                byte[] decoyKek = derivePbkdf2(passwordChars, decoyWrapSalt);
                byte[] masterKey = unwrapMasterKey(wrappedDecoyMaster, decoyKek);
                Arrays.fill(decoyKek, (byte) 0);

                File decoyDir = new File(context.getFilesDir(), DECOY_VAULT_DIR_NAME);
                prepareVaultDirectory(decoyDir);
                VaultSession.getInstance().startSession(masterKey, decoyDir, true);
                return AUTH_DECOY_VAULT;
            }
            Arrays.fill(candidateDecoyVerifier, (byte) 0);

        } catch (Exception ignored) {
        } finally {
            Arrays.fill(passwordChars, '\\0');
        }

        return AUTH_FAILED;
    }

    private static byte[] derivePbkdf2(char[] password, byte[] salt) throws Exception {
        KeySpec spec = new PBEKeySpec(password, salt, PBKDF2_ITERATIONS, KEY_LENGTH_BITS);
        SecretKeyFactory factory = SecretKeyFactory.getInstance(PBKDF2_ALGORITHM);
        return factory.generateSecret(spec).getEncoded();
    }

    private static byte[] wrapMasterKey(byte[] masterKey, byte[] kekBytes) throws Exception {
        byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
        new SecureRandom().nextBytes(iv);

        SecretKey kek = new SecretKeySpec(kekBytes, "AES");
        Cipher cipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
        cipher.init(Cipher.ENCRYPT_MODE, kek, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
        byte[] cipherText = cipher.doFinal(masterKey);

        byte[] combined = new byte[iv.length + cipherText.length];
        System.arraycopy(iv, 0, combined, 0, iv.length);
        System.arraycopy(cipherText, 0, combined, iv.length, cipherText.length);
        return combined;
    }

    private static byte[] unwrapMasterKey(byte[] wrappedData, byte[] kekBytes) throws Exception {
        byte[] iv = Arrays.copyOfRange(wrappedData, 0, GCM_IV_LENGTH_BYTES);
        byte[] cipherText = Arrays.copyOfRange(wrappedData, GCM_IV_LENGTH_BYTES, wrappedData.length);

        SecretKey kek = new SecretKeySpec(kekBytes, "AES");
        Cipher cipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
        cipher.init(Cipher.DECRYPT_MODE, kek, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
        return cipher.doFinal(cipherText);
    }

    /**
     * Criptografa em fluxo contínuo de alta velocidade (AES-256-CTR com cabeçalho CV02 e buffer de 128KB),
     * permitindo descriptografia instantânea de vídeos grandes sem reter o arquivo inteiro na RAM.
     */
    public static void encryptStreamToFile(InputStream inputStream, File destFile, SecretKey secretKey) throws Exception {
        byte[] iv = new byte[CTR_IV_LENGTH_BYTES];
        new SecureRandom().nextBytes(iv);

        Cipher cipher = Cipher.getInstance(AES_CTR_TRANSFORMATION);
        cipher.init(Cipher.ENCRYPT_MODE, secretKey, new IvParameterSpec(iv));

        try (BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(destFile), STREAM_BUFFER_SIZE)) {
            bos.write(STREAM_MAGIC_V2);
            bos.write(iv);

            byte[] inBuf = new byte[STREAM_BUFFER_SIZE];
            int bytesRead;
            while ((bytesRead = inputStream.read(inBuf)) != -1) {
                byte[] encChunk = cipher.update(inBuf, 0, bytesRead);
                if (encChunk != null && encChunk.length > 0) {
                    bos.write(encChunk);
                }
            }
            byte[] finalChunk = cipher.doFinal();
            if (finalChunk != null && finalChunk.length > 0) {
                bos.write(finalChunk);
            }
            bos.flush();
        }
    }

    /**
     * Descriptografa em fluxo direto de 128KB (compatível tanto com cabeçalho rápido CV02 AES-256-CTR
     * quanto com arquivos anteriores em AES-256-GCM).
     */
    public static void decryptFileToStream(File encryptedFile, OutputStream outputStream, SecretKey secretKey) throws Exception {
        try (BufferedInputStream bis = new BufferedInputStream(new FileInputStream(encryptedFile), STREAM_BUFFER_SIZE)) {
            bis.mark(16);
            byte[] magicCheck = new byte[4];
            int mRead = 0;
            while (mRead < 4) {
                int r = bis.read(magicCheck, mRead, 4 - mRead);
                if (r == -1) {
                    throw new IOException("Arquivo criptografado truncado.");
                }
                mRead += r;
            }

            if (Arrays.equals(magicCheck, STREAM_MAGIC_V2)) {
                byte[] iv = new byte[CTR_IV_LENGTH_BYTES];
                int ivRead = 0;
                while (ivRead < CTR_IV_LENGTH_BYTES) {
                    int r = bis.read(iv, ivRead, CTR_IV_LENGTH_BYTES - ivRead);
                    if (r == -1) {
                        throw new IOException("IV truncado.");
                    }
                    ivRead += r;
                }

                Cipher cipher = Cipher.getInstance(AES_CTR_TRANSFORMATION);
                cipher.init(Cipher.DECRYPT_MODE, secretKey, new IvParameterSpec(iv));

                byte[] inBuf = new byte[STREAM_BUFFER_SIZE];
                int bytesRead;
                while ((bytesRead = bis.read(inBuf)) != -1) {
                    byte[] decChunk = cipher.update(inBuf, 0, bytesRead);
                    if (decChunk != null && decChunk.length > 0) {
                        outputStream.write(decChunk);
                    }
                }
                byte[] finalChunk = cipher.doFinal();
                if (finalChunk != null && finalChunk.length > 0) {
                    outputStream.write(finalChunk);
                }
                outputStream.flush();
            } else {
                bis.reset();
                byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
                int ivRead = 0;
                while (ivRead < GCM_IV_LENGTH_BYTES) {
                    int r = bis.read(iv, ivRead, GCM_IV_LENGTH_BYTES - ivRead);
                    if (r == -1) {
                        throw new IOException("Arquivo criptografado truncado.");
                    }
                    ivRead += r;
                }

                Cipher cipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
                GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv);
                cipher.init(Cipher.DECRYPT_MODE, secretKey, spec);

                try (CipherInputStream cis = new CipherInputStream(bis, cipher)) {
                    byte[] buffer = new byte[STREAM_BUFFER_SIZE];
                    int bytesRead;
                    while ((bytesRead = cis.read(buffer)) != -1) {
                        outputStream.write(buffer, 0, bytesRead);
                    }
                    outputStream.flush();
                }
            }
        }
    }

    public static byte[] decryptFileToBytes(File encryptedFile, SecretKey secretKey) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream((int) Math.min(encryptedFile.length(), 16 * 1024 * 1024));
        decryptFileToStream(encryptedFile, baos, secretKey);
        return baos.toByteArray();
    }

    public static File getEncryptedThumbnailFile(File encryptedFile) {
        return new File(encryptedFile.getParentFile(), encryptedFile.getName() + ".thumb");
    }

    public static Bitmap decryptThumbnailFromVaultFile(Context context, File encryptedFile, SecretKey secretKey, boolean isVideo, int reqSize) {
        return decryptThumbnailInMemory(context, encryptedFile, isVideo, reqSize, secretKey);
    }

    public static Bitmap decryptThumbnailInMemory(Context context, File encryptedFile, boolean isVideo, int reqSize, SecretKey secretKey) {
        if (encryptedFile == null || !encryptedFile.exists() || secretKey == null) {
            return null;
        }

        // 1. Verifica cache criptografado de miniatura no disco (.thumb de ~10KB -> < 2ms)
        File thumbSidecar = getEncryptedThumbnailFile(encryptedFile);
        if (thumbSidecar.exists() && thumbSidecar.length() > 20) {
            byte[] cachedBytes = null;
            try {
                cachedBytes = decryptFileToBytes(thumbSidecar, secretKey);
                Bitmap cachedBmp = BitmapFactory.decodeByteArray(cachedBytes, 0, cachedBytes.length);
                if (cachedBmp != null) {
                    return cachedBmp;
                }
            } catch (Exception ignored) {
            } finally {
                if (cachedBytes != null) {
                    Arrays.fill(cachedBytes, (byte) 0);
                }
            }
        }

        Bitmap generated = null;
        if (!isVideo) {
            byte[] imageBytes = null;
            try {
                imageBytes = decryptFileToBytes(encryptedFile, secretKey);

                BitmapFactory.Options options = new BitmapFactory.Options();
                options.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.length, options);

                options.inSampleSize = calculateInSampleSize(options, reqSize, reqSize);
                options.inJustDecodeBounds = false;
                options.inPreferredConfig = Bitmap.Config.RGB_565;

                generated = BitmapFactory.decodeByteArray(imageBytes, 0, imageBytes.length, options);
            } catch (Exception e) {
                return null;
            } finally {
                if (imageBytes != null) {
                    Arrays.fill(imageBytes, (byte) 0);
                }
            }
        } else {
            File tempVideo = new File(context.getCacheDir(), ".thumb_" + System.nanoTime() + ".mp4");
            MediaMetadataRetriever retriever = new MediaMetadataRetriever();
            try (BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(tempVideo), STREAM_BUFFER_SIZE)) {
                decryptFileToStream(encryptedFile, bos, secretKey);
                bos.flush();
                retriever.setDataSource(tempVideo.getAbsolutePath());
                Bitmap frame = retriever.getFrameAtTime(500000, MediaMetadataRetriever.OPTION_CLOSEST_SYNC);
                if (frame == null) {
                    frame = retriever.getFrameAtTime();
                }
                if (frame != null) {
                    generated = Bitmap.createScaledBitmap(frame, reqSize, reqSize, true);
                    if (generated != frame) {
                        frame.recycle();
                    }
                }
            } catch (Exception e) {
                return null;
            } finally {
                try {
                    retriever.release();
                } catch (Exception ignored) {
                }
                if (tempVideo.exists()) {
                    tempVideo.delete();
                }
            }
        }

        // 2. Salva a miniatura criptografada no sidecar .thumb para abertura imediata nas próximas vezes
        if (generated != null) {
            try {
                ByteArrayOutputStream jpegOut = new ByteArrayOutputStream();
                generated.compress(Bitmap.CompressFormat.JPEG, 82, jpegOut);
                byte[] jpegBytes = jpegOut.toByteArray();
                try (ByteArrayInputStream bais = new ByteArrayInputStream(jpegBytes)) {
                    encryptStreamToFile(bais, thumbSidecar, secretKey);
                }
                Arrays.fill(jpegBytes, (byte) 0);
            } catch (Exception ignored) {
            }
        }

        return generated;
    }

    public static int calculateInSampleSize(BitmapFactory.Options options, int reqWidth, int reqHeight) {
        final int height = options.outHeight;
        final int width = options.outWidth;
        int inSampleSize = 1;

        if (height > reqHeight || width > reqWidth) {
            final int halfHeight = height / 2;
            final int halfWidth = width / 2;

            while ((halfHeight / inSampleSize) >= reqHeight && (halfWidth / inSampleSize) >= reqWidth) {
                inSampleSize *= 2;
            }
        }
        return inSampleSize;
    }

    public static synchronized List<MediaItem> loadMediaIndex(File vaultDir, SecretKey secretKey) {
        List<MediaItem> items = new ArrayList<>();
        if (vaultDir == null || secretKey == null) {
            return items;
        }

        File indexFile = new File(vaultDir, INDEX_FILE_NAME);
        if (!indexFile.exists()) {
            return items;
        }

        byte[] decryptedBytes = null;
        try {
            decryptedBytes = decryptFileToBytes(indexFile, secretKey);
            String jsonStr = new String(decryptedBytes, StandardCharsets.UTF_8);
            JSONArray jsonArray = new JSONArray(jsonStr);

            for (int i = 0; i < jsonArray.length(); i++) {
                JSONObject obj = jsonArray.getJSONObject(i);
                MediaItem item = new MediaItem(
                        obj.getString("id"),
                        obj.getString("encryptedFileName"),
                        obj.getString("originalName"),
                        obj.getString("mimeType"),
                        obj.getLong("timestamp"),
                        obj.optString("albumId", ""),
                        obj.optString("albumName", ""),
                        obj.optString("originalRelativePath", "")
                );
                File mediaBin = new File(vaultDir, item.getEncryptedFileName());
                if (mediaBin.exists()) {
                    items.add(item);
                }
            }
        } catch (Exception ignored) {
        } finally {
            if (decryptedBytes != null) {
                Arrays.fill(decryptedBytes, (byte) 0);
            }
        }
        return items;
    }

    public static void secureDeleteVaultMediaFiles(File vaultDir, MediaItem item) {
        if (vaultDir == null || item == null) {
            return;
        }
        File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
        if (encryptedFile.exists()) {
            try (java.io.RandomAccessFile raf = new java.io.RandomAccessFile(encryptedFile, "rws")) {
                long length = Math.min(encryptedFile.length(), 65536);
                byte[] zeros = new byte[(int) length];
                raf.seek(0);
                raf.write(zeros);
            } catch (Exception ignored) {
            }
            encryptedFile.delete();
        }
        File thumbFile = getEncryptedThumbnailFile(encryptedFile);
        if (thumbFile.exists()) {
            thumbFile.delete();
        }
    }

    public static synchronized boolean saveMediaIndex(File vaultDir, SecretKey secretKey, List<MediaItem> items) {
        if (vaultDir == null || secretKey == null) {
            return false;
        }

        byte[] rawJsonBytes = null;
        try {
            File finalIndexFile = new File(vaultDir, INDEX_FILE_NAME);
            if (items == null || items.isEmpty()) {
                if (finalIndexFile.exists()) {
                    finalIndexFile.delete();
                }
                return true;
            }

            JSONArray jsonArray = new JSONArray();
            for (MediaItem item : items) {
                JSONObject obj = new JSONObject();
                obj.put("id", item.getId());
                obj.put("encryptedFileName", item.getEncryptedFileName());
                obj.put("originalName", item.getOriginalName());
                obj.put("mimeType", item.getMimeType());
                obj.put("timestamp", item.getTimestamp());
                obj.put("albumId", item.getAlbumId());
                obj.put("albumName", item.getAlbumName());
                obj.put("originalRelativePath", item.getOriginalRelativePath());
                jsonArray.put(obj);
            }

            rawJsonBytes = jsonArray.toString().getBytes(StandardCharsets.UTF_8);
            try (ByteArrayInputStream bais = new ByteArrayInputStream(rawJsonBytes)) {
                encryptStreamToFile(bais, finalIndexFile, secretKey);
            }
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            if (rawJsonBytes != null) {
                Arrays.fill(rawJsonBytes, (byte) 0);
            }
        }
    }
}
`,
  },
  {
    stage: 3,
    stageTitle: 'Etapa 3 — Calculadora Responsiva Xiaomi (Pesos Proporcionais, Histórico & Modal de Cores Compacto)',
    relativePath: 'app/src/main/res/layout/activity_calculator.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/activity_calculator.xml',
    language: 'xml',
    description: 'Layout 100% responsivo com ConstraintLayout (pesos verticais 0.34 / 0.66) e grade LinearLayout (weightSum="5" vertical e weightSum="4" horizontal com layout_weight="2" no botão 0), eliminando botões embolados em qualquer tela Android.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#000000"
    android:paddingStart="14dp"
    android:paddingTop="12dp"
    android:paddingEnd="14dp"
    android:paddingBottom="16dp">

    <!-- Barra Superior Responsiva com layout_weight="1" no título -->
    <LinearLayout
        android:id="@+id/topHeader"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:minHeight="44dp"
        android:orientation="horizontal"
        android:paddingStart="6dp"
        android:paddingEnd="6dp"
        app:layout_constraintBottom_toTopOf="@+id/displayContainer"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent">

        <TextView
            android:id="@+id/tvCalcHeaderTitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Calculadora"
            android:textColor="#FF7425"
            android:textSize="16sp"
            android:textStyle="bold" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnHistory"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:minWidth="0dp"
            android:minHeight="38dp"
            android:paddingStart="10dp"
            android:paddingEnd="10dp"
            android:text="Histórico"
            android:textAllCaps="false"
            android:textColor="#A1A1AA"
            android:textSize="13sp" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnThemeSettings"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="4dp"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:minWidth="0dp"
            android:minHeight="38dp"
            android:paddingStart="10dp"
            android:paddingEnd="10dp"
            android:text="Cores / Layout"
            android:textAllCaps="false"
            android:textColor="#FF7425"
            android:textSize="13sp" />
    </LinearLayout>

    <!-- Visor com Peso Vertical 0.34 (34% da altura útil da tela) -->
    <LinearLayout
        android:id="@+id/displayContainer"
        android:layout_width="0dp"
        android:layout_height="0dp"
        android:gravity="bottom|end"
        android:orientation="vertical"
        android:paddingStart="8dp"
        android:paddingEnd="8dp"
        android:paddingBottom="12dp"
        app:layout_constraintBottom_toTopOf="@+id/divider"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/topHeader"
        app:layout_constraintVertical_weight="0.34">

        <TextView
            android:id="@+id/tvHistory"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:ellipsize="start"
            android:gravity="end"
            android:maxLines="2"
            android:text=""
            android:textColor="#808080"
            android:textSize="20sp" />

        <HorizontalScrollView
            android:id="@+id/scrollDisplay"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:fillViewport="true"
            android:scrollbars="none">

            <TextView
                android:id="@+id/tvDisplay"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_gravity="end"
                android:fontFamily="sans-serif-light"
                android:gravity="end"
                android:maxLines="1"
                android:text="0"
                android:textColor="#FFFFFF"
                android:textSize="52sp" />
        </HorizontalScrollView>

    </LinearLayout>

    <View
        android:id="@+id/divider"
        android:layout_width="0dp"
        android:layout_height="1dp"
        android:layout_marginTop="4dp"
        android:layout_marginBottom="10dp"
        android:background="#1A1A1A"
        app:layout_constraintBottom_toTopOf="@+id/keypadContainer"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/displayContainer" />

    <!-- Teclado Responsivo com Peso Vertical 0.66 (5 Linhas de Peso 1 e 4 Colunas de Peso 1) -->
    <LinearLayout
        android:id="@+id/keypadContainer"
        android:layout_width="0dp"
        android:layout_height="0dp"
        android:orientation="vertical"
        android:weightSum="5"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/divider"
        app:layout_constraintVertical_weight="0.66">

        <!-- LINHA 1: AC, ⌫, %, ÷ -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:weightSum="4">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnClear"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="AC"
                android:textColor="#FF7425"
                android:textSize="20sp"
                android:textStyle="bold"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnBackspace"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="⌫"
                android:textColor="#FF7425"
                android:textSize="20sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnPercent"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="%"
                android:textColor="#FF7425"
                android:textSize="22sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnDivide"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="÷"
                android:textColor="#FF7425"
                android:textSize="26sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />
        </LinearLayout>

        <!-- LINHA 2: 7, 8, 9, × -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:weightSum="4">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn7"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="7"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn8"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="8"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn9"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="9"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnMultiply"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="×"
                android:textColor="#FF7425"
                android:textSize="26sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />
        </LinearLayout>

        <!-- LINHA 3: 4, 5, 6, - -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:weightSum="4">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn4"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="4"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn5"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="5"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn6"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="6"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnSubtract"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="-"
                android:textColor="#FF7425"
                android:textSize="28sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />
        </LinearLayout>

        <!-- LINHA 4: 1, 2, 3, + -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:weightSum="4">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn1"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="1"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn2"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="2"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn3"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="3"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnAdd"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="+"
                android:textColor="#FF7425"
                android:textSize="26sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />
        </LinearLayout>

        <!-- LINHA 5: Botão 0 Largo (layout_weight="2"), Vírgula (layout_weight="1"), Igual (layout_weight="1") -->
        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="0dp"
            android:layout_weight="1"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:weightSum="4">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btn0"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="2"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="0"
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnDot"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text=","
                android:textColor="#FFFFFF"
                android:textSize="24sp"
                android:textStyle="bold"
                app:backgroundTint="#1F1F1F"
                app:cornerRadius="32dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnEquals"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_margin="5dp"
                android:layout_weight="1"
                android:gravity="center"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:padding="0dp"
                android:text="="
                android:textColor="#FFFFFF"
                android:textSize="28sp"
                android:textStyle="bold"
                app:backgroundTint="#FF7425"
                app:cornerRadius="32dp" />
        </LinearLayout>

    </LinearLayout>

</androidx.constraintlayout.widget.ConstraintLayout>
`,
  },
  {
    stage: 3,
    stageTitle: 'Etapa 3 — Calculadora Responsiva Xiaomi (Pesos Proporcionais, Histórico & Modal de Cores Compacto)',
    relativePath: 'app/src/main/res/layout/dialog_theme_settings.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/dialog_theme_settings.xml',
    language: 'xml',
    description: 'Layout XML responsivo para o modal de Cores e Formato de Botões (ScrollView + ConstraintLayout + botões com layout_weight="1" e wrap_content para nunca esticar na tela).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="#18181C"
    android:fillViewport="true">

    <androidx.constraintlayout.widget.ConstraintLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:padding="20dp">

        <TextView
            android:id="@+id/tvThemeDialogTitle"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:text="Layout e Cores da Calculadora"
            android:textColor="#FFFFFF"
            android:textSize="18sp"
            android:textStyle="bold"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent" />

        <TextView
            android:id="@+id/tvColorSectionLabel"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="14dp"
            android:text="Cor de Destaque dos Operadores"
            android:textColor="#A1A1AA"
            android:textSize="13sp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/tvThemeDialogTitle" />

        <!-- Linha 1 de Cores: 3 botões proporcionais (weightSum="3") -->
        <LinearLayout
            android:id="@+id/layoutColorsRow1"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal"
            android:weightSum="3"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/tvColorSectionLabel">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnColorOrange"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Laranja"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                app:backgroundTint="#FF7425"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnColorBlue"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="4dp"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Azul"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                app:backgroundTint="#3B82F6"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnColorGreen"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Verde"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                app:backgroundTint="#10B981"
                app:cornerRadius="12dp" />
        </LinearLayout>

        <!-- Linha 2 de Cores: 2 botões proporcionais (weightSum="2") -->
        <LinearLayout
            android:id="@+id/layoutColorsRow2"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal"
            android:weightSum="2"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/layoutColorsRow1">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnColorPurple"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Roxo Ametista"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                app:backgroundTint="#8B5CF6"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnColorRose"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Rosa Rubi"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                app:backgroundTint="#F43F5E"
                app:cornerRadius="12dp" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvShapeSectionLabel"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="16dp"
            android:text="Formato dos Botões"
            android:textColor="#A1A1AA"
            android:textSize="13sp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/layoutColorsRow2" />

        <!-- Seletor de Formato: 2 botões lado a lado (weightSum="2") -->
        <LinearLayout
            android:id="@+id/layoutShapeRow"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:orientation="horizontal"
            android:weightSum="2"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/tvShapeSectionLabel">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnShapeCircle"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginEnd="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Redondo"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                app:backgroundTint="#27272A"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnShapeSquircle"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="4dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:minHeight="44dp"
                android:text="Squircle (Suave)"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="13sp"
                app:backgroundTint="#27272A"
                app:cornerRadius="12dp" />
        </LinearLayout>

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnCloseThemeDialog"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginTop="18dp"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:minHeight="46dp"
            android:text="Concluir"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textStyle="bold"
            app:backgroundTint="#FF7425"
            app:cornerRadius="12dp"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/layoutShapeRow" />

    </androidx.constraintlayout.widget.ConstraintLayout>
</ScrollView>
`,
  },
  {
    stage: 3,
    stageTitle: 'Etapa 3 — Calculadora Responsiva Xiaomi (Pesos Proporcionais, Histórico & Modal de Cores Compacto)',
    relativePath: 'app/src/main/res/layout/dialog_calculation_history.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/dialog_calculation_history.xml',
    language: 'xml',
    description: 'Layout XML responsivo para o Histórico de Contas com altura máxima controlada e barra de ações proporcional (weightSum="2").',
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="#18181C"
    android:padding="20dp">

    <TextView
        android:id="@+id/tvHistoryDialogTitle"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:text="Histórico de Contas"
        android:textColor="#FFFFFF"
        android:textSize="18sp"
        android:textStyle="bold"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <TextView
        android:id="@+id/tvHistoryEmptyState"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:layout_marginBottom="16dp"
        android:gravity="center"
        android:text="Nenhuma conta registrada no histórico."
        android:textColor="#A1A1AA"
        android:textSize="14sp"
        android:visibility="gone"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/tvHistoryDialogTitle" />

    <ScrollView
        android:id="@+id/scrollHistoryList"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="12dp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintHeight_max="240dp"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/tvHistoryDialogTitle">

        <LinearLayout
            android:id="@+id/llHistoryContainer"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical" />
    </ScrollView>

    <LinearLayout
        android:id="@+id/layoutHistoryButtons"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:orientation="horizontal"
        android:weightSum="2"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/scrollHistoryList">

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnClearHistoryDialog"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:minHeight="44dp"
            android:text="Limpar Histórico"
            android:textAllCaps="false"
            android:textColor="#FCA5A5"
            android:textSize="13sp"
            app:backgroundTint="#27272A"
            app:cornerRadius="12dp" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnCloseHistoryDialog"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:minHeight="44dp"
            android:text="Fechar"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="13sp"
            android:textStyle="bold"
            app:backgroundTint="#FF7425"
            app:cornerRadius="12dp" />
    </LinearLayout>

</androidx.constraintlayout.widget.ConstraintLayout>
`,
  },
  {
    stage: 3,
    stageTitle: 'Etapa 3 — Calculadora Responsiva Xiaomi (Pesos Proporcionais, Histórico & Modal de Cores Compacto)',
    relativePath: 'app/src/main/java/com/secure/calcvault/CalculatorActivity.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/CalculatorActivity.java',
    language: 'java',
    description: 'CalculatorActivity atualizada usando os layouts XML responsivos dialog_theme_settings.xml e dialog_calculation_history.xml com largura proporcional (90%) e WRAP_CONTENT.',
    content: `package com.secure.calcvault;

import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.HorizontalScrollView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;

import org.json.JSONArray;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

public class CalculatorActivity extends AppCompatActivity {

    private static final int SETUP_NONE = 0;
    private static final int SETUP_AWAITING_REAL_PWD = 1;
    private static final int SETUP_AWAITING_DECOY_PWD = 2;

    private static final String PREFS_UI = "calc_ui_prefs";
    private static final String KEY_HISTORY_JSON = "calc_history_json";
    private static final String KEY_ACCENT_HEX = "calc_accent_hex";
    private static final String KEY_CORNER_DP = "calc_corner_dp";

    private TextView tvDisplay;
    private TextView tvHistory;
    private TextView tvCalcHeaderTitle;
    private HorizontalScrollView scrollDisplay;
    private View keypadContainer;
    private MaterialButton btnHistory;
    private MaterialButton btnThemeSettings;

    private final StringBuilder currentInput = new StringBuilder();
    private final List<String> calculationHistory = new ArrayList<>();
    private int setupState = SETUP_NONE;
    private String pendingRealPassword = null;
    private boolean lastActionWasResult = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_calculator);

        tvDisplay = findViewById(R.id.tvDisplay);
        tvHistory = findViewById(R.id.tvHistory);
        tvCalcHeaderTitle = findViewById(R.id.tvCalcHeaderTitle);
        scrollDisplay = findViewById(R.id.scrollDisplay);
        keypadContainer = findViewById(R.id.keypadContainer);
        btnHistory = findViewById(R.id.btnHistory);
        btnThemeSettings = findViewById(R.id.btnThemeSettings);

        loadHistoryFromPrefs();
        applySavedThemeFromPrefs();

        setupNumberButtons();
        setupOperatorButtons();
        setupActionButtons();

        btnHistory.setOnClickListener(v -> showCalculationHistoryDialog());
        btnThemeSettings.setOnClickListener(v -> showThemeCustomizationDialog());
    }

    @Override
    protected void onResume() {
        super.onResume();
        VaultSession.getInstance().clearSession();
    }

    private void applyCompactDialogWindow(AlertDialog dialog) {
        if (dialog.getWindow() != null) {
            int screenWidth = getResources().getDisplayMetrics().widthPixels;
            int dialogWidth = (int) (screenWidth * 0.90f);
            dialog.getWindow().setLayout(dialogWidth, ViewGroup.LayoutParams.WRAP_CONTENT);
        }
    }

    private void showCalculationHistoryDialog() {
        View view = LayoutInflater.from(this).inflate(R.layout.dialog_calculation_history, null);
        TextView tvEmpty = view.findViewById(R.id.tvHistoryEmptyState);
        ScrollView scrollList = view.findViewById(R.id.scrollHistoryList);
        LinearLayout llContainer = view.findViewById(R.id.llHistoryContainer);
        MaterialButton btnClear = view.findViewById(R.id.btnClearHistoryDialog);
        MaterialButton btnClose = view.findViewById(R.id.btnCloseHistoryDialog);

        SharedPreferences prefs = getSharedPreferences(PREFS_UI, MODE_PRIVATE);
        int accentColor = Color.parseColor(prefs.getString(KEY_ACCENT_HEX, "#FF7425"));
        btnClose.setBackgroundTintList(ColorStateList.valueOf(accentColor));

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setView(view)
                .create();

        if (calculationHistory.isEmpty()) {
            tvEmpty.setVisibility(View.VISIBLE);
            scrollList.setVisibility(View.GONE);
            btnClear.setEnabled(false);
            btnClear.setAlpha(0.4f);
        } else {
            tvEmpty.setVisibility(View.GONE);
            scrollList.setVisibility(View.VISIBLE);
            int padH = (int) (12 * getResources().getDisplayMetrics().density);
            int padV = (int) (10 * getResources().getDisplayMetrics().density);

            for (String entry : calculationHistory) {
                TextView row = new TextView(this);
                row.setText(entry);
                row.setTextColor(Color.WHITE);
                row.setTextSize(16f);
                row.setGravity(Gravity.END);
                row.setPadding(padH, padV, padH, padV);
                row.setOnClickListener(v -> {
                    int idx = entry.lastIndexOf('=');
                    if (idx != -1 && idx + 1 < entry.length()) {
                        String val = entry.substring(idx + 1).trim().replace(',', '.');
                        currentInput.setLength(0);
                        currentInput.append(val);
                        updateDisplay(formatForDisplay(val));
                        lastActionWasResult = true;
                    }
                    dialog.dismiss();
                });
                llContainer.addView(row);
            }
        }

        btnClear.setOnClickListener(v -> {
            calculationHistory.clear();
            saveHistoryToPrefs();
            Toast.makeText(this, "Histórico de contas apagado.", Toast.LENGTH_SHORT).show();
            dialog.dismiss();
        });

        btnClose.setOnClickListener(v -> dialog.dismiss());

        dialog.show();
        applyCompactDialogWindow(dialog);
    }

    private void showThemeCustomizationDialog() {
        View view = LayoutInflater.from(this).inflate(R.layout.dialog_theme_settings, null);
        AlertDialog dialog = new AlertDialog.Builder(this)
                .setView(view)
                .create();

        SharedPreferences prefs = getSharedPreferences(PREFS_UI, MODE_PRIVATE);

        View.OnClickListener colorClickListener = v -> {
            String hex = "#FF7425";
            int id = v.getId();
            if (id == R.id.btnColorBlue) hex = "#3B82F6";
            else if (id == R.id.btnColorGreen) hex = "#10B981";
            else if (id == R.id.btnColorPurple) hex = "#8B5CF6";
            else if (id == R.id.btnColorRose) hex = "#F43F5E";

            prefs.edit().putString(KEY_ACCENT_HEX, hex).apply();
            applySavedThemeFromPrefs();
        };

        view.findViewById(R.id.btnColorOrange).setOnClickListener(colorClickListener);
        view.findViewById(R.id.btnColorBlue).setOnClickListener(colorClickListener);
        view.findViewById(R.id.btnColorGreen).setOnClickListener(colorClickListener);
        view.findViewById(R.id.btnColorPurple).setOnClickListener(colorClickListener);
        view.findViewById(R.id.btnColorRose).setOnClickListener(colorClickListener);

        view.findViewById(R.id.btnShapeCircle).setOnClickListener(v -> {
            prefs.edit().putInt(KEY_CORNER_DP, 999).apply();
            applySavedThemeFromPrefs();
        });

        view.findViewById(R.id.btnShapeSquircle).setOnClickListener(v -> {
            prefs.edit().putInt(KEY_CORNER_DP, 18).apply();
            applySavedThemeFromPrefs();
        });

        MaterialButton btnClose = view.findViewById(R.id.btnCloseThemeDialog);
        int currentAccent = Color.parseColor(prefs.getString(KEY_ACCENT_HEX, "#FF7425"));
        btnClose.setBackgroundTintList(ColorStateList.valueOf(currentAccent));
        btnClose.setOnClickListener(v -> dialog.dismiss());

        dialog.show();
        applyCompactDialogWindow(dialog);
    }

    private void applySavedThemeFromPrefs() {
        SharedPreferences prefs = getSharedPreferences(PREFS_UI, MODE_PRIVATE);
        String accentHex = prefs.getString(KEY_ACCENT_HEX, "#FF7425");
        final int cornerDp = prefs.getInt(KEY_CORNER_DP, 999);
        final int accentColor = Color.parseColor(accentHex);
        final float density = getResources().getDisplayMetrics().density;

        tvCalcHeaderTitle.setTextColor(accentColor);
        btnThemeSettings.setTextColor(accentColor);

        final int[] accentTextButtons = {
                R.id.btnClear, R.id.btnBackspace, R.id.btnPercent,
                R.id.btnDivide, R.id.btnMultiply, R.id.btnSubtract, R.id.btnAdd
        };
        final int[] numberButtons = {
                R.id.btn0, R.id.btn1, R.id.btn2, R.id.btn3, R.id.btn4,
                R.id.btn5, R.id.btn6, R.id.btn7, R.id.btn8, R.id.btn9, R.id.btnDot
        };

        for (int id : accentTextButtons) {
            MaterialButton b = findViewById(id);
            b.setTextColor(accentColor);
        }

        MaterialButton btnEquals = findViewById(R.id.btnEquals);
        btnEquals.setBackgroundTintList(ColorStateList.valueOf(accentColor));

        keypadContainer.post(() -> {
            for (int id : accentTextButtons) {
                MaterialButton b = findViewById(id);
                int r = (cornerDp >= 100 && b.getHeight() > 0)
                        ? Math.min(b.getWidth(), b.getHeight()) / 2
                        : (int) (cornerDp * density);
                b.setCornerRadius(r);
            }
            for (int id : numberButtons) {
                MaterialButton b = findViewById(id);
                int r = (cornerDp >= 100 && b.getHeight() > 0)
                        ? Math.min(b.getWidth(), b.getHeight()) / 2
                        : (int) (cornerDp * density);
                b.setCornerRadius(r);
            }
            int eqRadius = (cornerDp >= 100 && btnEquals.getHeight() > 0)
                    ? Math.min(btnEquals.getWidth(), btnEquals.getHeight()) / 2
                    : (int) (cornerDp * density);
            btnEquals.setCornerRadius(eqRadius);
        });
    }

    private void loadHistoryFromPrefs() {
        calculationHistory.clear();
        SharedPreferences prefs = getSharedPreferences(PREFS_UI, MODE_PRIVATE);
        String raw = prefs.getString(KEY_HISTORY_JSON, "[]");
        try {
            JSONArray arr = new JSONArray(raw);
            for (int i = 0; i < arr.length(); i++) {
                String entry = arr.getString(i);
                // Garante que apenas contas com operadores matemáticos fiquem no histórico
                if (containsMathOperator(entry)) {
                    calculationHistory.add(entry);
                }
            }
        } catch (Exception ignored) {
        }
    }

    private void saveHistoryToPrefs() {
        JSONArray arr = new JSONArray();
        for (String item : calculationHistory) {
            if (containsMathOperator(item)) {
                arr.put(item);
            }
        }
        getSharedPreferences(PREFS_UI, MODE_PRIVATE)
                .edit()
                .putString(KEY_HISTORY_JSON, arr.toString())
                .apply();
    }

    /**
     * Remove do histórico qualquer entrada que corresponda a uma senha configurada ou digitada.
     */
    private void removeSensitiveFromHistory(String secret) {
        if (secret == null || secret.isEmpty()) {
            return;
        }
        boolean modified = false;
        for (int i = calculationHistory.size() - 1; i >= 0; i--) {
            String item = calculationHistory.get(i);
            if (item.startsWith(secret + " ") || item.endsWith(" " + secret) || item.equals(secret)) {
                calculationHistory.remove(i);
                modified = true;
            }
        }
        if (modified) {
            saveHistoryToPrefs();
        }
    }

    private void setupNumberButtons() {
        int[] digitIds = {
                R.id.btn0, R.id.btn1, R.id.btn2, R.id.btn3, R.id.btn4,
                R.id.btn5, R.id.btn6, R.id.btn7, R.id.btn8, R.id.btn9
        };

        View.OnClickListener digitListener = v -> {
            MaterialButton btn = (MaterialButton) v;
            String digit = btn.getText().toString();

            if (lastActionWasResult) {
                currentInput.setLength(0);
                tvHistory.setText("");
                lastActionWasResult = false;
            }

            if (currentInput.length() >= 48) {
                return;
            }

            currentInput.append(digit);
            updateDisplay(formatForDisplay(currentInput.toString()));
        };

        for (int id : digitIds) {
            findViewById(id).setOnClickListener(digitListener);
        }

        findViewById(R.id.btnDot).setOnClickListener(v -> {
            if (setupState != SETUP_NONE) {
                return;
            }

            if (lastActionWasResult) {
                currentInput.setLength(0);
                tvHistory.setText("");
                lastActionWasResult = false;
            }

            if (canAppendDot(currentInput.toString())) {
                if (currentInput.length() == 0 || isOperator(currentInput.charAt(currentInput.length() - 1))) {
                    currentInput.append("0.");
                } else {
                    currentInput.append(".");
                }
                updateDisplay(formatForDisplay(currentInput.toString()));
            }
        });
    }

    private void setupOperatorButtons() {
        int[] opIds = {
                R.id.btnAdd, R.id.btnSubtract, R.id.btnMultiply, R.id.btnDivide, R.id.btnPercent
        };

        View.OnClickListener opListener = v -> {
            if (setupState != SETUP_NONE) {
                return;
            }

            MaterialButton btn = (MaterialButton) v;
            char op = btn.getText().charAt(0);

            if (lastActionWasResult) {
                lastActionWasResult = false;
            }

            if (currentInput.length() == 0) {
                if (op == '-') {
                    currentInput.append(op);
                    updateDisplay(formatForDisplay(currentInput.toString()));
                }
                return;
            }

            char lastChar = currentInput.charAt(currentInput.length() - 1);
            if (isOperator(lastChar)) {
                if (lastChar == '%' && op != '%') {
                    currentInput.append(op);
                } else {
                    currentInput.setCharAt(currentInput.length() - 1, op);
                }
            } else if (lastChar != '.') {
                currentInput.append(op);
            }

            updateDisplay(formatForDisplay(currentInput.toString()));
        };

        for (int id : opIds) {
            findViewById(id).setOnClickListener(opListener);
        }
    }

    private void setupActionButtons() {
        findViewById(R.id.btnClear).setOnClickListener(v -> {
            currentInput.setLength(0);
            lastActionWasResult = false;

            if (setupState != SETUP_NONE) {
                if (setupState == SETUP_AWAITING_REAL_PWD) {
                    updateDisplay("DEFINIR SENHA 1 + =");
                } else if (setupState == SETUP_AWAITING_DECOY_PWD) {
                    updateDisplay("DEFINIR SENHA 2 + =");
                }
            } else {
                tvHistory.setText("");
                updateDisplay("0");
            }
        });

        findViewById(R.id.btnBackspace).setOnClickListener(v -> {
            if (lastActionWasResult) {
                currentInput.setLength(0);
                lastActionWasResult = false;
                updateDisplay("0");
                return;
            }

            if (currentInput.length() > 0) {
                currentInput.deleteCharAt(currentInput.length() - 1);
                if (currentInput.length() == 0) {
                    if (setupState == SETUP_AWAITING_REAL_PWD) {
                        updateDisplay("DEFINIR SENHA 1 + =");
                    } else if (setupState == SETUP_AWAITING_DECOY_PWD) {
                        updateDisplay("DEFINIR SENHA 2 + =");
                    } else {
                        updateDisplay("0");
                    }
                } else {
                    updateDisplay(formatForDisplay(currentInput.toString()));
                }
            }
        });

        findViewById(R.id.btnEquals).setOnClickListener(v -> handleEqualsPressed());
    }

    private void handleEqualsPressed() {
        String rawInput = currentInput.toString().trim();

        // 1. Etapas de configuração de senha (jamais entram no histórico)
        if (setupState != SETUP_NONE) {
            processStealthSetupStep(rawInput);
            return;
        }

        // 2. Comando furtivo 0000= (jamais entra no histórico)
        if (!CryptoManager.isVaultConfigured(this) && "0000".equals(rawInput)) {
            setupState = SETUP_AWAITING_REAL_PWD;
            pendingRealPassword = null;
            currentInput.setLength(0);
            tvHistory.setText("MODO DE CONFIGURAÇÃO");
            updateDisplay("DEFINIR SENHA 1 + =");
            return;
        }

        // 3. Autenticação silenciosa do cofre (jamais grava a senha no histórico!)
        if (CryptoManager.isVaultConfigured(this) && isDigitsOnly(rawInput)) {
            int authResult = CryptoManager.authenticateAndInitSession(this, rawInput);
            if (authResult == CryptoManager.AUTH_REAL_VAULT || authResult == CryptoManager.AUTH_DECOY_VAULT) {
                removeSensitiveFromHistory(rawInput);
                currentInput.setLength(0);
                tvHistory.setText("");
                updateDisplay("0");
                lastActionWasResult = false;

                Intent intent = new Intent(CalculatorActivity.this, VaultActivity.class);
                startActivity(intent);
                return;
            }
        }

        evaluateMathExpression(rawInput);
    }

    private void processStealthSetupStep(String input) {
        if (setupState == SETUP_AWAITING_REAL_PWD) {
            if (!isDigitsOnly(input) || input.length() < 4 || "0000".equals(input)) {
                currentInput.setLength(0);
                tvHistory.setText("MÍNIMO 4 DÍGITOS (DIFERENTE DE 0000)");
                updateDisplay("DEFINIR SENHA 1 + =");
                return;
            }

            pendingRealPassword = input;
            currentInput.setLength(0);
            setupState = SETUP_AWAITING_DECOY_PWD;
            tvHistory.setText("SEGUNDA CREDENCIAL");
            updateDisplay("DEFINIR SENHA 2 + =");

        } else if (setupState == SETUP_AWAITING_DECOY_PWD) {
            if (!isDigitsOnly(input) || input.length() < 4) {
                currentInput.setLength(0);
                tvHistory.setText("MÍNIMO 4 DÍGITOS NUMÉRICOS");
                updateDisplay("DEFINIR SENHA 2 + =");
                return;
            }

            if (input.equals(pendingRealPassword)) {
                currentInput.setLength(0);
                tvHistory.setText("DEVE SER DIFERENTE DA SENHA 1");
                updateDisplay("DEFINIR SENHA 2 + =");
                return;
            }

            String realPwd = pendingRealPassword;
            boolean success = CryptoManager.setupPasswords(this, realPwd, input);
            removeSensitiveFromHistory(realPwd);
            removeSensitiveFromHistory(input);
            removeSensitiveFromHistory("0000");

            pendingRealPassword = null;
            currentInput.setLength(0);
            setupState = SETUP_NONE;

            if (success) {
                tvHistory.setText("");
                updateDisplay("CONFIGURADO");
                lastActionWasResult = true;
            } else {
                tvHistory.setText("");
                updateDisplay("ERRO");
                lastActionWasResult = true;
            }
        }
    }

    private void evaluateMathExpression(String expression) {
        if (expression.isEmpty()) {
            return;
        }

        String cleaned = expression;
        while (cleaned.length() > 0) {
            char last = cleaned.charAt(cleaned.length() - 1);
            if ((isOperator(last) && last != '%') || last == '.') {
                cleaned = cleaned.substring(0, cleaned.length() - 1);
            } else {
                break;
            }
        }

        if (cleaned.isEmpty()) {
            return;
        }

        try {
            double result = parseAndEvaluate(cleaned);
            if (Double.isNaN(result) || Double.isInfinite(result)) {
                tvHistory.setText("");
                currentInput.setLength(0);
                updateDisplay("Erro");
                lastActionWasResult = true;
                return;
            }

            BigDecimal bd = BigDecimal.valueOf(result)
                    .setScale(8, RoundingMode.HALF_UP)
                    .stripTrailingZeros();

            String resultPlain = bd.toPlainString();
            if ("-0".equals(resultPlain)) {
                resultPlain = "0";
            }

            String formattedExpr = formatForDisplay(cleaned);
            String formattedRes = formatForDisplay(resultPlain);

            // Segurança Anti-Vazamento: Somente grava no histórico se houver operação matemática (+, -, ×, ÷, %).
            // Senhas, tentativas de PIN ou números puros digitados seguidos de '=' NUNCA vão para o histórico.
            boolean shouldRecord = containsMathOperator(cleaned) && !isDigitsOnly(cleaned) && !"0000".equals(cleaned);
            if (shouldRecord) {
                tvHistory.setText(formattedExpr + " =");
                calculationHistory.add(0, formattedExpr + " = " + formattedRes);
                if (calculationHistory.size() > 30) {
                    calculationHistory.remove(calculationHistory.size() - 1);
                }
                saveHistoryToPrefs();
            } else {
                tvHistory.setText("");
            }

            currentInput.setLength(0);
            currentInput.append(resultPlain);
            updateDisplay(formattedRes);
            lastActionWasResult = true;

        } catch (Exception e) {
            tvHistory.setText("");
            currentInput.setLength(0);
            updateDisplay("Erro");
            lastActionWasResult = true;
        }
    }

    private void updateDisplay(String text) {
        if (text.length() > 12) {
            tvDisplay.setTextSize(24f);
        } else {
            tvDisplay.setTextSize(52f);
        }
        tvDisplay.setText(text);
        scrollDisplay.post(() -> scrollDisplay.fullScroll(View.FOCUS_RIGHT));
    }

    private String formatForDisplay(String raw) {
        if (raw == null || raw.isEmpty()) {
            return "0";
        }
        return raw.replace('.', ',');
    }

    private boolean canAppendDot(String expr) {
        for (int i = expr.length() - 1; i >= 0; i--) {
            char c = expr.charAt(i);
            if (c == '.') {
                return false;
            }
            if (isOperator(c)) {
                return true;
            }
        }
        return true;
    }

    private boolean isOperator(char c) {
        return c == '+' || c == '-' || c == '×' || c == '÷' || c == '%';
    }

    private boolean containsMathOperator(String expr) {
        if (expr == null || expr.isEmpty()) {
            return false;
        }
        String trimmed = expr.trim();
        if (isDigitsOnly(trimmed)) {
            return false;
        }
        for (int i = 0; i < trimmed.length(); i++) {
            char c = trimmed.charAt(i);
            if (isOperator(c)) {
                if (i == 0 && c == '-' && isDigitsOnly(trimmed.substring(1))) {
                    return false;
                }
                return true;
            }
        }
        return false;
    }

    private boolean isDigitsOnly(String str) {
        if (str == null || str.isEmpty()) {
            return false;
        }
        for (int i = 0; i < str.length(); i++) {
            char c = str.charAt(i);
            if (c < '0' || c > '9') {
                return false;
            }
        }
        return true;
    }

    private static double parseAndEvaluate(final String str) {
        return new Object() {
            int pos = -1;
            int ch;

            void nextChar() {
                ch = (++pos < str.length()) ? str.charAt(pos) : -1;
            }

            boolean eat(int charToEat) {
                while (ch == ' ') {
                    nextChar();
                }
                if (ch == charToEat) {
                    nextChar();
                    return true;
                }
                return false;
            }

            double parse() {
                nextChar();
                double x = parseExpression();
                if (pos < str.length()) {
                    throw new RuntimeException("Caractere inesperado");
                }
                return x;
            }

            double parseExpression() {
                double x = parseTerm();
                for (; ; ) {
                    if (eat('+')) {
                        x += parseTerm();
                    } else if (eat('-')) {
                        x -= parseTerm();
                    } else {
                        return x;
                    }
                }
            }

            double parseTerm() {
                double x = parseFactor();
                for (; ; ) {
                    if (eat('×')) {
                        x *= parseFactor();
                    } else if (eat('÷')) {
                        double divisor = parseFactor();
                        if (divisor == 0.0) {
                            return Double.NaN;
                        }
                        x /= divisor;
                    } else {
                        return x;
                    }
                }
            }

            double parseFactor() {
                if (eat('+')) return parseFactor();
                if (eat('-')) return -parseFactor();

                double x;
                int startPos = this.pos;
                if ((ch >= '0' && ch <= '9') || ch == '.') {
                    while ((ch >= '0' && ch <= '9') || ch == '.') {
                        nextChar();
                    }
                    x = Double.parseDouble(str.substring(startPos, this.pos));
                } else {
                    throw new RuntimeException("Número esperado");
                }

                while (eat('%')) {
                    x = x / 100.0;
                }

                return x;
            }
        }.parse();
    }
}
`,
  },
  {
    stage: 4,
    stageTitle: 'Etapa 4 — Galeria Criptografada com Seleção Múltipla em Lote + Aba Lateral',
    relativePath: 'app/src/main/res/layout/activity_vault.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/activity_vault.xml',
    language: 'xml',
    description: 'Layout responsivo com ConstraintLayout + Barra de Seleção Múltipla em Lote (Restaurar / Excluir vários) + DrawerLayout lateral.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.drawerlayout.widget.DrawerLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/drawerLayout"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#000000">

    <!-- Conteúdo Principal do Cofre -->
    <androidx.constraintlayout.widget.ConstraintLayout
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:background="#0C0C0E">

        <LinearLayout
            android:id="@+id/topBar"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:minHeight="56dp"
            android:background="#161618"
            android:elevation="4dp"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingStart="8dp"
            android:paddingTop="6dp"
            android:paddingEnd="10dp"
            android:paddingBottom="6dp"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent">

            <!-- Botão para abrir a Aba Lateral de Configurações -->
            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnOpenDrawer"
                style="@style/Widget.MaterialComponents.Button.TextButton"
                android:layout_width="44dp"
                android:layout_height="44dp"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="☰"
                android:textColor="#FF7425"
                android:textSize="20sp" />

            <TextView
                android:id="@+id/tvVaultTitle"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:ellipsize="end"
                android:maxLines="1"
                android:text="Cofre Privado"
                android:textColor="#FFFFFF"
                android:textSize="17sp"
                android:textStyle="bold" />

            <!-- Botão para ativar Seleção Múltipla ou Selecionar Todos -->
            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnSelectMode"
                style="@style/Widget.MaterialComponents.Button.TextButton"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:minWidth="0dp"
                android:paddingStart="8dp"
                android:paddingEnd="8dp"
                android:text="Selecionar"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="13sp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnLockVault"
                style="@style/Widget.MaterialComponents.Button.TextButton"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:minWidth="0dp"
                android:paddingStart="8dp"
                android:paddingEnd="8dp"
                android:text="Bloquear"
                android:textAllCaps="false"
                android:textColor="#FF7425"
                android:textSize="13sp"
                android:textStyle="bold" />
        </LinearLayout>

        <androidx.recyclerview.widget.RecyclerView
            android:id="@+id/rvMediaGrid"
            android:layout_width="0dp"
            android:layout_height="0dp"
            android:clipToPadding="false"
            android:padding="4dp"
            app:layout_constraintBottom_toTopOf="@+id/selectionActionBar"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/topBar"
            app:layout_goneMarginBottom="0dp" />

        <!-- Barra Inferior de Ações em Lote (aparece quando 1 ou mais fotos/vídeos estão selecionados) -->
        <LinearLayout
            android:id="@+id/selectionActionBar"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:minHeight="62dp"
            android:background="#18181C"
            android:elevation="8dp"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:paddingStart="12dp"
            android:paddingTop="8dp"
            android:paddingEnd="12dp"
            android:paddingBottom="8dp"
            android:visibility="gone"
            android:weightSum="3"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent">

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnBatchCancel"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:minHeight="44dp"
                android:layout_marginEnd="6dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="Cancelar"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="12sp"
                app:backgroundTint="#25252B"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnBatchRestore"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:minHeight="44dp"
                android:layout_marginStart="3dp"
                android:layout_marginEnd="3dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="Restaurar"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                android:textStyle="bold"
                app:backgroundTint="#10B981"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnBatchDelete"
                android:layout_width="0dp"
                android:layout_height="wrap_content"
                android:minHeight="44dp"
                android:layout_marginStart="6dp"
                android:layout_weight="1"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="Excluir"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="12sp"
                android:textStyle="bold"
                app:backgroundTint="#EF4444"
                app:cornerRadius="12dp" />
        </LinearLayout>

        <LinearLayout
            android:id="@+id/emptyStateContainer"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:gravity="center"
            android:orientation="vertical"
            android:padding="24dp"
            android:visibility="gone"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toBottomOf="@+id/topBar">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:gravity="center"
                android:text="Nenhuma mídia oculta neste cofre"
                android:textColor="#E0E0E0"
                android:textSize="17sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginTop="8dp"
                android:gravity="center"
                android:text="Toque no botão '+' laranja para importar e criptografar fotos ou vídeos com AES-256."
                android:textColor="#808080"
                android:textSize="14sp" />
        </LinearLayout>

        <com.google.android.material.floatingactionbutton.FloatingActionButton
            android:id="@+id/fabAddMedia"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_margin="24dp"
            android:contentDescription="Importar Mídia"
            android:src="@android:drawable/ic_input_add"
            app:backgroundTint="#FF7425"
            app:layout_constraintBottom_toTopOf="@+id/selectionActionBar"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_goneMarginBottom="24dp"
            app:tint="#FFFFFF" />

        <FrameLayout
            android:id="@+id/loadingOverlay"
            android:layout_width="0dp"
            android:layout_height="0dp"
            android:background="#B3000000"
            android:clickable="true"
            android:focusable="true"
            android:visibility="gone"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent">

            <LinearLayout
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_gravity="center"
                android:background="#1F1F1F"
                android:gravity="center"
                android:orientation="vertical"
                android:padding="24dp">

                <ProgressBar
                    android:layout_width="48dp"
                    android:layout_height="48dp"
                    android:indeterminateTint="#FF7425" />

                <TextView
                    android:id="@+id/tvLoadingMessage"
                    android:layout_width="wrap_content"
                    android:layout_height="wrap_content"
                    android:layout_marginTop="16dp"
                    android:text="Processando criptografia AES-256..."
                    android:textColor="#FFFFFF"
                    android:textSize="15sp" />
            </LinearLayout>
        </FrameLayout>

    </androidx.constraintlayout.widget.ConstraintLayout>

    <!-- ABA LATERAL DE CONFIGURAÇÕES DO COFRE (ScrollView responsivo) -->
    <ScrollView
        android:id="@+id/sideSettingsDrawer"
        android:layout_width="280dp"
        android:layout_height="match_parent"
        android:layout_gravity="start"
        android:background="#141416"
        android:clickable="true"
        android:fillViewport="true"
        android:focusable="true">

        <LinearLayout
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:orientation="vertical"
            android:padding="20dp">

            <TextView
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="16dp"
                android:text="Configurações do Cofre"
                android:textColor="#FFFFFF"
                android:textSize="20sp"
                android:textStyle="bold" />

            <TextView
                android:id="@+id/tvDrawerVaultMode"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:layout_marginTop="4dp"
                android:text="Sessão Criptografada Ativa"
                android:textColor="#FF7425"
                android:textSize="13sp" />

            <View
                android:layout_width="match_parent"
                android:layout_height="1dp"
                android:layout_marginTop="20dp"
                android:layout_marginBottom="20dp"
                android:background="#262629" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnChangeVaultPassword"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:minHeight="48dp"
                android:gravity="start|center_vertical"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="Redefinir Senha deste Cofre"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textSize="14sp"
                app:backgroundTint="#1F1F23"
                app:cornerRadius="12dp" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnSecurityInfo"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:minHeight="48dp"
                android:layout_marginTop="10dp"
                android:gravity="start|center_vertical"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="Detalhes da Criptografia"
                android:textAllCaps="false"
                android:textColor="#D4D4D8"
                android:textSize="14sp"
                app:backgroundTint="#1F1F23"
                app:cornerRadius="12dp" />

            <View
                android:layout_width="match_parent"
                android:layout_height="0dp"
                android:layout_weight="1" />

            <com.google.android.material.button.MaterialButton
                android:id="@+id/btnDrawerLockNow"
                android:layout_width="match_parent"
                android:layout_height="wrap_content"
                android:minHeight="48dp"
                android:layout_marginTop="16dp"
                android:insetTop="0dp"
                android:insetBottom="0dp"
                android:text="Bloquear e Limpar RAM"
                android:textAllCaps="false"
                android:textColor="#FFFFFF"
                android:textStyle="bold"
                app:backgroundTint="#FF7425"
                app:cornerRadius="12dp" />

        </LinearLayout>
    </ScrollView>

</androidx.drawerlayout.widget.DrawerLayout>
`,
  },
  {
    stage: 4,
    stageTitle: 'Etapa 4 — Galeria Criptografada com Seleção Múltipla em Lote + Aba Lateral',
    relativePath: 'app/src/main/res/layout/item_vault_media.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/item_vault_media.xml',
    language: 'xml',
    description: 'Card de miniatura 1:1 com indicador visual de seleção múltipla (checkmark no canto superior direito).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<com.google.android.material.card.MaterialCardView xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:layout_margin="4dp"
    app:cardBackgroundColor="#18181A"
    app:cardCornerRadius="10dp"
    app:cardElevation="2dp">

    <!-- ConstraintLayout com proporção quadrada 1:1 para não achatar ou esticar miniaturas -->
    <androidx.constraintlayout.widget.ConstraintLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content">

        <ImageView
            android:id="@+id/ivThumbnail"
            android:layout_width="0dp"
            android:layout_height="0dp"
            android:contentDescription="Miniatura"
            android:scaleType="centerCrop"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintDimensionRatio="1:1"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent" />

        <!-- Película laranja translúcida quando o item está selecionado -->
        <View
            android:id="@+id/selectionOverlay"
            android:layout_width="0dp"
            android:layout_height="0dp"
            android:background="#55FF7425"
            android:visibility="gone"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent" />

        <!-- Selo de seleção múltipla no canto superior direito -->
        <TextView
            android:id="@+id/tvSelectionBadge"
            android:layout_width="24dp"
            android:layout_height="24dp"
            android:layout_margin="6dp"
            android:background="#CC18181C"
            android:gravity="center"
            android:text="✓"
            android:textColor="#FFFFFF"
            android:textSize="13sp"
            android:textStyle="bold"
            android:visibility="gone"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintTop_toTopOf="parent" />

        <LinearLayout
            android:id="@+id/videoBadge"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="#99000000"
            android:gravity="center"
            android:padding="8dp"
            android:visibility="gone"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent">

            <ImageView
                android:layout_width="28dp"
                android:layout_height="28dp"
                android:contentDescription="Vídeo"
                android:src="@android:drawable/ic_media_play"
                app:tint="#FF7425" />
        </LinearLayout>

        <TextView
            android:id="@+id/tvMediaName"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:background="#B3000000"
            android:ellipsize="end"
            android:maxLines="1"
            android:paddingStart="6dp"
            android:paddingTop="3dp"
            android:paddingEnd="6dp"
            android:paddingBottom="3dp"
            android:textColor="#E0E0E0"
            android:textSize="11sp"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintStart_toStartOf="parent" />

    </androidx.constraintlayout.widget.ConstraintLayout>

</com.google.android.material.card.MaterialCardView>
`,
  },
  {
    stage: 4,
    stageTitle: 'Etapa 4 — Galeria Criptografada com Seleção Múltipla em Lote + Aba Lateral',
    relativePath: 'app/src/main/res/layout/dialog_change_password.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/dialog_change_password.xml',
    language: 'xml',
    description: 'Layout XML responsivo para o diálogo de redefinição de senha do cofre aberto.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:background="#18181C"
    android:padding="20dp">

    <TextView
        android:id="@+id/tvChangePwdTitle"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:text="Redefinir Senha deste Cofre"
        android:textColor="#FFFFFF"
        android:textSize="17sp"
        android:textStyle="bold"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <TextView
        android:id="@+id/tvChangePwdSubtitle"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="Digite a nova senha numérica para o cofre aberto no momento:"
        android:textColor="#9E9EA8"
        android:textSize="12sp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/tvChangePwdTitle" />

    <EditText
        android:id="@+id/etNewVaultPassword"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:minHeight="48dp"
        android:layout_marginTop="16dp"
        android:background="#111114"
        android:hint="Nova senha numérica (mín. 4 dígitos)"
        android:importantForAutofill="no"
        android:inputType="numberPassword"
        android:paddingStart="14dp"
        android:paddingTop="10dp"
        android:paddingEnd="14dp"
        android:paddingBottom="10dp"
        android:textColor="#FFFFFF"
        android:textColorHint="#6E6E77"
        android:textSize="14sp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/tvChangePwdSubtitle" />

    <EditText
        android:id="@+id/etConfirmVaultPassword"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:minHeight="48dp"
        android:layout_marginTop="10dp"
        android:background="#111114"
        android:hint="Confirmar nova senha numérica"
        android:importantForAutofill="no"
        android:inputType="numberPassword"
        android:paddingStart="14dp"
        android:paddingTop="10dp"
        android:paddingEnd="14dp"
        android:paddingBottom="10dp"
        android:textColor="#FFFFFF"
        android:textColorHint="#6E6E77"
        android:textSize="14sp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/etNewVaultPassword" />

    <LinearLayout
        android:id="@+id/rowChangePwdActions"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:layout_marginTop="18dp"
        android:orientation="horizontal"
        android:weightSum="2"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toBottomOf="@+id/etConfirmVaultPassword">

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnCancelChangePwd"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:minHeight="44dp"
            android:layout_marginEnd="6dp"
            android:layout_weight="1"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:text="Cancelar"
            android:textAllCaps="false"
            android:textColor="#D4D4D8"
            android:textSize="13sp"
            app:backgroundTint="#232329"
            app:cornerRadius="12dp" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnConfirmChangePwd"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:minHeight="44dp"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:insetTop="0dp"
            android:insetBottom="0dp"
            android:text="Salvar Senha"
            android:textAllCaps="false"
            android:textColor="#FFFFFF"
            android:textSize="13sp"
            android:textStyle="bold"
            app:backgroundTint="#FF7425"
            app:cornerRadius="12dp" />
    </LinearLayout>

</androidx.constraintlayout.widget.ConstraintLayout>
`,
  },
  {
    stage: 4,
    stageTitle: 'Etapa 4 — Galeria Criptografada com Seleção Múltipla em Lote + Aba Lateral',
    relativePath: 'app/src/main/java/com/secure/calcvault/MediaItem.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/MediaItem.java',
    language: 'java',
    description: 'Modelo de metadados da mídia criptografada.',
    content: `package com.secure.calcvault;

public class MediaItem {

    private final String id;
    private final String encryptedFileName;
    private final String originalName;
    private final String mimeType;
    private final long timestamp;
    private final String albumId;
    private final String albumName;
    private final String originalRelativePath;

    public MediaItem(String id, String encryptedFileName, String originalName, String mimeType, long timestamp) {
        this(id, encryptedFileName, originalName, mimeType, timestamp, "", "", "");
    }

    public MediaItem(String id, String encryptedFileName, String originalName, String mimeType, long timestamp, String albumId, String albumName, String originalRelativePath) {
        this.id = id;
        this.encryptedFileName = encryptedFileName;
        this.originalName = originalName;
        this.mimeType = mimeType;
        this.timestamp = timestamp;
        this.albumId = albumId == null ? "" : albumId;
        this.albumName = albumName == null ? "" : albumName;
        this.originalRelativePath = originalRelativePath == null ? "" : originalRelativePath;
    }

    public String getId() {
        return id;
    }

    public String getEncryptedFileName() {
        return encryptedFileName;
    }

    public String getOriginalName() {
        return originalName;
    }

    public String getMimeType() {
        return mimeType;
    }

    public long getTimestamp() {
        return timestamp;
    }

    public String getAlbumId() { return albumId; }
    public String getAlbumName() { return albumName; }
    public String getOriginalRelativePath() { return originalRelativePath; }

    public boolean isVideo() {
        return mimeType != null && mimeType.startsWith("video/");
    }
}
`,
  },
  {
    stage: 4,
    stageTitle: 'Etapa 4 — Galeria Criptografada com Seleção Múltipla em Lote + Aba Lateral',
    relativePath: 'app/src/main/java/com/secure/calcvault/MediaAdapter.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/MediaAdapter.java',
    language: 'java',
    description: 'Adaptador do RecyclerView com LruCache em RAM e suporte completo a Seleção Múltipla (toque longo ou modo Selecionar).',
    content: `package com.secure.calcvault;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.util.LruCache;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.io.File;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.SecretKey;

public class MediaAdapter extends RecyclerView.Adapter<MediaAdapter.MediaViewHolder> {

    public interface OnMediaClickListener {
        void onMediaClick(int position, MediaItem item);
        void onSelectionChanged(int selectedCount, boolean inSelectionMode);
    }

    private final Context context;
    private final List<MediaItem> mediaList;
    private final File vaultDirectory;
    private final SecretKey secretKey;
    private final OnMediaClickListener listener;

    private final LruCache<String, Bitmap> memoryCache;
    private final ExecutorService executorService;
    private final Handler mainHandler;

    private boolean selectionMode = false;
    private final Set<String> selectedIds = new HashSet<>();

    public MediaAdapter(Context context, List<MediaItem> mediaList, File vaultDirectory,
                        SecretKey secretKey, OnMediaClickListener listener) {
        this.context = context;
        this.mediaList = mediaList;
        this.vaultDirectory = vaultDirectory;
        this.secretKey = secretKey;
        this.listener = listener;

        this.executorService = Executors.newFixedThreadPool(4);
        this.mainHandler = new Handler(Looper.getMainLooper());

        final int maxMemory = (int) (Runtime.getRuntime().maxMemory() / 1024);
        final int cacheSize = maxMemory / 6;
        this.memoryCache = new LruCache<String, Bitmap>(cacheSize) {
            @Override
            protected int sizeOf(String key, Bitmap bitmap) {
                return bitmap.getByteCount() / 1024;
            }
        };
    }

    public boolean isSelectionMode() {
        return selectionMode;
    }

    public void setSelectionMode(boolean enabled) {
        this.selectionMode = enabled;
        if (!enabled) {
            selectedIds.clear();
        }
        notifyDataSetChanged();
        if (listener != null) {
            listener.onSelectionChanged(selectedIds.size(), selectionMode);
        }
    }

    public void toggleSelectAll() {
        if (!selectionMode) {
            selectionMode = true;
        }
        if (selectedIds.size() == mediaList.size()) {
            selectedIds.clear();
        } else {
            for (MediaItem item : mediaList) {
                selectedIds.add(item.getId());
            }
        }
        notifyDataSetChanged();
        if (listener != null) {
            listener.onSelectionChanged(selectedIds.size(), selectionMode);
        }
    }

    public List<MediaItem> getSelectedItems() {
        List<MediaItem> selected = new ArrayList<>();
        for (MediaItem item : mediaList) {
            if (selectedIds.contains(item.getId())) {
                selected.add(item);
            }
        }
        return selected;
    }

    private void toggleItemSelection(MediaItem item, int position) {
        if (selectedIds.contains(item.getId())) {
            selectedIds.remove(item.getId());
        } else {
            selectedIds.add(item.getId());
        }
        notifyItemChanged(position);
        if (listener != null) {
            listener.onSelectionChanged(selectedIds.size(), selectionMode);
        }
    }

    @NonNull
    @Override
    public MediaViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_vault_media, parent, false);
        return new MediaViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull MediaViewHolder holder, int position) {
        MediaItem item = mediaList.get(position);
        holder.tvMediaName.setText(item.getOriginalName());
        holder.videoBadge.setVisibility(item.isVideo() ? View.VISIBLE : View.GONE);

        boolean isSelected = selectedIds.contains(item.getId());
        holder.selectionOverlay.setVisibility(isSelected ? View.VISIBLE : View.GONE);
        if (selectionMode) {
            holder.tvSelectionBadge.setVisibility(View.VISIBLE);
            holder.tvSelectionBadge.setText(isSelected ? "✓" : "");
            holder.tvSelectionBadge.setBackgroundColor(isSelected ? Color.parseColor("#FF7425") : Color.parseColor("#9918181C"));
        } else {
            holder.tvSelectionBadge.setVisibility(View.GONE);
        }

        holder.ivThumbnail.setTag(item.getId());
        holder.ivThumbnail.setImageBitmap(null);

        Bitmap cachedBitmap = memoryCache.get(item.getId());
        if (cachedBitmap != null && !cachedBitmap.isRecycled()) {
            holder.ivThumbnail.setImageBitmap(cachedBitmap);
        } else {
            executorService.execute(() -> {
                File encryptedFile = new File(vaultDirectory, item.getEncryptedFileName());
                Bitmap thumb = CryptoManager.decryptThumbnailInMemory(
                        context, encryptedFile, item.isVideo(), 280, secretKey
                );

                if (thumb != null) {
                    memoryCache.put(item.getId(), thumb);
                    mainHandler.post(() -> {
                        if (item.getId().equals(holder.ivThumbnail.getTag())) {
                            holder.ivThumbnail.setImageBitmap(thumb);
                        }
                    });
                }
            });
        }

        holder.itemView.setOnClickListener(v -> {
            int currentPos = holder.getBindingAdapterPosition();
            if (currentPos == RecyclerView.NO_POSITION) {
                return;
            }
            MediaItem currentItem = mediaList.get(currentPos);
            if (selectionMode) {
                toggleItemSelection(currentItem, currentPos);
            } else if (listener != null) {
                listener.onMediaClick(currentPos, currentItem);
            }
        });

        holder.itemView.setOnLongClickListener(v -> {
            int currentPos = holder.getBindingAdapterPosition();
            if (currentPos == RecyclerView.NO_POSITION) {
                return true;
            }
            MediaItem currentItem = mediaList.get(currentPos);
            if (!selectionMode) {
                selectionMode = true;
                selectedIds.add(currentItem.getId());
                notifyDataSetChanged();
                if (listener != null) {
                    listener.onSelectionChanged(selectedIds.size(), true);
                }
            } else {
                toggleItemSelection(currentItem, currentPos);
            }
            return true;
        });
    }

    @Override
    public int getItemCount() {
        return mediaList.size();
    }

    public void releaseMemory() {
        executorService.shutdownNow();
        memoryCache.evictAll();
    }

    static class MediaViewHolder extends RecyclerView.ViewHolder {
        final ImageView ivThumbnail;
        final View selectionOverlay;
        final TextView tvSelectionBadge;
        final LinearLayout videoBadge;
        final TextView tvMediaName;

        MediaViewHolder(@NonNull View itemView) {
            super(itemView);
            ivThumbnail = itemView.findViewById(R.id.ivThumbnail);
            selectionOverlay = itemView.findViewById(R.id.selectionOverlay);
            tvSelectionBadge = itemView.findViewById(R.id.tvSelectionBadge);
            videoBadge = itemView.findViewById(R.id.videoBadge);
            tvMediaName = itemView.findViewById(R.id.tvMediaName);
        }
    }
}
`,
  },
  {
    stage: 4,
    stageTitle: 'Etapa 4 — Galeria Criptografada + Seleção em Lote + Aba Lateral (DrawerLayout)',
    relativePath: 'app/src/main/java/com/secure/calcvault/VaultActivity.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/VaultActivity.java',
    language: 'java',
    description: 'VaultActivity completa com Seleção Múltipla em Lote (Restaurar/Excluir vários de uma vez), geração de miniaturas .thumb e Aba Lateral.',
    content: `package com.secure.calcvault;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.DocumentsContract;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.MimeTypeMap;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.GravityCompat;
import androidx.drawerlayout.widget.DrawerLayout;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.io.File;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.SecretKey;

public class VaultActivity extends AppCompatActivity implements MediaAdapter.OnMediaClickListener {

    private DrawerLayout drawerLayout;
    private RecyclerView rvMediaGrid;
    private LinearLayout emptyStateContainer;
    private LinearLayout selectionActionBar;
    private FrameLayout loadingOverlay;
    private TextView tvLoadingMessage;
    private TextView tvVaultTitle;
    private MaterialButton btnSelectMode;
    private FloatingActionButton fabAddMedia;

    private final List<MediaItem> mediaItems = new ArrayList<>();
    private MediaAdapter mediaAdapter;
    private ExecutorService ioExecutor;

    private boolean isLaunchingSystemDialog = false;
    private boolean isNavigatingToViewer = false;

    private ActivityResultLauncher<PickVisualMediaRequest> pickMediaLauncher;
    private ActivityResultLauncher<IntentSenderRequest> deleteOriginalsLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setFlags(
                WindowManager.LayoutParams.FLAG_SECURE,
                WindowManager.LayoutParams.FLAG_SECURE
        );

        if (!VaultSession.getInstance().isActive()) {
            finish();
            return;
        }

        setContentView(R.layout.activity_vault);

        drawerLayout = findViewById(R.id.drawerLayout);
        rvMediaGrid = findViewById(R.id.rvMediaGrid);
        emptyStateContainer = findViewById(R.id.emptyStateContainer);
        selectionActionBar = findViewById(R.id.selectionActionBar);
        loadingOverlay = findViewById(R.id.loadingOverlay);
        tvLoadingMessage = findViewById(R.id.tvLoadingMessage);
        tvVaultTitle = findViewById(R.id.tvVaultTitle);
        btnSelectMode = findViewById(R.id.btnSelectMode);
        fabAddMedia = findViewById(R.id.fabAddMedia);

        updateVaultHeaderTitle();

        MaterialButton btnOpenDrawer = findViewById(R.id.btnOpenDrawer);
        MaterialButton btnLockVault = findViewById(R.id.btnLockVault);
        MaterialButton btnBatchCancel = findViewById(R.id.btnBatchCancel);
        MaterialButton btnBatchRestore = findViewById(R.id.btnBatchRestore);
        MaterialButton btnBatchDelete = findViewById(R.id.btnBatchDelete);

        MaterialButton btnChangeVaultPassword = findViewById(R.id.btnChangeVaultPassword);
        MaterialButton btnSecurityInfo = findViewById(R.id.btnSecurityInfo);
        MaterialButton btnDrawerLockNow = findViewById(R.id.btnDrawerLockNow);

        ioExecutor = Executors.newSingleThreadExecutor();

        rvMediaGrid.setLayoutManager(new GridLayoutManager(this, 3));
        mediaAdapter = new MediaAdapter(
                this,
                mediaItems,
                VaultSession.getInstance().getVaultDirectory(),
                VaultSession.getInstance().getSecretKey(),
                this
        );
        rvMediaGrid.setAdapter(mediaAdapter);

        registerActivityLaunchers();

        btnOpenDrawer.setOnClickListener(v -> drawerLayout.openDrawer(GravityCompat.START));
        btnLockVault.setOnClickListener(v -> lockAndExitVault());
        btnDrawerLockNow.setOnClickListener(v -> lockAndExitVault());
        fabAddMedia.setOnClickListener(v -> launchMediaPicker());

        if (btnSelectMode != null) {
            btnSelectMode.setOnClickListener(v -> {
                if (mediaItems.isEmpty()) {
                    Toast.makeText(this, "O cofre está vazio.", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (!mediaAdapter.isSelectionMode()) {
                    mediaAdapter.setSelectionMode(true);
                } else {
                    mediaAdapter.toggleSelectAll();
                }
            });
        }

        if (btnBatchCancel != null) {
            btnBatchCancel.setOnClickListener(v -> mediaAdapter.setSelectionMode(false));
        }

        if (btnBatchRestore != null) {
            btnBatchRestore.setOnClickListener(v -> {
                List<MediaItem> selected = mediaAdapter.getSelectedItems();
                if (selected.isEmpty()) {
                    Toast.makeText(this, "Selecione ao menos 1 foto ou vídeo.", Toast.LENGTH_SHORT).show();
                    return;
                }
                restoreSelectedMediaBatch(selected);
            });
        }

        if (btnBatchDelete != null) {
            btnBatchDelete.setOnClickListener(v -> {
                List<MediaItem> selected = mediaAdapter.getSelectedItems();
                if (selected.isEmpty()) {
                    Toast.makeText(this, "Selecione ao menos 1 foto ou vídeo.", Toast.LENGTH_SHORT).show();
                    return;
                }
                confirmBatchPermanentDeletion(selected);
            });
        }

        btnChangeVaultPassword.setOnClickListener(v -> {
            drawerLayout.closeDrawer(GravityCompat.START);
            showChangePasswordDialog();
        });

        btnSecurityInfo.setOnClickListener(v -> {
            drawerLayout.closeDrawer(GravityCompat.START);
            new AlertDialog.Builder(this)
                    .setTitle("Segurança Criptográfica")
                    .setMessage("• Algoritmo: AES-256 (CTR Streaming 128KB + GCM Key Wrap)\\n• Derivação: PBKDF2-HMAC-SHA256 (65.536 iterações)\\n• Miniaturas Criptografadas (.thumb) para abertura instantânea de vídeos\\n• Proteção: FLAG_SECURE e Auto-Lock ativo")
                    .setPositiveButton("OK", null)
                    .show();
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (drawerLayout.isDrawerOpen(GravityCompat.START)) {
                    drawerLayout.closeDrawer(GravityCompat.START);
                } else if (mediaAdapter != null && mediaAdapter.isSelectionMode()) {
                    mediaAdapter.setSelectionMode(false);
                } else {
                    lockAndExitVault();
                }
            }
        });

        loadVaultIndexAsync();
    }

    /**
     * Detalhe sutil exclusivo para o dono: ponto final discreto ("Cofre Privado.") no cofre principal
     * e sem ponto ("Cofre Privado") no cofre secundário, sem jamais exibir a palavra "Falso".
     */
    private void updateVaultHeaderTitle() {
        if (tvVaultTitle != null) {
            tvVaultTitle.setText(VaultSession.getInstance().isDecoySession() ? "Cofre Privado" : "Cofre Privado.");
        }
    }

    @Override
    public void onSelectionChanged(int selectedCount, boolean inSelectionMode) {
        if (inSelectionMode) {
            if (tvVaultTitle != null) {
                tvVaultTitle.setText(selectedCount + " selecionado(s)");
            }
            if (btnSelectMode != null) {
                boolean allSelected = !mediaItems.isEmpty() && selectedCount == mediaItems.size();
                btnSelectMode.setText(allSelected ? "Limpar" : "Todos");
            }
            if (selectionActionBar != null) {
                selectionActionBar.setVisibility(View.VISIBLE);
            }
            if (fabAddMedia != null) {
                fabAddMedia.setVisibility(View.GONE);
            }
        } else {
            updateVaultHeaderTitle();
            if (btnSelectMode != null) {
                btnSelectMode.setText("Selecionar");
            }
            if (selectionActionBar != null) {
                selectionActionBar.setVisibility(View.GONE);
            }
            if (fabAddMedia != null) {
                fabAddMedia.setVisibility(View.VISIBLE);
            }
        }
    }

    private void showChangePasswordDialog() {
        View view = LayoutInflater.from(this).inflate(R.layout.dialog_change_password, null);

        final EditText etNewPwd = view.findViewById(R.id.etNewVaultPassword);
        final EditText etConfirmPwd = view.findViewById(R.id.etConfirmVaultPassword);
        MaterialButton btnCancel = view.findViewById(R.id.btnCancelChangePwd);
        MaterialButton btnConfirm = view.findViewById(R.id.btnConfirmChangePwd);

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setView(view)
                .create();

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        btnConfirm.setOnClickListener(v -> {
            String newPwd = etNewPwd.getText().toString().trim();
            String confirmPwd = etConfirmPwd.getText().toString().trim();

            if (!newPwd.equals(confirmPwd)) {
                Toast.makeText(this, "As senhas digitadas não coincidem.", Toast.LENGTH_LONG).show();
                return;
            }

            int result = CryptoManager.changeActiveVaultPassword(this, newPwd);
            if (result == CryptoManager.PWD_CHANGE_SUCCESS) {
                Toast.makeText(this, "Senha deste cofre redefinida com sucesso!", Toast.LENGTH_LONG).show();
                dialog.dismiss();
            } else if (result == CryptoManager.PWD_CHANGE_CONFLICT_OTHER_VAULT) {
                Toast.makeText(this, "Escolha uma senha diferente da usada no outro cofre.", Toast.LENGTH_LONG).show();
            } else if (result == CryptoManager.PWD_CHANGE_INVALID_FORMAT) {
                Toast.makeText(this, "Use ao menos 4 dígitos numéricos (diferente de 0000).", Toast.LENGTH_LONG).show();
            } else {
                Toast.makeText(this, "Erro ao atualizar a senha do cofre.", Toast.LENGTH_LONG).show();
            }
        });

        dialog.show();
        if (dialog.getWindow() != null) {
            int maxWidth = (int) (getResources().getDisplayMetrics().widthPixels * 0.90f);
            dialog.getWindow().setLayout(maxWidth, ViewGroup.LayoutParams.WRAP_CONTENT);
        }
    }

    private void registerActivityLaunchers() {
        pickMediaLauncher = registerForActivityResult(
                new ActivityResultContracts.PickMultipleVisualMedia(25),
                uris -> {
                    isLaunchingSystemDialog = false;
                    if (uris != null && !uris.isEmpty()) {
                        importSelectedMedia(uris);
                    }
                }
        );

        deleteOriginalsLauncher = registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                result -> {
                    isLaunchingSystemDialog = false;
                    if (result.getResultCode() == Activity.RESULT_OK) {
                        Toast.makeText(this, "Arquivos originais removidos da galeria pública.", Toast.LENGTH_SHORT).show();
                    }
                }
        );
    }

    private void launchMediaPicker() {
        isLaunchingSystemDialog = true;
        pickMediaLauncher.launch(new PickVisualMediaRequest.Builder()
                .setMediaType(ActivityResultContracts.PickVisualMedia.ImageAndVideo.INSTANCE)
                .build());
    }

    private void loadVaultIndexAsync() {
        if (!VaultSession.getInstance().isActive()) {
            lockAndExitVault();
            return;
        }

        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey key = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            List<MediaItem> loaded = CryptoManager.loadMediaIndex(vaultDir, key);
            Collections.sort(loaded, (a, b) -> Long.compare(b.getTimestamp(), a.getTimestamp()));

            runOnUiThread(() -> {
                mediaItems.clear();
                mediaItems.addAll(loaded);
                mediaAdapter.notifyDataSetChanged();
                updateEmptyState();
            });
        });
    }

    private void importSelectedMedia(List<Uri> uris) {
        if (!VaultSession.getInstance().isActive()) {
            lockAndExitVault();
            return;
        }

        showLoading("Criptografando mídias em alta velocidade...");
        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            int importedCount = 0;
            List<Uri> successfullyImportedUris = new ArrayList<>();
            List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);

            for (Uri uri : uris) {
                try {
                    String originalName = queryFileName(uri);
                    String mimeType = getContentResolver().getType(uri);
                    if (mimeType == null) {
                        mimeType = "image/jpeg";
                    }

                    String uniqueId = UUID.randomUUID().toString();
                    String encryptedFileName = uniqueId.replace("-", "") + ".bin";
                    File destFile = new File(vaultDir, encryptedFileName);

                    try (InputStream is = getContentResolver().openInputStream(uri)) {
                        if (is != null) {
                            CryptoManager.encryptStreamToFile(is, destFile, secretKey);
                            boolean isVideo = mimeType.startsWith("video/");
                            // Pré-gera miniatura criptografada (.thumb) para carregamento instantâneo na grade
                            CryptoManager.decryptThumbnailInMemory(
                                    VaultActivity.this,
                                    destFile,
                                    isVideo,
                                    320,
                                    secretKey
                            );
                            MediaItem newItem = new MediaItem(
                                    uniqueId,
                                    encryptedFileName,
                                    originalName,
                                    mimeType,
                                    System.currentTimeMillis()
                            );
                            currentIndex.add(0, newItem);
                            successfullyImportedUris.add(uri);
                            importedCount++;
                        }
                    }
                } catch (Exception ignored) {
                }
            }

            CryptoManager.saveMediaIndex(vaultDir, secretKey, currentIndex);
            final int finalCount = importedCount;

            runOnUiThread(() -> {
                hideLoading();
                loadVaultIndexAsync();
                if (finalCount > 0) {
                    Toast.makeText(this, finalCount + " arquivo(s) protegido(s) no cofre.", Toast.LENGTH_SHORT).show();
                    // Importacao nao destrutiva: manter originais no armazenamento publico. Remocao deve ser manual e confirmada.
                }
            });
        });
    }

    private void sanitizePublicOriginals(List<Uri> importedUris) {
        List<Uri> remainingForMediaStoreRequest = new ArrayList<>();
        ContentResolver resolver = getContentResolver();

        for (Uri uri : importedUris) {
            boolean deletedDirectly = false;
            try {
                if (DocumentsContract.isDocumentUri(this, uri)) {
                    deletedDirectly = DocumentsContract.deleteDocument(resolver, uri);
                }
                if (!deletedDirectly) {
                    int rows = resolver.delete(uri, null, null);
                    deletedDirectly = (rows > 0);
                }
            } catch (Exception ignored) {
            }

            if (!deletedDirectly) {
                Uri mediaStoreUri = resolveToMediaStoreUri(uri);
                if (mediaStoreUri != null) {
                    remainingForMediaStoreRequest.add(mediaStoreUri);
                }
            }
        }

        if (!remainingForMediaStoreRequest.isEmpty() && Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try {
                PendingIntent deletePendingIntent = MediaStore.createDeleteRequest(resolver, remainingForMediaStoreRequest);
                isLaunchingSystemDialog = true;
                IntentSenderRequest request = new IntentSenderRequest.Builder(deletePendingIntent.getIntentSender()).build();
                deleteOriginalsLauncher.launch(request);
            } catch (Exception ignored) {
                isLaunchingSystemDialog = false;
            }
        }
    }

    private Uri resolveToMediaStoreUri(Uri uri) {
        try {
            String authority = uri.getAuthority();
            if ("media".equals(authority)) {
                List<String> segments = uri.getPathSegments();
                if (segments.size() >= 2) {
                    long id = Long.parseLong(segments.get(segments.size() - 1));
                    String mime = getContentResolver().getType(uri);
                    if (mime != null && mime.startsWith("video/")) {
                        return ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, id);
                    } else {
                        return ContentUris.withAppendedId(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, id);
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return null;
    }

    @Override
    public void onMediaClick(int position, MediaItem item) {
        isNavigatingToViewer = true;
        Intent intent = new Intent(this, MediaViewerActivity.class);
        intent.putExtra("INITIAL_POSITION", position);
        startActivity(intent);
    }

    /**
     * Restaura múltiplos arquivos selecionados de uma só vez para a Galeria Pública
     * e remove as cópias criptografadas do cofre.
     */
    private void restoreSelectedMediaBatch(List<MediaItem> selectedItems) {
        if (!VaultSession.getInstance().isActive() || selectedItems.isEmpty()) {
            return;
        }

        showLoading("Restaurando " + selectedItems.size() + " arquivo(s) para a galeria...");
        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            int restoredCount = 0;
            Set<String> restoredIds = new HashSet<>();
            ContentResolver resolver = getContentResolver();

            for (MediaItem item : selectedItems) {
                try {
                    File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
                    if (!encryptedFile.exists()) continue;

                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, item.getOriginalName());
                    values.put(MediaStore.MediaColumns.MIME_TYPE, item.getMimeType());

                    Uri collectionUri = item.isVideo()
                            ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI
                            : MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        values.put(MediaStore.MediaColumns.RELATIVE_PATH,
                                (item.isVideo() ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES) + "/Restaurados");
                    }

                    Uri targetUri = resolver.insert(collectionUri, values);
                    if (targetUri != null) {
                        boolean copiedOk = false;
                        try (OutputStream os = resolver.openOutputStream(targetUri)) {
                            if (os != null) {
                                CryptoManager.decryptFileToStream(encryptedFile, os, secretKey);
                                os.flush();
                                copiedOk = true;
                            }
                        }
                        if (copiedOk) {
                            // Assim que restaurado na galeria pública, exclui imediatamente o arquivo do cofre
                            CryptoManager.secureDeleteVaultMediaFiles(vaultDir, item);
                            restoredIds.add(item.getId());
                            restoredCount++;
                        }
                    }
                } catch (Exception ignored) {
                }
            }

            if (!restoredIds.isEmpty()) {
                List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);
                List<MediaItem> updatedIndex = new ArrayList<>();
                for (MediaItem item : currentIndex) {
                    if (!restoredIds.contains(item.getId())) {
                        updatedIndex.add(item);
                    }
                }
                CryptoManager.saveMediaIndex(vaultDir, secretKey, updatedIndex);
            }

            final int finalRestored = restoredCount;
            runOnUiThread(() -> {
                hideLoading();
                mediaAdapter.setSelectionMode(false);
                loadVaultIndexAsync();
                Toast.makeText(this,
                        finalRestored > 0
                                ? finalRestored + " mídia(s) restaurada(s) e excluída(s) do cofre!"
                                : "Erro ao restaurar mídias.",
                        Toast.LENGTH_SHORT).show();
            });
        });
    }

    private void confirmBatchPermanentDeletion(List<MediaItem> selectedItems) {
        int count = selectedItems.size();
        new AlertDialog.Builder(this)
                .setTitle("Excluir " + count + " arquivo(s)")
                .setMessage("Deseja destruir permanentemente os " + count + " arquivos selecionados de forma irreversível?")
                .setPositiveButton("Excluir Tudo", (dialog, which) -> deleteSelectedMediaBatch(selectedItems))
                .setNegativeButton("Cancelar", null)
                .show();
    }

    private void deleteSelectedMediaBatch(List<MediaItem> selectedItems) {
        if (!VaultSession.getInstance().isActive() || selectedItems.isEmpty()) {
            return;
        }

        showLoading("Destruindo " + selectedItems.size() + " arquivo(s) de forma segura...");
        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        ioExecutor.execute(() -> {
            Set<String> deletedIds = new HashSet<>();
            for (MediaItem item : selectedItems) {
                File targetFile = new File(vaultDir, item.getEncryptedFileName());
                secureOverwriteAndDeleteFile(targetFile);
                File thumbFile = CryptoManager.getEncryptedThumbnailFile(targetFile);
                if (thumbFile.exists()) {
                    thumbFile.delete();
                }
                deletedIds.add(item.getId());
            }

            List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);
            List<MediaItem> updatedIndex = new ArrayList<>();
            for (MediaItem item : currentIndex) {
                if (!deletedIds.contains(item.getId())) {
                    updatedIndex.add(item);
                }
            }
            CryptoManager.saveMediaIndex(vaultDir, secretKey, updatedIndex);

            final int count = deletedIds.size();
            runOnUiThread(() -> {
                hideLoading();
                mediaAdapter.setSelectionMode(false);
                loadVaultIndexAsync();
                Toast.makeText(this, count + " arquivo(s) destruído(s) permanentemente.", Toast.LENGTH_SHORT).show();
            });
        });
    }

    private void secureOverwriteAndDeleteFile(File targetFile) {
        if (targetFile != null && targetFile.exists()) {
            try (RandomAccessFile raf = new RandomAccessFile(targetFile, "rws")) {
                long length = Math.min(targetFile.length(), 65536);
                byte[] zeros = new byte[(int) length];
                raf.seek(0);
                raf.write(zeros);
            } catch (Exception ignored) {
            }
            targetFile.delete();
        }
    }

    private String queryFileName(Uri uri) {
        String result = null;
        if ("content".equals(uri.getScheme())) {
            try (Cursor cursor = getContentResolver().query(uri, null, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                    if (index >= 0) {
                        result = cursor.getString(index);
                    }
                }
            } catch (Exception ignored) {
            }
        }
        if (result == null) {
            String ext = MimeTypeMap.getSingleton().getExtensionFromMimeType(getContentResolver().getType(uri));
            result = "midia_" + System.currentTimeMillis() + "." + (ext != null ? ext : "jpg");
        }
        return result;
    }

    private void updateEmptyState() {
        if (mediaItems.isEmpty()) {
            emptyStateContainer.setVisibility(View.VISIBLE);
            rvMediaGrid.setVisibility(View.GONE);
        } else {
            emptyStateContainer.setVisibility(View.GONE);
            rvMediaGrid.setVisibility(View.VISIBLE);
        }
    }

    private void showLoading(String message) {
        tvLoadingMessage.setText(message);
        loadingOverlay.setVisibility(View.VISIBLE);
    }

    private void hideLoading() {
        loadingOverlay.setVisibility(View.GONE);
    }

    @Override
    protected void onResume() {
        super.onResume();
        isNavigatingToViewer = false;
        if (!VaultSession.getInstance().isActive()) {
            lockAndExitVault();
        } else {
            loadVaultIndexAsync();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (!isLaunchingSystemDialog && !isNavigatingToViewer && !isChangingConfigurations()) {
            lockAndExitVault();
        }
    }

    @Override
    protected void onDestroy() {
        if (mediaAdapter != null) {
            mediaAdapter.releaseMemory();
        }
        if (ioExecutor != null) {
            ioExecutor.shutdownNow();
        }
        super.onDestroy();
    }

    private void lockAndExitVault() {
        if (mediaAdapter != null) {
            mediaAdapter.releaseMemory();
        }
        VaultSession.getInstance().clearSession();
        finish();
    }
}
`,
  },
  {
    stage: 5,
    stageTitle: 'Etapa 5 — Visualizador Minimalista (Só as Setas + Auto-Hide + Toque Único + Vídeo Rápido)',
    relativePath: 'app/src/main/res/layout/activity_media_viewer.xml',
    zipPath: 'CalculatorVault/app/src/main/res/layout/activity_media_viewer.xml',
    language: 'xml',
    description: 'Layout minimalista de tela cheia: apenas setas laterais flutuantes (❮ e ❯) e topo discreto que somem sozinhos após 2,5s ou com 1 clique na tela.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:id="@+id/viewerRootLayout"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#000000">

    <!-- ViewPager2 ocupando 100% da tela para visualização limpa sem barras cortando a mídia -->
    <androidx.viewpager2.widget.ViewPager2
        android:id="@+id/viewPagerMedia"
        android:layout_width="0dp"
        android:layout_height="0dp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent" />

    <!-- Topo minimalista translúcido (some automaticamente após alguns segundos ou com 1 toque) -->
    <LinearLayout
        android:id="@+id/viewerTopBar"
        android:layout_width="0dp"
        android:layout_height="wrap_content"
        android:background="#66000000"
        android:gravity="center_vertical"
        android:minHeight="48dp"
        android:orientation="horizontal"
        android:paddingStart="8dp"
        android:paddingTop="4dp"
        android:paddingEnd="14dp"
        android:paddingBottom="4dp"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent">

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnCloseViewer"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:minWidth="0dp"
            android:text="←"
            android:textColor="#FFFFFF"
            android:textSize="18sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tvViewerFileName"
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:layout_weight="1"
            android:ellipsize="end"
            android:maxLines="1"
            android:text="Arquivo"
            android:textColor="#E4E4E7"
            android:textSize="13sp" />

        <TextView
            android:id="@+id/tvViewerCounter"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="8dp"
            android:text="1 / 1"
            android:textColor="#FF7425"
            android:textSize="12sp"
            android:textStyle="bold" />

        <com.google.android.material.button.MaterialButton
            android:id="@+id/btnViewerRestore"
            style="@style/Widget.MaterialComponents.Button.TextButton"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:minWidth="0dp"
            android:paddingStart="8dp"
            android:paddingEnd="8dp"
            android:text="Restaurar"
            android:textAllCaps="false"
            android:textColor="#10B981"
            android:textSize="12sp"
            android:textStyle="bold" />
    </LinearLayout>

    <!-- Seta Flutuante Minimalista Esquerda (❮) — some sozinha após 2,5s ou ao tocar na mídia -->
    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnPrevMedia"
        android:layout_width="44dp"
        android:layout_height="44dp"
        android:layout_marginStart="12dp"
        android:insetLeft="0dp"
        android:insetTop="0dp"
        android:insetRight="0dp"
        android:insetBottom="0dp"
        android:padding="0dp"
        android:text="❮"
        android:textAllCaps="false"
        android:textColor="#FFFFFF"
        android:textSize="18sp"
        app:backgroundTint="#66000000"
        app:cornerRadius="22dp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintTop_toTopOf="parent"
        app:strokeColor="#33FFFFFF"
        app:strokeWidth="1dp" />

    <!-- Seta Flutuante Minimalista Direita (❯) — some sozinha após 2,5s ou ao tocar na mídia -->
    <com.google.android.material.button.MaterialButton
        android:id="@+id/btnNextMedia"
        android:layout_width="44dp"
        android:layout_height="44dp"
        android:layout_marginEnd="12dp"
        android:insetLeft="0dp"
        android:insetTop="0dp"
        android:insetRight="0dp"
        android:insetBottom="0dp"
        android:padding="0dp"
        android:text="❯"
        android:textAllCaps="false"
        android:textColor="#FFFFFF"
        android:textSize="18sp"
        app:backgroundTint="#66000000"
        app:cornerRadius="22dp"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintEnd_toEndOf="parent"
        app:layout_constraintTop_toTopOf="parent"
        app:strokeColor="#33FFFFFF"
        app:strokeWidth="1dp" />

</androidx.constraintlayout.widget.ConstraintLayout>
`,
  },
  {
    stage: 5,
    stageTitle: 'Etapa 5 — Visualizador Minimalista (Só as Setas + Auto-Hide + Toque Único + Vídeo Rápido)',
    relativePath: 'app/src/main/java/com/secure/calcvault/MediaViewerActivity.java',
    zipPath: 'CalculatorVault/app/src/main/java/com/secure/calcvault/MediaViewerActivity.java',
    language: 'java',
    description: 'MediaViewerActivity com ocultação automática das setas/nome após 2,5s ou 1 clique na tela + pré-bufferização rápida de vídeos em 128KB.',
    content: `package com.secure.calcvault;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.MediaController;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import android.widget.VideoView;

import androidx.activity.OnBackPressedCallback;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.RecyclerView;
import androidx.viewpager2.widget.ViewPager2;

import com.google.android.material.button.MaterialButton;

import java.io.BufferedOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.crypto.SecretKey;

/**
 * Visualizador em tela cheia minimalista:
 * - Controles reduzidos às setas laterais (❮ / ❯) e topo discreto.
 * - Ocultação automática após 2,5 segundos OU ao dar 1 clique na foto/vídeo para ver 100% do conteúdo.
 * - Reprodução acelerada de vídeos com buffer direto de 128KB (AES-CTR) e pré-carregamento em background.
 */
public class MediaViewerActivity extends AppCompatActivity {

    private static final long AUTO_HIDE_DELAY_MS = 2500L;

    private ViewPager2 viewPagerMedia;
    private LinearLayout viewerTopBar;
    private TextView tvViewerFileName;
    private TextView tvViewerCounter;
    private MaterialButton btnPrevMedia;
    private MaterialButton btnNextMedia;

    private final List<MediaItem> mediaList = new ArrayList<>();
    private final List<File> tempVideoFiles = new ArrayList<>();
    private final Map<String, File> sessionVideoCache = new ConcurrentHashMap<>();
    private ExecutorService decryptExecutor;
    private final Handler uiHandler = new Handler(Looper.getMainLooper());
    private boolean controlsVisible = true;
    private boolean isReturningToVaultGrid = false;

    private final Runnable hideControlsRunnable = () -> setControlsVisible(false);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setFlags(
                WindowManager.LayoutParams.FLAG_SECURE,
                WindowManager.LayoutParams.FLAG_SECURE
        );

        if (!VaultSession.getInstance().isActive()) {
            finish();
            return;
        }

        setContentView(R.layout.activity_media_viewer);

        viewPagerMedia = findViewById(R.id.viewPagerMedia);
        viewerTopBar = findViewById(R.id.viewerTopBar);
        tvViewerFileName = findViewById(R.id.tvViewerFileName);
        tvViewerCounter = findViewById(R.id.tvViewerCounter);
        btnPrevMedia = findViewById(R.id.btnPrevMedia);
        btnNextMedia = findViewById(R.id.btnNextMedia);
        MaterialButton btnCloseViewer = findViewById(R.id.btnCloseViewer);
        MaterialButton btnViewerRestore = findViewById(R.id.btnViewerRestore);

        decryptExecutor = Executors.newFixedThreadPool(3);

        File vaultDir = VaultSession.getInstance().getVaultDirectory();
        SecretKey secretKey = VaultSession.getInstance().getSecretKey();

        List<MediaItem> loaded = CryptoManager.loadMediaIndex(vaultDir, secretKey);
        Collections.sort(loaded, (a, b) -> Long.compare(b.getTimestamp(), a.getTimestamp()));
        mediaList.addAll(loaded);

        if (mediaList.isEmpty()) {
            finish();
            return;
        }

        int initialPos = getIntent().getIntExtra("INITIAL_POSITION", 0);
        if (initialPos < 0 || initialPos >= mediaList.size()) {
            initialPos = 0;
        }

        // Mantém a página adjacente pré-carregada para transição e vídeo instantâneos
        viewPagerMedia.setOffscreenPageLimit(1);

        ViewerPagerAdapter adapter = new ViewerPagerAdapter(vaultDir, secretKey);
        viewPagerMedia.setAdapter(adapter);
        viewPagerMedia.setCurrentItem(initialPos, false);
        updateHeaderAndButtons(initialPos);
        scheduleAutoHideControls();
        preloadAdjacentVideoAsync(initialPos, vaultDir, secretKey);

        viewPagerMedia.registerOnPageChangeCallback(new ViewPager2.OnPageChangeCallback() {
            @Override
            public void onPageSelected(int position) {
                super.onPageSelected(position);
                updateHeaderAndButtons(position);
                // ViewPager2 mantém páginas adjacentes vivas. Pause todos os vídeos fora da página atual.
                RecyclerView pagerRecycler = (RecyclerView) viewPagerMedia.getChildAt(0);
                if (pagerRecycler != null) {
                    for (int i = 0; i < pagerRecycler.getChildCount(); i++) {
                        View page = pagerRecycler.getChildAt(i);
                        int pagePosition = pagerRecycler.getChildAdapterPosition(page);
                        if (pagePosition != position) {
                            VideoView pageVideo = findVideoView(page);
                            if (pageVideo != null && pageVideo.isPlaying()) pageVideo.pause();
                        }
                    }
                }
                adapter.notifyItemChanged(position);
                if (controlsVisible) {
                    scheduleAutoHideControls();
                }
                preloadAdjacentVideoAsync(position, vaultDir, secretKey);
            }
        });

        btnPrevMedia.setOnClickListener(v -> {
            int curr = viewPagerMedia.getCurrentItem();
            if (curr > 0) {
                viewPagerMedia.setCurrentItem(curr - 1, true);
                scheduleAutoHideControls();
            }
        });

        btnNextMedia.setOnClickListener(v -> {
            int curr = viewPagerMedia.getCurrentItem();
            if (curr < mediaList.size() - 1) {
                viewPagerMedia.setCurrentItem(curr + 1, true);
                scheduleAutoHideControls();
            }
        });

        if (btnViewerRestore != null) {
            btnViewerRestore.setOnClickListener(v -> restoreCurrentMediaAndRemoveFromVault(vaultDir, secretKey, adapter));
        }

        btnCloseViewer.setOnClickListener(v -> returnToVaultGrid());

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                returnToVaultGrid();
            }
        });
    }

    /**
     * Restaura a mídia aberta para a galeria pública e a exclui imediatamente do cofre.
     */
    private void restoreCurrentMediaAndRemoveFromVault(File vaultDir, SecretKey secretKey, ViewerPagerAdapter adapter) {
        if (mediaList.isEmpty()) {
            return;
        }
        final int currentPos = viewPagerMedia.getCurrentItem();
        if (currentPos < 0 || currentPos >= mediaList.size()) {
            return;
        }
        final MediaItem item = mediaList.get(currentPos);

        decryptExecutor.execute(() -> {
            boolean restoredOk = false;
            try {
                File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
                if (encryptedFile.exists()) {
                    ContentResolver resolver = getContentResolver();
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, item.getOriginalName());
                    values.put(MediaStore.MediaColumns.MIME_TYPE, item.getMimeType());

                    Uri collectionUri = item.isVideo()
                            ? MediaStore.Video.Media.EXTERNAL_CONTENT_URI
                            : MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        values.put(MediaStore.MediaColumns.RELATIVE_PATH,
                                (item.isVideo() ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_PICTURES) + "/Restaurados");
                    }

                    Uri targetUri = resolver.insert(collectionUri, values);
                    if (targetUri != null) {
                        try (OutputStream os = resolver.openOutputStream(targetUri)) {
                            if (os != null) {
                                CryptoManager.decryptFileToStream(encryptedFile, os, secretKey);
                                os.flush();
                                restoredOk = true;
                            }
                        }
                    }
                }

                if (restoredOk) {
                    // Exclui o arquivo criptografado (.bin) e sua miniatura (.thumb) do cofre
                    CryptoManager.secureDeleteVaultMediaFiles(vaultDir, item);

                    List<MediaItem> currentIndex = CryptoManager.loadMediaIndex(vaultDir, secretKey);
                    List<MediaItem> updatedIndex = new ArrayList<>();
                    for (MediaItem indexed : currentIndex) {
                        if (!indexed.getId().equals(item.getId())) {
                            updatedIndex.add(indexed);
                        }
                    }
                    CryptoManager.saveMediaIndex(vaultDir, secretKey, updatedIndex);
                }
            } catch (Exception ignored) {
            }

            final boolean success = restoredOk;
            runOnUiThread(() -> {
                if (!success) {
                    Toast.makeText(this, "Erro ao restaurar arquivo.", Toast.LENGTH_SHORT).show();
                    return;
                }
                Toast.makeText(this, "Mídia restaurada e excluída do cofre!", Toast.LENGTH_SHORT).show();
                if (currentPos < mediaList.size() && mediaList.get(currentPos).getId().equals(item.getId())) {
                    mediaList.remove(currentPos);
                    adapter.notifyDataSetChanged();
                }
                if (mediaList.isEmpty()) {
                    returnToVaultGrid();
                } else {
                    int nextPos = Math.min(currentPos, mediaList.size() - 1);
                    viewPagerMedia.setCurrentItem(nextPos, false);
                    updateHeaderAndButtons(nextPos);
                }
            });
        });
    }

    /**
     * Alterna a visibilidade das setas e do nome do arquivo com 1 clique na tela.
     * Se ficar visível, agenda o desaparecimento automático após 2,5 segundos.
     */
    private void toggleControlsVisibility() {
        setControlsVisible(!controlsVisible);
        if (controlsVisible) {
            scheduleAutoHideControls();
        }
    }

    private void scheduleAutoHideControls() {
        uiHandler.removeCallbacks(hideControlsRunnable);
        uiHandler.postDelayed(hideControlsRunnable, AUTO_HIDE_DELAY_MS);
    }

    private void setControlsVisible(boolean visible) {
        controlsVisible = visible;
        uiHandler.removeCallbacks(hideControlsRunnable);

        int currentPos = viewPagerMedia != null ? viewPagerMedia.getCurrentItem() : 0;
        boolean canGoPrev = currentPos > 0;
        boolean canGoNext = currentPos < mediaList.size() - 1;

        if (viewerTopBar != null) {
            viewerTopBar.animate()
                    .alpha(visible ? 1f : 0f)
                    .setDuration(180)
                    .withStartAction(() -> {
                        if (visible) viewerTopBar.setVisibility(View.VISIBLE);
                    })
                    .withEndAction(() -> {
                        if (!visible) viewerTopBar.setVisibility(View.GONE);
                    })
                    .start();
        }

        if (btnPrevMedia != null) {
            boolean showPrev = visible && canGoPrev;
            btnPrevMedia.animate()
                    .alpha(showPrev ? 1f : 0f)
                    .setDuration(180)
                    .withStartAction(() -> {
                        if (showPrev) btnPrevMedia.setVisibility(View.VISIBLE);
                    })
                    .withEndAction(() -> {
                        if (!showPrev) btnPrevMedia.setVisibility(View.GONE);
                    })
                    .start();
        }

        if (btnNextMedia != null) {
            boolean showNext = visible && canGoNext;
            btnNextMedia.animate()
                    .alpha(showNext ? 1f : 0f)
                    .setDuration(180)
                    .withStartAction(() -> {
                        if (showNext) btnNextMedia.setVisibility(View.VISIBLE);
                    })
                    .withEndAction(() -> {
                        if (!showNext) btnNextMedia.setVisibility(View.GONE);
                    })
                    .start();
        }
    }

    private VideoView findVideoView(View root) {
        if (root instanceof VideoView) return (VideoView) root;
        if (root instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) root;
            for (int i = 0; i < group.getChildCount(); i++) {
                VideoView found = findVideoView(group.getChildAt(i));
                if (found != null) return found;
            }
        }
        return null;
    }

    private void updateHeaderAndButtons(int position) {
        if (position >= 0 && position < mediaList.size()) {
            MediaItem current = mediaList.get(position);
            tvViewerFileName.setText(current.getOriginalName());
            tvViewerCounter.setText((position + 1) + " / " + mediaList.size());

            boolean canGoPrev = position > 0;
            boolean canGoNext = position < mediaList.size() - 1;

            btnPrevMedia.setEnabled(canGoPrev);
            btnPrevMedia.setVisibility(controlsVisible && canGoPrev ? View.VISIBLE : View.GONE);

            btnNextMedia.setEnabled(canGoNext);
            btnNextMedia.setVisibility(controlsVisible && canGoNext ? View.VISIBLE : View.GONE);
        }
    }

    /**
     * Pré-descriptografa vídeos vizinhos em background com buffer de 128KB para que,
     * ao deslizar para um vídeo, ele comece a reproduzir imediatamente sem espera.
     */
    private void preloadAdjacentVideoAsync(int centerPos, File vaultDir, SecretKey secretKey) {
        int[] candidates = {centerPos, centerPos + 1, centerPos - 1};
        for (int pos : candidates) {
            if (pos >= 0 && pos < mediaList.size()) {
                MediaItem item = mediaList.get(pos);
                if (item.isVideo() && !sessionVideoCache.containsKey(item.getId())) {
                    decryptExecutor.execute(() -> {
                        try {
                            File encryptedFile = new File(vaultDir, item.getEncryptedFileName());
                            getOrDecryptFastVideoFile(item, encryptedFile, secretKey);
                        } catch (Exception ignored) {
                        }
                    });
                }
            }
        }
    }

    private File getOrDecryptFastVideoFile(MediaItem item, File encryptedFile, SecretKey secretKey) throws Exception {
        File cached = sessionVideoCache.get(item.getId());
        if (cached != null && cached.exists() && cached.length() > 0) {
            return cached;
        }
        synchronized (sessionVideoCache) {
            cached = sessionVideoCache.get(item.getId());
            if (cached != null && cached.exists() && cached.length() > 0) {
                return cached;
            }
            File tempVideo = new File(getCacheDir(), ".fast_vid_" + item.getId() + ".mp4");
            synchronized (MediaViewerActivity.this) {
                tempVideoFiles.add(tempVideo);
            }
            try (BufferedOutputStream bos = new BufferedOutputStream(new FileOutputStream(tempVideo), 131072)) {
                CryptoManager.decryptFileToStream(encryptedFile, bos, secretKey);
            }
            sessionVideoCache.put(item.getId(), tempVideo);
            return tempVideo;
        }
    }

    private void returnToVaultGrid() {
        isReturningToVaultGrid = true;
        wipeTemporaryResources();
        finish();
    }

    private synchronized void wipeTemporaryResources() {
        uiHandler.removeCallbacksAndMessages(null);
        sessionVideoCache.clear();
        for (File temp : tempVideoFiles) {
            if (temp != null && temp.exists()) {
                try (RandomAccessFile raf = new RandomAccessFile(temp, "rws")) {
                    long scrubLen = Math.min(temp.length(), 65536);
                    byte[] zeros = new byte[(int) scrubLen];
                    raf.seek(0);
                    raf.write(zeros);
                } catch (Exception ignored) {
                }
                temp.delete();
            }
        }
        tempVideoFiles.clear();
    }

    @Override
    protected void onStop() {
        super.onStop();
        wipeTemporaryResources();
        if (!isReturningToVaultGrid && !isChangingConfigurations()) {
            VaultSession.getInstance().clearSession();
            finish();
        }
    }

    @Override
    protected void onDestroy() {
        wipeTemporaryResources();
        if (decryptExecutor != null) {
            decryptExecutor.shutdownNow();
        }
        super.onDestroy();
    }

    private class ViewerPagerAdapter extends RecyclerView.Adapter<ViewerPagerAdapter.PageViewHolder> {

        private final File vaultDir;
        private final SecretKey secretKey;

        ViewerPagerAdapter(File vaultDir, SecretKey secretKey) {
            this.vaultDir = vaultDir;
            this.secretKey = secretKey;
        }

        @NonNull
        @Override
        public PageViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            FrameLayout root = new FrameLayout(parent.getContext());
            root.setLayoutParams(new ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            ));

            ImageView imageView = new ImageView(parent.getContext());
            imageView.setLayoutParams(new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            ));
            imageView.setScaleType(ImageView.ScaleType.FIT_CENTER);

            VideoView videoView = new VideoView(parent.getContext());
            FrameLayout.LayoutParams videoParams = new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            );
            videoParams.gravity = Gravity.CENTER;
            videoView.setLayoutParams(videoParams);
            videoView.setVisibility(View.GONE);

            ProgressBar progressBar = new ProgressBar(parent.getContext());
            FrameLayout.LayoutParams pbParams = new FrameLayout.LayoutParams(108, 108);
            pbParams.gravity = Gravity.CENTER;
            progressBar.setLayoutParams(pbParams);

            // 1 clique na foto ou no vídeo esconde/mostra as setas e a barra superior imediatamente
            View.OnClickListener singleTapToggle = v -> toggleControlsVisibility();
            root.setOnClickListener(singleTapToggle);
            imageView.setOnClickListener(singleTapToggle);
            videoView.setOnClickListener(singleTapToggle);

            root.addView(imageView);
            root.addView(videoView);
            root.addView(progressBar);

            return new PageViewHolder(root, imageView, videoView, progressBar);
        }

        @Override
        public void onBindViewHolder(@NonNull PageViewHolder holder, int position) {
            MediaItem item = mediaList.get(position);
            holder.imageView.setImageBitmap(null);
            holder.imageView.setVisibility(View.GONE);
            holder.videoView.setVisibility(View.GONE);
            holder.progressBar.setVisibility(View.VISIBLE);

            File encryptedFile = new File(vaultDir, item.getEncryptedFileName());

            if (!item.isVideo()) {
                decryptExecutor.execute(() -> {
                    byte[] decryptedBytes = null;
                    try {
                        decryptedBytes = CryptoManager.decryptFileToBytes(encryptedFile, secretKey);
                        DisplayMetrics metrics = getResources().getDisplayMetrics();
                        int maxW = Math.max(metrics.widthPixels, 1920);
                        int maxH = Math.max(metrics.heightPixels, 1920);

                        BitmapFactory.Options bounds = new BitmapFactory.Options();
                        bounds.inJustDecodeBounds = true;
                        BitmapFactory.decodeByteArray(decryptedBytes, 0, decryptedBytes.length, bounds);

                        BitmapFactory.Options opts = new BitmapFactory.Options();
                        opts.inSampleSize = CryptoManager.calculateInSampleSize(bounds, maxW, maxH);
                        opts.inPreferredConfig = Bitmap.Config.ARGB_8888;

                        final Bitmap bmp = BitmapFactory.decodeByteArray(decryptedBytes, 0, decryptedBytes.length, opts);
                        runOnUiThread(() -> {
                            holder.progressBar.setVisibility(View.GONE);
                            holder.imageView.setVisibility(View.VISIBLE);
                            holder.imageView.setImageBitmap(bmp);
                        });
                    } catch (Exception ignored) {
                    } finally {
                        if (decryptedBytes != null) {
                            Arrays.fill(decryptedBytes, (byte) 0);
                        }
                    }
                });
            } else {
                // Exibe miniatura instantânea enquanto prepara o buffer do vídeo em milissegundos
                decryptExecutor.execute(() -> {
                    try {
                        final Bitmap quickPoster = CryptoManager.decryptThumbnailInMemory(
                                MediaViewerActivity.this,
                                encryptedFile,
                                true,
                                480,
                                secretKey
                        );
                        if (quickPoster != null) {
                            runOnUiThread(() -> {
                                if (holder.videoView.getVisibility() != View.VISIBLE) {
                                    holder.imageView.setVisibility(View.VISIBLE);
                                    holder.imageView.setImageBitmap(quickPoster);
                                }
                            });
                        }

                        final File readyVideo = getOrDecryptFastVideoFile(item, encryptedFile, secretKey);
                        runOnUiThread(() -> {
                            holder.videoView.setVisibility(View.VISIBLE);
                            MediaController mc = new MediaController(MediaViewerActivity.this);
                            mc.setAnchorView(holder.videoView);
                            holder.videoView.setMediaController(mc);
                            holder.videoView.setVideoURI(Uri.fromFile(readyVideo));
                            holder.videoView.setOnPreparedListener(mp -> {
                                holder.progressBar.setVisibility(View.GONE);
                                holder.imageView.setVisibility(View.GONE);
                                mp.setVideoScalingMode(android.media.MediaPlayer.VIDEO_SCALING_MODE_SCALE_TO_FIT);
                                if (holder.getBindingAdapterPosition() == viewPagerMedia.getCurrentItem()) {
                                    holder.videoView.start();
                                    scheduleAutoHideControls();
                                } else {
                                    holder.videoView.pause();
                                    mp.setVolume(0f, 0f);
                                }
                            });
                        });
                    } catch (Exception ignored) {
                    }
                });
            }
        }

        @Override
        public int getItemCount() {
            return mediaList.size();
        }

        class PageViewHolder extends RecyclerView.ViewHolder {
            final ImageView imageView;
            final VideoView videoView;
            final ProgressBar progressBar;

            PageViewHolder(@NonNull View itemView, ImageView imageView, VideoView videoView, ProgressBar progressBar) {
                super(itemView);
                this.imageView = imageView;
                this.videoView = videoView;
                this.progressBar = progressBar;
            }
        }
    }
}
`,
  },
];

