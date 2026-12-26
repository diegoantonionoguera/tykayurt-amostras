import * as React from "react"
import type { Product } from "./types"
import { PRODUCTS, FOLDER_SHEETS } from "./data/products"
import { BUSINESS_CONFIG, resolveCampaign, track } from "./config"
import { FrostedFolderLookbook } from "./components/FrostedFolderLookbook"
import type { ProductSelectionOrigin } from "./components/FrostedFolderLookbook"
import { TerminalReceipt } from "./components/TerminalReceipt"

type ProductTransition = {
  product: Product
  origin: ProductSelectionOrigin
}

export function App() {
  const [view, setView] = React.useState<"lookbook" | "terminal">("lookbook")
  const [selectedProduct, setSelectedProduct] = React.useState<Product>(PRODUCTS[0])
  const [isFolderOpen, setIsFolderOpen] = React.useState<boolean>(false)
  const [campaign] = React.useState(() => resolveCampaign(window.location.search))
  const [productTransition, setProductTransition] = React.useState<ProductTransition | null>(null)
  const transitionTimer = React.useRef<number | null>(null)
  const orderSectionRef = React.useRef<HTMLDivElement | null>(null)

  const handleFolderOpenChange = React.useCallback((open: boolean) => {
    if (open) track("folder_open", { campaign_code: campaign?.code })
    setIsFolderOpen(open)
  }, [campaign])

  React.useEffect(() => () => {
    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current)
    }
  }, [])

  React.useEffect(() => {
    if (view === "terminal") {
      orderSectionRef.current?.focus({ preventScroll: true })
      orderSectionRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      })
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [view])

  const handleSelectProduct = (product: Product, origin: ProductSelectionOrigin) => {
    track("flavor_select", { flavor_id: product.id, campaign_code: campaign?.code })
    setSelectedProduct(product)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setView("terminal")
      return
    }

    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current)
    }
    setProductTransition({ product, origin })
    transitionTimer.current = window.setTimeout(() => {
      setProductTransition(null)
      setView("terminal")
      transitionTimer.current = null
    }, 1050)
  }

  return (
    <div className="app-viewport">
      <div className="view-transition-wrap" aria-hidden={view !== "lookbook"}>
          {/* Barra Flutuante de Identidade */}
          <div className="brand-float-nav">
            <img src="/images/isologo.jpg" alt="Logo" className="brand-float-logo" />
            <span className="brand-float-title">{BUSINESS_CONFIG.brand.name}</span>
            <span className="brand-float-badge">Amostras</span>
          </div>

          <FrostedFolderLookbook
            title="Agora que Experimentou,"
            subtitle="qual prefere?"
            line="Toque na pasta para abrir os sabores"
            footer="TykaYurt · Delicie-se sem culpa"
            wordmark="TykaYurt"
            sheets={FOLDER_SHEETS}
            openLabel="Toque para abrir a pasta"
            closeLabel="Fechar pasta"
            tint="#4A2A78"
            paper="#FAF5E9"
            background="#FAF5E9"
            defaultOpen={isFolderOpen}
            onOpenChange={handleFolderOpenChange}
            onSelectProduct={handleSelectProduct}
            height="100svh"
          />
      </div>
      {view === "terminal" && (
        <div className="view-transition-wrap order-section" id="pedido" ref={orderSectionRef} tabIndex={-1}>
          <TerminalReceipt
            initialProduct={selectedProduct}
            campaign={campaign}
          />
        </div>
      )}
      {productTransition && (
        <div className="order-transition" role="status" aria-live="polite" aria-atomic="true">
          <div className="transition-copy">
            <span>Preparando seu pedido</span>
            <strong>{productTransition.product.title}</strong>
          </div>
          <div className="transition-stage" aria-hidden="true">
            <div className="transition-printer-top">
              <div className="transition-printer-brand">
                <img src="/images/isologo.jpg" alt="" />
                <span>TykaYurt</span>
              </div>
              <div className="transition-printer-screen">
                <span>pedido artesanal</span>
                <i />
              </div>
            </div>
            <div className="transition-printer-slot" />
            <div className="transition-printer-base">
              <span />
            </div>
          </div>
          <img
            className="transition-product"
            src={productTransition.product.image}
            alt=""
            style={{
              "--product-origin-x": `${productTransition.origin.left + productTransition.origin.width / 2}px`,
              "--product-origin-y": `${productTransition.origin.top + productTransition.origin.height / 2}px`,
              "--product-origin-width": `${productTransition.origin.width}px`,
              "--product-origin-height": `${productTransition.origin.height}px`,
              "--product-travel-x": `${window.innerWidth / 2 - productTransition.origin.left - productTransition.origin.width / 2}px`,
              "--product-travel-y": `${window.innerHeight / 2 + 53 - productTransition.origin.top - productTransition.origin.height / 2}px`,
            } as React.CSSProperties}
          />
        </div>
      )}
    </div>
  )
}

export default App
