import * as React from "react"
import { Product } from "./types"
import { PRODUCTS, FOLDER_SHEETS, BRAND_CONFIG } from "./data/products"
import { FrostedFolderLookbook } from "./components/FrostedFolderLookbook"
import { TerminalReceipt } from "./components/TerminalReceipt"

export function App() {
  const [view, setView] = React.useState<"lookbook" | "terminal">("lookbook")
  const [selectedProduct, setSelectedProduct] = React.useState<Product>(PRODUCTS[0])
  const [isFolderOpen, setIsFolderOpen] = React.useState<boolean>(false)

  // Sincroniza com hash para suporte ao botão 'Voltar' do navegador no celular
  React.useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === "#pedido") {
        setView("terminal")
      } else {
        setView("lookbook")
      }
    }

    if (window.location.hash === "#pedido") {
      setView("terminal")
    }

    window.addEventListener("hashchange", handleHash)
    return () => window.removeEventListener("hashchange", handleHash)
  }, [])

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product)
    window.location.hash = "pedido"
    setView("terminal")
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleBackToLookbook = () => {
    window.location.hash = ""
    setView("lookbook")
    setIsFolderOpen(true) // Mantém a pasta aberta para facilitar explorar outros sabores
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="app-viewport">
      {view === "lookbook" ? (
        <div className="view-transition-wrap">
          {/* Barra Flutuante de Identidade */}
          <div className="brand-float-nav">
            <img src="/images/isologo.jpg" alt="Logo" className="brand-float-logo" />
            <span className="brand-float-title">{BRAND_CONFIG.name}</span>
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
            tint="#1d7558"
            paper="#fff9e9"
            background="#080b09"
            defaultOpen={isFolderOpen}
            onOpenChange={setIsFolderOpen}
            onSelectProduct={handleSelectProduct}
            height="100svh"
          />
        </div>
      ) : (
        <div className="view-transition-wrap">
          <TerminalReceipt
            initialProduct={selectedProduct}
            onBackToLookbook={handleBackToLookbook}
          />
        </div>
      )}
    </div>
  )
}

export default App
