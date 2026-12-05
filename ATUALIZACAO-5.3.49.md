# Atualizar para a versão 5.3.49

Observação individual dos boletos com fonte maior de 10 px, vermelha (#d00000) e em negrito. A formatação vale para a prévia e impressão colorida. O campo de edição da mensagem usa 15 px e vermelho. Observações gerais e textos de multas mantêm a apresentação anterior.

## Antes de começar

1. Baixe e guarde seu BKP atualizado antes de trocar os arquivos.
2. A alteração é visual; os valores e as observações salvas continuam sendo os mesmos.
3. Foram alterados app.js e styles.css, além das identificações de versão. Não há SQL novo nem mudança de esquema.

## Computador

1. Extraia o ZIP completo em nova pasta e abra KR2MELO-v5.3.49-Offline.exe.
2. Continue com a base correta do navegador ou importe seu BKP e confira prédio, competência e valores.
3. Abra Boletos, preencha a observação individual do APT e confira a prévia.
4. Imprima uma folha de teste antes do lote. A impressora precisa estar configurada para impressão colorida para reproduzir o vermelho.

## Netlify e celular

1. Publique a pasta Netlify no mesmo projeto existente, ou atualize pelo GitHub se essa é sua origem de publicação.
2. Aguarde o deploy e recarregue o painel com Ctrl+F5. Confira v5.3.49.
3. Abra Boletos e confira a observação individual maior e vermelha.
4. Não é necessário limpar armazenamento nem recriar o site. No celular, reabra o endereço habitual.

## Supabase

1. Não execute SQL por causa desta atualização. As tabelas, políticas e funções existentes são mantidas.
2. O SQL da v5.3.47 continua na pasta para instalações do portal ainda não configuradas; não precisa ser reaplicado para mudar a fonte.

## GitHub

1. Atualize o conteúdo da pasta GitHub preservando os caminhos.
2. Revise app.js e styles.css. A classe bill-note-individual identifica somente a mensagem individual, sem depender de comparar textos iguais.
3. Registre a versão e acompanhe o deploy se houver integração com Netlify.

## Aprovação da atualização

1. Emita uma prévia com mensagem individual em mais de uma linha e confira o vermelho e a fonte maior.
2. Confira que as observações gerais mantêm sua aparência, mesmo que tenham texto igual ao de uma mensagem individual.
3. Confira outro apartamento para confirmar que cada mensagem continua no boleto correto.
4. Confira a folha de impressão antes de emitir o lote, sobretudo quando houver muitos adicionais e avisos.

## Retorno se necessário

1. Preserve o BKP atualizado e retorne aos arquivos da v5.3.48 se necessário.
2. No Netlify, republique a pasta anterior no mesmo projeto; no computador, use a pasta anterior preservada.
3. Não há mudança de banco a reverter.

## Validação realizada

Sintaxe JavaScript conferida. Verificação das funções reais de montagem das observações confirmou destaque somente das linhas individuais, incluindo o caso de texto repetido em observação geral. A conferência de impressão utiliza dados fictícios; valide também uma folha com seus avisos reais e a configuração de cores da sua impressora.
