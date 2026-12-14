# Stealth Calculator Vault — Android APK build

Este repositório contém o projeto Android nativo extraído dos arquivos-fonte enviados do Google AI Studio e um workflow do GitHub Actions para compilar um APK instalável de teste.

## Gerar o APK pelo GitHub

1. Crie um repositório no GitHub.
2. Envie **todo o conteúdo desta pasta** para a raiz do repositório (não envie a pasta ZIP como um único arquivo).
3. Abra a aba **Actions**.
4. Se necessário, habilite GitHub Actions para o repositório.
5. Execute **Build Android APK** em `Run workflow`, ou faça push na branch `main`/`master`.
6. Quando terminar, abra a execução concluída e baixe o artefato `Stealth-Calculator-Vault-debug-apk`.
7. Extraia o artefato ZIP baixado pelo GitHub. Dentro estará `app-debug.apk`.

## Abrir no Android Studio

Abra a pasta `android/` como projeto existente. O projeto usa Android Gradle Plugin 8.3.2, Gradle 8.4, JDK 17 e Android SDK 34.

## Importante sobre esta versão

- O APK produzido pelo workflow é um **debug APK**, assinado automaticamente com a chave de debug do Android. Serve para instalação e testes; não é uma versão de publicação na Play Store.
- O projeto Android foi extraído do array `ANDROID_PROJECT_FILES` existente no código exportado do AI Studio. A pasta `aistudio-source/` mantém cópias dos principais arquivos web para referência.
- Esta entrega configura o repositório e a automação de compilação. Ela **não significa** que todas as funcionalidades solicitadas (álbuns, destinos configuráveis de restauração e backup/recuperação) já estejam implementadas.
- Antes de instalar por cima de uma versão que contenha dados importantes, faça cópia de segurança dos arquivos do cofre. Não desinstale a versão antiga durante os testes.
- Não há garantia de compilação até o workflow terminar com sucesso no GitHub Actions. Se falhar, abra o log da etapa `Build debug APK` e compartilhe-o para correção.

## Estrutura

```text
.
├── .github/workflows/android-apk.yml
├── android/                  # Projeto Android Studio/Gradle
│   ├── app/
│   ├── build.gradle
│   ├── gradle.properties
│   └── settings.gradle
├── aistudio-source/          # Fontes web e exportador original do AI Studio
└── README.md
```
