# PROMPT — Evolução segura do Stealth Calculator Vault

Você é um engenheiro Android sênior, especialista em Kotlin/Java, React/TypeScript, armazenamento local, Android Storage Access Framework, MediaStore, criptografia e migração de dados. Trabalhe SOBRE O PROJETO EXISTENTE do Stealth Calculator Vault, sem recriar o aplicativo do zero.

## REGRA PRINCIPAL
Antes de editar, leia todos os arquivos relevantes. Identifique a arquitetura real, os pontos de entrada, a implementação React de demonstração e o código Android gerado/embutido em `src/data/androidProjectFiles.ts`. Não invente classes, layouts, dependências ou APIs sem conferir o projeto. Preserve o visual, a calculadora Xiaomi, o desbloqueio, os cofres real/decoy, o visualizador, a seleção múltipla e os recursos que já funcionam.

Não entregue apenas telas simuladas. Toda ação deve funcionar e persistir no armazenamento real do Android. Se alguma função existir apenas na demonstração React, deixe isso explícito e não a apresente como segurança/armazenamento Android real.

## 1. Auditoria e correções obrigatórias
1. Faça uma auditoria do projeto inteiro e corrija erros de compilação, problemas de lifecycle, vazamentos de recursos, concorrência, falhas de leitura/gravação e inconsistências entre índice e arquivos.
2. Não use `previewDataUrl`/Base64 como armazenamento permanente de mídias. Use arquivos binários no diretório privado do app e metadados persistidos. A demonstração web deve ser identificada como demonstração, sem alegar criptografia real se não criptografar os bytes.
3. Nunca apague os arquivos originais da galeria automaticamente após importar. A importação deve ser uma cópia não destrutiva. Se houver recurso para apagar originais, deve ser uma ação separada, opcional, com explicação e confirmação explícita do Android.
4. Remova senhas padrão hardcoded de produção (por exemplo, credenciais de demonstração). Crie fluxo de primeira configuração e migração segura sem bloquear dados antigos.
5. Não esconda exceções importantes com `catch` vazio. Registre erros sem incluir senhas, chaves ou conteúdo privado nos logs e apresente mensagens úteis ao usuário.

## 2. Fotos, vídeos, álbuns e pastas
Crie duas áreas principais independentes: **Fotos** e **Vídeos**. Cada uma deve ter grade, filtros, seleção múltipla, visualizador e ações apropriadas. Adicione uma área **Álbuns** com criação, renomeação e exclusão de álbuns.

Requisitos dos álbuns:
- O usuário pode criar álbuns com nome personalizado.
- Fotos e vídeos podem ser organizados em álbuns; defina claramente se um álbum pode conter ambos ou se há álbuns por tipo. Prefira permitir ambos, mantendo filtros internos de Fotos/Vídeos.
- Permita mover um arquivo entre álbuns sem descriptografar/recriptografar o conteúdo.
- Excluir um álbum NÃO deve apagar as mídias automaticamente. Pergunte se deseja apenas remover o álbum (mídias ficam sem álbum) ou também excluir permanentemente seu conteúdo.
- IDs de álbum devem ser estáveis (UUID), não use o nome como chave.
- Ordenação e contagens devem ser recalculadas a partir do índice persistido.

Evolua o modelo `MediaItem` com campos compatíveis e versionados, pelo menos: `albumId`, `albumName` (apenas cache/legado, se necessário), `originalRelativePath`, `originalDisplayName`, `mimeType`, `timestamp`, tamanho, identificador e nome do arquivo criptografado. Crie também um modelo `Album`. Não perca compatibilidade com índices antigos: campos ausentes devem receber valores padrão e o índice deve migrar de forma transacional.

## 3. Configuração do destino de restauração
Adicione em Configurações uma preferência persistente chamada **Destino padrão da restauração**, com três opções:
A. **Manter organização do cofre**: restaurar em `Pictures/<NomeDoApp>/<Álbum>` para fotos e `Movies/<NomeDoApp>/<Álbum>` para vídeos (ou uma estrutura consistente equivalente). Criar pastas quando não existirem. Nome do álbum deve ser sanitizado contra separadores e traversal.
B. **Pasta original**: tentar restaurar no caminho original registrado durante a importação. Se o Android não permitir acesso ou o caminho não existir, não falhar silenciosamente: pedir ao usuário para escolher um destino alternativo via SAF.
C. **Perguntar sempre**: abrir seletor de destino para cada operação de restauração.

