# Relatório de execução — TykaYurt Amostras

Data: 26/12/2026  
Status: **Ponto de Controle 1 — aguardando revisão e confirmação do dono**

## Fase 0 — Backup e linha de base

- Backup em `C:\Users\diego\Downloads\TykaYurt\tykayurt-amostras-backup-2026-12-26`.
- Contagem conferida: **63 arquivos** na origem e **63 arquivos** no backup; `node_modules` e `dist` foram excluídos.
- Build de linha de base passou com `npm run build -- --configLoader runner`.
- Linha de base: JS **264.351 B**, CSS **28.839 B**, imagens em `public/images` **1.420.772 B** (6 arquivos).
- Dependências: `motion` **15.0.3**, `animejs` **4.5.0**. O Anime.js anterior foi alinhado à major 4.
- Nenhuma dependência adicional foi instalada.

## Fases 1 e 2 — Campanhas, medição e configuração

- `?c=` aceita somente `BQ0601`, `HA1301`, `BQ2001` e `HA2701`; códigos ausentes ou inválidos seguem sem campanha/bairro. Código válido fica em `sessionStorage` como `tyk-campaign`.
- Bairro/código aparecem no terminal e no cupom; o WhatsApp recebe a linha de campanha. Pedidos com campanha usam código sequencial por sessão, por exemplo `BQ0601-01`; sem campanha mantêm `TYK-###`.
- `track(evento, dados)` chama `window.gtag` somente quando a função existe. ID GA4 permanece vazio e marcado para confirmação.
- Preços, trio, WhatsApp, campanhas e textos de modalidade foram centralizados em `src/config.ts`. `promoPrice` e preços duplicados foram removidos de `src/data/products.ts` e do tipo `Product`.
- A regra atualmente configurada é cada trio completo por R$ 49,90 e cada unidade fora do trio por R$ 15,00. Os valores comerciais e a regra de entrega permanecem marcados `TODO dono: confirmar`.
- O cupom e o WhatsApp mostram separadamente trio e unidades avulsas. Status foi alterado para “Pedido pelo WhatsApp”.
- Após a referência enviada pelo dono, a silhueta original da impressora foi restaurada: carcaça arredondada, tela embutida, seletores em duas colunas e fenda inferior. A adaptação mantém a paleta TykaYurt e não adiciona tampa/faixa ao corpo. A escolha combinada de sabores permanece.

### Tabela de preços calculada

| Unidades | Total |
| ---: | ---: |
| 0 | R$ 0,00 |
| 1 | R$ 15,00 |
| 2 | R$ 30,00 |
| 3 | R$ 49,90 |
| 4 | R$ 64,90 |
| 5 | R$ 79,90 |
| 6 | R$ 99,80 |
| 7 | R$ 114,80 |
| 8 | R$ 129,80 |
| 9 | R$ 149,70 |

### Exemplos de mensagem

- **Com campanha `BQ0601`:** `PEDIDO #BQ0601-01`; 1 Morango + 1 Abacaxi + 1 Amora; `Campanha: BQ0601 (Boqueirão)`; `Trio: R$ 49,90`; subtotal R$ 60,00; desconto R$ 10,10; total R$ 49,90; modalidade Retirada.
- **Sem campanha:** `PEDIDO #TYK-482`; 1 Pêssego; unidades avulsas R$ 15,00; subtotal R$ 20,00; desconto R$ 5,00; total R$ 15,00; modalidade Retirada. `TYK-482` é apenas um exemplo.

## Build após as Fases 1 e 2 e correção da impressora

- `npm run build -- --configLoader runner`: **passou**.
- Build final deste ponto de controle, após restaurar a disposição original dos sabores e quantidade na impressora: JS **266.624 B**; CSS **29.384 B**; imagens **1.420.772 B**.
- Em relação à linha de base, o JS ficou 2.273 B maior e o CSS 545 B maior. Motion e Anime.js ainda não foram importados no bundle; a redução do bundle inicial fica para a fase de implementação da animação.

## Arquivos alterados

- `package.json`, `package-lock.json`
- `src/config.ts` (novo)
- `src/App.tsx`
- `src/components/FrostedFolderLookbook.tsx`
- `src/components/TerminalReceipt.tsx`
- `src/data/products.ts`
- `src/types.ts`

## Aguardando confirmação do dono

- Confirmar preço regular, preço avulso/cupom e regra/valor do trio.
- Confirmar retirada, entrega e respectivas mensagens/taxas.
- Confirmar se as imagens atuais podem continuar, incluindo o rótulo de pêssego com telefone divergente.
- Informar o ID GA4 se quiser habilitar o envio; nenhum ID foi inventado.

Fases 3 a 8 não foram iniciadas. Não foram feitas capturas nem testes completos de navegador. O dono solicitou commit e push depois do Ponto de Controle 1; nenhuma publicação/deploy foi solicitado ou executado.
