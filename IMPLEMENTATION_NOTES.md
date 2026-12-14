# Notas da revisão técnica — Stealth Calculator Vault

Esta revisão aplica correções de base no código Android embutido em `src/data/androidProjectFiles.ts`:

1. A importação deixa de chamar a rotina que tentava apagar os originais da galeria. Importar passa a ser não destrutivo.
2. O `MediaItem` ganha campos compatíveis para `albumId`, `albumName` e `originalRelativePath`, com construtor antigo preservado.
3. O índice criptografado passa a ler/gravar esses campos com valores padrão para índices antigos.
4. O player do visualizador passa a iniciar somente quando a página associada é a página atual; páginas adjacentes são pausadas na troca de página.

## O que ainda precisa ser implementado antes de considerar a versão pronta

- Interface e persistência de criação/edição/exclusão de álbuns.
- Preferência de destino da restauração (álbum, pasta original ou escolha manual).
- Confirmação pós-restauração para manter/excluir a cópia no cofre.
- Serviço único de restauração para visualizador e lote, com gravação validada e atualização transacional do índice.
- Backup/restauração completo via Storage Access Framework, com manifesto, validação, criptografia de backup quando necessária e rollback.
- Testes instrumentados Android e build Gradle.

O ZIP original é um projeto React/Vite que contém o projeto Android como arquivos-fonte embutidos para exportação. A compilação React e a compilação APK são etapas distintas. Este pacote não deve ser tratado como APK pronto.
