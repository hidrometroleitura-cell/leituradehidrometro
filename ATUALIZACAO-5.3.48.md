# Atualizar para a versão 5.3.48

Correção do seletor de BKP desativado e da mensagem Inicialização bloqueada Limpeza incompleta no site publicado. O iniciador não exige mais marcas de limpeza de sessões anteriores e não apaga automaticamente dados, conexões, filas, fotos, caches ou bancos de recuperação.

## Antes de começar

1. Preserve os BKPs existentes e a pasta do programa anterior. Não limpe os dados do navegador para tentar desbloquear a tela.
2. Interrompa temporariamente novas alterações nos aparelhos durante a publicação dos arquivos.
3. Esta correção não requer SQL novo. O esquema do portal criado na v5.3.47 continua em uso; não execute o SQL novamente por causa desta atualização.
4. Arquivo principal alterado: offline-start.js. Identificações de versão, manifesto e cache foram atualizadas. O aplicativo, o portal e os testes anteriores foram preservados.

## Computador

1. Extraia o ZIP completo em uma nova pasta e abra KR2MELO-v5.3.48-Offline.exe.
2. Na abertura, escolha um BKP completo, ou use Continuar com dados deste navegador se essa opção estiver disponível e os dados forem os corretos.
3. Se quiser trocar a base, use primeiro Baixar BKP dos dados salvos. A importação de outro BKP pede confirmação e tenta guardar uma cópia local anterior antes de substituir a base.
4. Confira prédio, mês, APTs, leituras e valores. Registros móveis locais mais recentes continuam preservados e podem ser recuperados pelo painel; confira o resultado após importar uma base antiga.
5. Gere BKP ao terminar. Se houver outra sessão ativa, recarregue e confira qual janela está em uso antes de continuar a editar.

## Netlify e celular

1. Abra o mesmo projeto Netlify da instalação e publique a pasta Netlify completa da v5.3.48 na área Deploys. Se o site acompanha o GitHub, use esse fluxo e aguarde o deploy.
2. No endereço habitual do painel, faça Ctrl+F5 no computador ou feche e reabra a página no celular.
3. Confira v5.3.48 na tela. Se ainda aparecer v5.3.47, a atualização não chegou a essa página; confira o projeto e o deploy antes de mexer nos dados do navegador.
4. O seletor Escolher arquivo BKP deve estar disponível. Com uma base válida salva, também há Continuar com dados deste navegador e Baixar BKP dos dados salvos.
5. Se houver erro de carregamento de arquivo, corrija o deploy e use Tentar novamente. Não apague armazenamento local ou banco de recuperação.
6. Projetos que publicam somente o portal do síndico não têm a tela de inicialização do painel. Mantenha o formato e o endereço do portal separado se esse é seu caso.

## Supabase

1. Não há migração para a v5.3.48. Preserve as tabelas e as permissões já configuradas.
2. Se você já executou supabase-portal-v5.3.47.sql e obteve anon_pode_listar=false e anon_pode_consultar_com_token=true, não precisa repetir esse SQL para corrigir o botão BKP.
3. O SQL da v5.3.47 continua na entrega para instalações que ainda não configuraram o portal. Essa é uma tarefa separada da correção de inicialização.
4. Depois de abrir a base correta, confira a conta de operação e teste a sincronização antes do primeiro envio de dados reais.

## GitHub

1. Atualize os arquivos do repositório pelo conteúdo da pasta GitHub, preservando os caminhos e o ramo usado pelo Netlify.
2. Confira a substituição de offline-start.js e a versão 5.3.48 nos arquivos de identificação.
3. Execute os três testes: node tests/test-startup.cjs, node tests/test-reading-average.cjs e node tests/test-sindico-sync.cjs.
4. Registre as alterações e acompanhe o deploy correspondente. Não publique BKPs nem dados privados.

## Aprovação da atualização

1. Confira a abertura em uma sessão que antes mostrava Limpeza incompleta. O seletor deve estar habilitado, sem exigir exclusão de dados.
2. Se houver base salva, baixe seu BKP e confira a opção de continuar com ela.
3. Selecione um BKP válido, confira a prévia e confirme a importação. Se houver substituição de base, confira a confirmação e preserve a cópia anterior.
4. Cancele uma substituição em uma cópia de teste: a base atual deve permanecer disponível.
5. Confira dados, sincronização e portal; guarde BKP final.

## Retorno se necessário

1. Baixe o BKP dos dados mais recentes antes de voltar o aplicativo.
2. Não volte à abertura da v5.3.47 na mesma origem se houver risco de ela iniciar a antiga rotina de limpeza. Prefira preservar o navegador e pedir suporte para o erro da v5.3.48.
3. Se precisar republicar arquivos anteriores, mantenha a cópia dos dados e teste o comportamento em uma origem isolada antes de usar a instalação com trabalho real.
4. A versão não aplica SQL novo, portanto não há reversão de banco associada a esta correção.

## Validação realizada

14 cenários automatizados do iniciador aprovados: sessão antiga sem marca de limpeza, nuvem sem base, base existente, importação, cancelamento, cópia anterior, falha de armazenamento, falha de arquivo e troca de sessão. Os 19 testes de médias e os testes simulados do portal também foram executados. Os testes de inicialização usam DOM e armazenamento simulados; a abertura visual no endereço real e a sincronização real precisam ser confirmadas após a publicação.
