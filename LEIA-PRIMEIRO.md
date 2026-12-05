# Atualizar para a versão 5.3.51

A versão 5.3.51 prepara o módulo de campo em mobile.html para reabrir sem rede. Mudaram a página móvel, o manifesto de instalação, o registro e o cache offline, a entrada do painel e o envio da fila. Agora a sincronização móvel é iniciada pelo operador.

## Antes de começar

Baixe um BKP do painel e guarde o arquivo usado na tentativa anterior. No celular, exporte também as leituras pendentes. Anote prédio, competência, quantidade de unidades e último consumo. Feche as outras abas antes da restauração.

## Computador

Extraia o ZIP completo em uma nova pasta e abra KR2MELO-v5.3.51-Offline.exe. Use o mesmo navegador e perfil do painel anterior. Confira a porta no endereço. Se a base habitual não aparecer, importe o JSON pelo botão Escolher arquivo BKP. No painel aberto, use Importar BKP para restaurar um arquivo comum. A base anterior fica em IndexedDB. A tela inicial permite baixá-la pelo botão Baixar base anterior à importação. A cópia é substituída na próxima importação sobre uma base existente.

O arquivo BKP-TOTAL com schema 2 inclui as chaves operacionais exportadas e as tabelas offline readingOps e snapshots. Abra-o na tela inicial em um perfil novo e vazio. A recuperação exige espaço para todos os registros. Conexão e login na nuvem devem ser configurados no perfil de destino. O arquivo comum recupera o cadastro, as leituras e o histórico presentes em state. Os dois arquivos têm finalidades diferentes.

## Netlify e celular

Publique a pasta Netlify no site habitual e reabra o mesmo endereço. Feche as outras abas para que o armazenamento offline possa atualizar sua estrutura. No celular, importe o cadastro pelo fluxo habitual. Para transferir leituras pendentes, use o BKP móvel ou o código de leituras. Publicar os arquivos de interface e transferir leituras são operações independentes.

Abra mobile.html no mesmo endereço HTTPS e navegador. Confira prédio, competência e a indicação “Pronto para leitura offline”. Salve esse endereço ou adicione a tela de leitura à tela inicial. Em modo avião, feche e reabra a leitura. O indicador “Sem conexão” é esperado. O painel oferece “Abrir leitura offline do celular” com acesso direto. Ao voltar da coleta, toque em “Sincronizar agora” ou entregue o BKP móvel ao painel. Confira os apartamentos recebidos antes do fechamento.

## Supabase

Esta versão dispensa migração SQL. Preserve o projeto e a configuração existentes. Para instalações novas, consulte as instruções da pasta Supabase.

## GitHub

Copie os arquivos da pasta GitHub para os caminhos correspondentes do repositório. Confira as alterações em backup-storage.js, backup-validator.js, offline-start.js, app.js, mobile.js, sync.js, consulta.js, portal-sindico, páginas de entrada, cache offline, iniciador e empacotador. Execute os testes antes de publicar.

## Aprovação da atualização

Confira a versão 5.3.51, restaure o arquivo e compare os dados anotados. Se houver aviso de armazenamento cheio, preserve o BKP e confira o espaço do perfil. No celular, confira uma transferência de teste. Antes de emitir cobranças em lote, compare uma prévia com o fechamento. Verifique o portal a partir do endereço publicado.

## Retorno se necessário

Exporte as alterações novas e mantenha os dois pacotes. Abra a versão 5.3.50 em perfil separado com o BKP comum. O banco offline local da versão nova usa esquema 2. Use o perfil anterior preservado ou um perfil separado ao voltar para a versão antiga. Reconcilie as leituras pendentes antes de retomar o trabalho.