A opção selecionada deve ser persistida em DataStore ou SharedPreferences com versão/migração. No Android moderno, use SAF/MediaStore corretamente; não tente gravar caminhos arbitrários sem autorização. Para pasta escolhida pelo usuário, persistir permissões URI quando possível. Não suponha que `originalRelativePath` garanta acesso permanente.

## 4. Fluxo de restauração — perguntar antes de excluir
Ao restaurar uma mídia ou lote:
1. Resolver o destino de acordo com a configuração.
2. Descriptografar para arquivo temporário seguro e gravar no destino.
3. Fechar streams e validar o resultado (arquivo existe, tamanho > 0 e, quando viável, comparar tamanho/hash calculado durante a descriptografia).
4. Só depois da validação, exibir uma pergunta clara: **“Arquivo restaurado. Deseja também remover a cópia do cofre?”** com ações **Manter no cofre** e **Excluir do cofre**.
5. Se a pessoa cancelar/fechar o diálogo, manter a cópia no cofre.
6. Se escolher excluir, atualizar o índice de forma atômica e só então apagar os arquivos criptografados/miniaturas. Se falhar a atualização do índice, não apagar a mídia criptografada.
7. Para lote, apresentar resumo por arquivo e permitir manter/excluir as cópias de forma consistente; falhas individuais não podem invalidar restaurações bem-sucedidas.
8. Nunca exibir mensagem de sucesso antes da gravação e validação.

O botão de restauração no visualizador e o botão de restauração em lote devem usar exatamente o mesmo serviço de domínio, evitando implementações divergentes.

## 5. Corrigir áudio de vídeo ao visualizar imagens
Há um bug: ao abrir uma foto que está ao lado de um vídeo na sequência do visualizador, o áudio do vídeo adjacente continua tocando.

Corrija na origem do problema:
- O `ViewPager2` pode manter páginas vizinhas pré-carregadas. Páginas adjacentes podem preparar miniaturas/arquivos, mas NUNCA devem iniciar reprodução.
- Somente o `VideoView`/player associado à página atualmente selecionada pode reproduzir.
- Ao mudar de página, pausar e liberar/zerar o player da página anterior antes de iniciar o novo.
- Ao abrir uma foto, garantir que todos os players estejam pausados e sem áudio.
- Ao sair do visualizador, bloquear o app, entrar em background ou destruir Activity, pausar e liberar todos os players, remover callbacks e limpar temporários.
- Em `onBindViewHolder`, limpar listeners/players antigos para evitar que um callback atrasado inicie vídeo em View reciclada.
- Validar `bindingAdapterPosition != RecyclerView.NO_POSITION` e comparar com `viewPagerMedia.getCurrentItem()` antes de iniciar.
- Não resolver o problema apenas silenciando todos os vídeos: o vídeo selecionado deve continuar com áudio normal.
- Aplicar a mesma regra caso o projeto use ExoPlayer/Media3 em alguma versão.

## 6. Backup e restauração completos para atualizações do APK
Implemente em Configurações uma seção **Backup e restauração** com:
- **Criar backup agora**.
- **Restaurar backup**.
- Data/hora do último backup, tamanho e resultado da última operação.
- Aviso claro para guardar o arquivo de backup fora do diretório privado do app.

O backup precisa sobreviver a atualização, limpeza de dados e desinstalação/reinstalação. Use Android Storage Access Framework (`ACTION_CREATE_DOCUMENT` e `ACTION_OPEN_DOCUMENT`) para o usuário salvar/selecionar o arquivo. Não dependa de caminho fixo nem de acesso amplo ao armazenamento.

Formato recomendado: arquivo único `.svbackup` baseado em ZIP com manifesto versionado. Deve conter:
- Todos os arquivos criptografados do cofre real e do cofre decoy, se aplicável.
- Índices criptografados e metadados de álbuns.
- Arquivos auxiliares necessários para abrir os dados antigos (wrapped keys/salts/versões), sem exportar segredo em texto puro.
- Preferências relevantes do cofre, organização, álbuns e configurações necessárias à recuperação.
- Manifesto com versão do formato, versão mínima do app, data de criação, contagens e checksums dos itens.

