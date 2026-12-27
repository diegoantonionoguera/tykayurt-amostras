# TykaYurt — Landing Page QR Code (Amostras & Cupom de 1ª Compra)

Landing page interativa mobile-first desenvolvida em React + TypeScript + Vite para os cartões com QR Code da **TykaYurt**..

## Fluxo do Cliente
1. **Capa Translúcida 3D (`FrostedFolderLookbook`)**: Abre com física de molas, reflexo translúcido, clipe metálico e apresentação dos 4 sabores artesanais (**Morango, Abacaxi, Pêssego e Amora**).
2. **Terminal POS & Cupom (`TerminalReceipt`)**: Ao tocar em qualquer sabor, o cliente segue para o terminal verde TykaYurt já com o **Cupom de 1ª Compra por R$ 15,00** aplicado, podendo ajustar quantidade, modalidade (Retirada/Entrega), emitir o cupom fiscal animado e enviar o pedido direto no WhatsApp `(41) 9173-1323`.

## Desenvolvimento Local
```bash
npm install
npm run dev
```

## Build de Produção
```bash
npm run build
```
O build gera os arquivos estáticos na pasta `dist/`.

## Publicação no Cloudflare Pages (Gratuito)
1. Suba este repositório para o **GitHub**.
2. No painel do **Cloudflare Pages**, clique em **Create a project > Connect to Git**.
3. Selecione o repositório e configure:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Clique em **Save and Deploy**.
