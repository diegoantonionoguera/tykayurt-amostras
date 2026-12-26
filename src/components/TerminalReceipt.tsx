import * as React from "react"
import { Product, DeliveryMode } from "../types"
import { PRODUCTS, BRAND_CONFIG } from "../data/products"

export type TerminalReceiptProps = {
  initialProduct?: Product
}

export function TerminalReceipt({ initialProduct = PRODUCTS[0] }: TerminalReceiptProps) {
  const [flavorQuantities, setFlavorQuantities] = React.useState<Record<string, number>>(() => ({ [initialProduct.id]: 1 }))
  const [deliveryMode, setDeliveryMode] = React.useState<DeliveryMode>("RETIRADA")
  const [customerName, setCustomerName] = React.useState<string>("")
  const [orderDescription, setOrderDescription] = React.useState<string>("")
  const [orderCode, setOrderCode] = React.useState<string>("TYK-842")
  const [isEmitted, setIsEmitted] = React.useState<boolean>(false)
  const [actionsReady, setActionsReady] = React.useState<boolean>(false)
  const [printCycle, setPrintCycle] = React.useState(0)
  const [isPrinterOpen, setIsPrinterOpen] = React.useState(false)
  const actionTimer = React.useRef<number | null>(null)
  const terminalRef = React.useRef<HTMLDivElement | null>(null)

  // Atualiza produto selecionado se a prop mudar
  React.useEffect(() => {
    if (initialProduct) {
      setFlavorQuantities({ [initialProduct.id]: 1 })
    }
  }, [initialProduct])

  // Gera número aleatório de pedido na montagem
  React.useEffect(() => {
    const randomNum = Math.floor(100 + Math.random() * 900)
    setOrderCode(`TYK-${randomNum}`)
  }, [])

  React.useEffect(() => {
    const terminal = terminalRef.current
    if (!terminal) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsPrinterOpen(true)
        observer.disconnect()
      }
    }, { threshold: 0.2 })
    observer.observe(terminal)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => () => {
    if (actionTimer.current !== null) window.clearTimeout(actionTimer.current)
  }, [])

  const orderItems = PRODUCTS
    .filter((product) => (flavorQuantities[product.id] ?? 0) > 0)
    .map((product) => ({ product, quantity: flavorQuantities[product.id] }))
  const unitCount = orderItems.reduce((sum, item) => sum + item.quantity, 0)

  const todayStr = React.useMemo(() => {
    const d = new Date()
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }, [])

  // Três unidades formam um combo por R$ 49,90; avulsos mantêm o cupom atual.
  const subtotal = orderItems.reduce((sum, item) => sum + item.quantity * item.product.regularPrice, 0)
  const trioCount = Math.floor(unitCount / 3)
  const remainingUnits = unitCount % 3
  const total = trioCount > 0
    ? trioCount * 49.9 + remainingUnits * BRAND_CONFIG.regularValue
    : Math.max(0, subtotal - Math.min(BRAND_CONFIG.discountValue, subtotal))
  const discount = Math.max(0, subtotal - total)

  const handleEmitirPedido = () => {
    setIsEmitted(true)
    setActionsReady(false)
    setPrintCycle((cycle) => cycle + 1)
    if (actionTimer.current !== null) window.clearTimeout(actionTimer.current)
    actionTimer.current = window.setTimeout(() => {
      setActionsReady(true)
      actionTimer.current = null
    }, 5000)
  }

  const handlePrint = () => {
    window.print()
  }

  // Mensagem para o WhatsApp
  const whatsappUrl = React.useMemo(() => {
    const greeting = customerName ? `Olá TykaYurt, me chamo ${customerName}!` : "Olá TykaYurt!"
    const msg =
      `${greeting} Acabei de experimentar a amostra e vim pelo QR Code do cartão garantir meu *Cupom de Primeira Compra*!\n\n` +
      `🍓 *PEDIDO #${orderCode}*\n` +
      `${orderItems.map((item) => `• ${item.quantity}x ${item.product.title}`).join("\n")}\n` +
      (orderDescription.trim() ? `• Observações: ${orderDescription.trim()}\n` : "") +
      `• Subtotal: R$ ${subtotal.toFixed(2).replace(".", ",")}\n` +
      `• Desconto promocional: -R$ ${discount.toFixed(2).replace(".", ",")}\n` +
      `• *TOTAL A PAGAR: R$ ${total.toFixed(2).replace(".", ",")}*\n\n` +
      `📍 *Modalidade:* ${deliveryMode}${deliveryMode === "ENTREGA" ? " (por conta do cliente)" : ""}\n` +
      `📅 *Data:* ${todayStr}\n\n` +
      `Como posso concluir o pagamento e a retirada?`

    return `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`
  }, [customerName, orderDescription, orderCode, orderItems, subtotal, discount, total, deliveryMode, todayStr])

  return (
    <div className="tr-wrapper">
      <div className="tr-nav-bar">
        <div className="tr-badge-live">
          <span className="dot" />
          <span>Atendimento Aberto</span>
        </div>
      </div>

      <div className="tr-container">
        {/* TERMINAL POS */}
        <div ref={terminalRef} className={`tr-terminal${isPrinterOpen ? " is-printer-open" : ""}`}>
          <div className="tr-printer-brandbar">
            <img src="/images/isologo.jpg" alt="" />
            <div className="tr-printer-brandcopy">
              <strong>TykaYurt</strong>
              <span>Impressora de pedidos</span>
            </div>
            <span className="tr-printer-online"><i /> Online</span>
          </div>
          <div className="tr-screen">
            <div className="tr-screen-left">
              <small>Total do pedido</small>
              <div className="tr-total">R$ {total.toFixed(2).replace(".", ",")}</div>
              <div className="tr-sub-note">
                (De R$ {subtotal.toFixed(2).replace(".", ",")} por R$ {total.toFixed(2).replace(".", ",")})
              </div>
            </div>

            <div className="tr-status">
              <span>{BRAND_CONFIG.name}</span>
              <span className="tr-dot"></span>
            </div>
          </div>

          <div className="tr-flavor-selector">
            <label className="tr-label">Escolha seus sabores</label>
            <p className="tr-flavor-help">Combine como quiser. Ao escolher 3 potes, o total fica R$ 49,90.</p>
            <div className="tr-flavor-grid">
              {PRODUCTS.map((product) => {
                const flavorQuantity = flavorQuantities[product.id] ?? 0
                return (
                  <div className={`tr-flavor-option tr-pill-${product.id}${flavorQuantity > 0 ? " active" : ""}`} key={product.id}>
                    <button
                      type="button"
                      className="tr-flavor-pick"
                      aria-pressed={flavorQuantity > 0}
                      onClick={() => setFlavorQuantities((current) => ({ ...current, [product.id]: flavorQuantity > 0 ? 0 : 1 }))}
                    >
                      <img src={product.image} alt="" />
                      <span>{product.title.replace("Iogurte de ", "")}</span>
                      <small>{flavorQuantity > 0 ? "Selecionado" : "Adicionar"}</small>
                    </button>
                    {flavorQuantity > 0 && (
                      <div className="tr-flavor-quantity" aria-label={`Quantidade de ${product.title}`}>
                        <button type="button" aria-label={`Diminuir ${product.title}`} onClick={() => setFlavorQuantities((current) => ({ ...current, [product.id]: Math.max(0, flavorQuantity - 1) }))}>−</button>
                        <span>{flavorQuantity}</span>
                        <button type="button" aria-label={`Aumentar ${product.title}`} onClick={() => setFlavorQuantities((current) => ({ ...current, [product.id]: flavorQuantity + 1 }))}>+</button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="tr-selection-count" aria-live="polite">
              {unitCount === 0 ? "Adicione pelo menos um sabor para continuar." : `${unitCount} ${unitCount === 1 ? "unidade selecionada" : "unidades selecionadas"}`}
            </div>
          </div>

          {/* QUANTIDADE E MODALIDADE */}
          <div className="tr-row-config">
            <div className="tr-mode-box">
              <label className="tr-label">Modalidade:</label>
              <div className="tr-mode-buttons">
                <button
                  type="button"
                  className={deliveryMode === "RETIRADA" ? "active" : ""}
                  aria-pressed={deliveryMode === "RETIRADA"}
                  onClick={() => setDeliveryMode("RETIRADA")}
                >
                  Retirada
                </button>
                <button
                  type="button"
                  className={deliveryMode === "ENTREGA" ? "active" : ""}
                  aria-pressed={deliveryMode === "ENTREGA"}
                  onClick={() => setDeliveryMode("ENTREGA")}
                >
                  Entrega
                </button>
              </div>
              {deliveryMode === "ENTREGA" && (
                <div className="tr-delivery-notice" role="status" aria-live="polite">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.5 18.5 12 21M12 3C9.5 5.5 8.5 8.5 8.5 12s1 6.5 3.5 9" />
                  </svg>
                  <span>A entrega é por conta do cliente.</span>
                </div>
              )}
            </div>
          </div>

          <div className="tr-input-box">
            <label className="tr-label" htmlFor="cust-name">Seu Nome (opcional):</label>
            <input
              id="cust-name"
              type="text"
              placeholder="Digite seu nome para o cupom"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="tr-input"
            />
          </div>

          <div className="tr-input-box tr-description-box">
            <label className="tr-label" htmlFor="order-description">Descrição ou observações (opcional):</label>
            <textarea
              id="order-description"
              className="tr-input tr-description"
              placeholder="Ex.: prefiro retirar depois das 16h"
              value={orderDescription}
              onChange={(e) => setOrderDescription(e.target.value)}
              maxLength={500}
              rows={3}
            />
            <span className="tr-description-count">{orderDescription.length}/500</span>
          </div>

          {/* BOTÃO PRINCIPAL EMITIR */}
          <button type="button" className="tr-action" onClick={handleEmitirPedido} disabled={unitCount === 0}>
            {isEmitted ? "Reemitir Cupom" : "Emitir Pedido com Cupom"}
          </button>

          <div className="tr-printer" aria-hidden="true"></div>
        </div>

        {/* CUPOM FISCAL ARTESANAL */}
        {isEmitted && <div className="tr-receipt" id="cupom" key={printCycle}>
          <div className="tr-brand">
            <div className="tr-brand-logo-wrap">
              <img src="/images/isologo.jpg" alt="Logo TykaYurt" className="tr-receipt-logo" />
            </div>
            <h1>TykaYurt</h1>
            <p>IOGURTE ARTESANAL</p>
            <span className="tr-receipt-motto">“Delicie-se sem culpa”</span>
          </div>

          <hr className="tr-dashed" />

          <div className="tr-info">
            <span className="tr-order-code">PEDIDO #{orderCode}</span>
            <span>{todayStr}</span>
          </div>

          <div className="tr-info">
            <span>MODALIDADE</span>
            <span>{deliveryMode}</span>
          </div>

          {customerName.trim() && (
            <div className="tr-info">
              <span>CLIENTE</span>
              <span className="tr-name-val">{customerName}</span>
            </div>
          )}

          {orderDescription.trim() && (
            <div className="tr-order-note">
              <strong>OBSERVAÇÕES</strong>
              <p>{orderDescription.trim()}</p>
            </div>
          )}

          <hr className="tr-dashed" />

          <div className="tr-products">
            {orderItems.map((item) => (
              <div className="tr-product" key={item.product.id}>
                <span className="tr-product-name">{item.quantity}x {item.product.title}</span>
                <span className="tr-product-value">R$ {(item.quantity * item.product.regularPrice).toFixed(2).replace(".", ",")}</span>
              </div>
            ))}
            <div className="tr-coupon-line">
              <span className="tr-coupon-desc">★ DESCONTO PROMOCIONAL</span>
              <span className="tr-coupon-val">-R$ {discount.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>

          <hr className="tr-dashed" />

          <div className="tr-summary">
            <div>
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2).replace(".", ",")}</span>
            </div>

            <div>
              <span>Desconto primeira compra</span>
              <span className="tr-discount-badge">-R$ {discount.toFixed(2).replace(".", ",")}</span>
            </div>

            <div>
              <span>{deliveryMode === "RETIRADA" ? "Taxa de Retirada" : "Taxa de Entrega"}</span>
              <span>{deliveryMode === "RETIRADA" ? "R$ 0,00" : "A combinar"}</span>
            </div>

            <div className="tr-grand-total">
              <span>TOTAL A PAGAR</span>
              <span>R$ {total.toFixed(2).replace(".", ",")}</span>
            </div>
          </div>

          <hr className="tr-dashed" />

          <div className="tr-pickup">
            MODALIDADE: {deliveryMode}<br />
            Obrigado por experimentar TykaYurt!
          </div>

          <div className="tr-barcode" aria-hidden="true"></div>

          <div className="tr-footer">
            Se for pra comer iogurte,<br />
            que seja de verdade!
            <br /><br />
            <strong>{BRAND_CONFIG.instagram}</strong>
            <br />
            WhatsApp: {BRAND_CONFIG.whatsappDisplay}
          </div>

          {/* BOTÕES DE AÇÃO APÓS EMITIR O CUPOM */}
          {actionsReady ? <div className="tr-receipt-actions tr-actions-ready">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tr-btn-whatsapp"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
              </svg>
              <span>Enviar Pedido no WhatsApp</span>
            </a>

            <button type="button" className="tr-btn-print" onClick={handlePrint}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <path d="M6 14h12v8H6z" />
              </svg>
              <span>Imprimir / Salvar Cupom</span>
            </button>
          </div> : <div className="tr-printing-state" role="status" aria-live="polite">
            <span className="tr-printing-indicator" aria-hidden="true" />
            <span>Imprimindo seu cupom…</span>
            <div className="tr-printing-progress" aria-hidden="true"><span /></div>
          </div>}

          <div className="tr-bottom" aria-hidden="true"></div>
        </div>}
      </div>
    </div>
  )
}

export default TerminalReceipt