Segurança do backup:
- O conteúdo do cofre deve continuar criptografado. Não criar ZIP contendo mídias descriptografadas.
- Se os arquivos de chave/wrap existentes não forem suficientes para recuperar após reinstalação, implemente uma camada de backup criptografada com senha de backup solicitada ao usuário, derivada com PBKDF2-HMAC-SHA256 ou Argon2id se já houver dependência confiável, e criptografia autenticada AES-GCM. Nunca reutilize IV/nonce.
- Não salvar senha de backup em preferências nem em logs. Exigir a senha ao restaurar quando o formato exigir.
- Não afirmar que o backup é protegido por senha se isso não estiver efetivamente implementado e testado.

Restauração segura:
- Validar assinatura/formato, versão, manifesto, checksums, espaço disponível e senha antes de alterar os dados atuais.
- Bloquear operações do cofre durante restauração.
- Extrair primeiro para diretório temporário privado, impedir Zip Slip/path traversal, limitar tamanho/quantidade de entradas e rejeitar caminhos absolutos ou `..`.
- Fazer validação completa e então aplicar de forma transacional (staging + swap/rollback). Nunca apagar o cofre atual antes de validar o backup.
- Detectar backup de versão antiga e executar migrações sem descartar metadados.
- Ao final, recarregar índice, álbuns e configurações; informar contagens recuperadas e erros.
- Se backup for incompatível/corrompido, manter o cofre atual intacto.

## 7. Persistência e migrações
- O índice de mídia deve permanecer criptografado e ser escrito de forma atômica (arquivo temporário + rename).
- Os álbuns e preferências devem persistir entre reinícios.
- Toda migração deve ser idempotente, versionada e manter compatibilidade com dados já existentes.
- Não armazenar mídias grandes em Base64, SharedPreferences ou estado React.
- Não manter chaves/bytes de mídias em memória além do necessário; limpar buffers quando possível.
- Operações pesadas em executor/dispatcher IO; atualizar UI na main thread.

## 8. Testes obrigatórios
Crie/atualize testes para:
1. Índice antigo sem campos de álbum abre sem perda.
2. Criar/renomear/excluir álbum não perde mídias.
3. Mover mídia altera apenas metadados.
4. Restaurar em cada um dos três modos de destino.
5. Caminho original inacessível solicita destino alternativo.
6. Cancelar diálogo de exclusão mantém cópia criptografada.
7. Falha de gravação não remove item do cofre.
8. Restaurar e excluir atualiza índice e remove bin/thumb somente após confirmação.
9. Ao navegar vídeo → foto, vídeo anterior para imediatamente; abrir foto nunca inicia áudio adjacente; vídeo selecionado continua tocando com áudio.
10. Backup/restauração round-trip de cofre real e decoy, álbuns e preferências.
11. Backup corrompido/senha errada/path traversal não modifica dados atuais.
12. Atualização entre versões antigas e novas preserva todos os arquivos.

## 9. Entrega e validação
- Modifique os arquivos reais do projeto, inclusive `src/data/androidProjectFiles.ts` se esse arquivo for a fonte do projeto Android exportado.
- Não entregue pseudocódigo, botões sem ação ou dados mockados como se fossem reais.
- Atualize layouts, manifest, permissões, dependências e documentação se necessário.
- Execute `npm run lint`, `npm run build` e os testes existentes. Se houver projeto Gradle real, execute `./gradlew test` e `./gradlew assembleDebug`.
- Corrija todos os erros encontrados. Informe claramente comandos executados e resultados; não diga que compilou se não compilou.
- Gere o ZIP Android atualizado e mantenha o projeto fonte do AI Studio utilizável.
- Ao final, apresente uma lista de arquivos modificados, decisões de segurança, limitações Android e roteiro de teste manual.

## Critério de aceite
O trabalho só está concluído quando o usuário consegue criar álbuns, separar fotos e vídeos, fechar e reabrir o app sem perder a organização, restaurar nos três modos, escolher se mantém ou exclui a cópia, visualizar fotos sem áudio de vídeos vizinhos e criar/restaurar um backup completo após instalar uma nova versão do APK.
