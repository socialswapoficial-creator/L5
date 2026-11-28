# Programa de envio da L5

Use Node.js 22+ e WAHA local em 127.0.0.1:3000, protegido por chave. Pareie apenas um número de teste inicialmente.

Configure L5_WORKER_TOKEN como segredo da Edge Function e como variável de ambiente no PC. Use o mesmo valor aleatório, com pelo menos 32 caracteres. No PC configure também WAHA_API_KEY, WAHA_SESSION (opcional) e L5_PIX_KEY. Guarde as credenciais fora do Git.

Teste a conexão com `node worker/l5-worker.mjs`. O teste não consome a fila. Para acionar o envio use `node worker/l5-worker.mjs --live` somente após conferir o número conectado e os destinatários autorizados.

O programa consulta cobranças já cadastradas na fila via API. O envio depende de o PC, a internet e a sessão do WhatsApp ficarem ativos. Em caso de resultado de envio incerto não há reenvio automático. Confira itens em processamento antes de reenviar.

Recebimento de comprovantes, criação recorrente de cobranças e avisos de jogo são integrações separadas.
