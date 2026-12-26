import type { Product, FolderSheet } from "../types"

export const PRODUCTS: Product[] = [
  {
    id: "morango",
    title: "Iogurte de Morango",
    code: "Sabor 01",
    detail: "Morangos frescos & calda artesanal",
    description: "Camadas generosas de morangos selecionados e base cremosa tradicional TykaYurt.",
    image: "/images/morango.jpg",
    alt: "Pote de Iogurte Artesanal TykaYurt sabor Morango com pedaços frescos e calda",
    badge: "Mais Pedido",
  },
  {
    id: "abacaxi",
    title: "Iogurte de Abacaxi",
    code: "Sabor 02",
    detail: "Calda de abacaxi caramelizado",
    description: "Equilíbrio perfeito entre a acidez natural do abacaxi fresco e a doçura aveludada.",
    image: "/images/abacaxi.jpg",
    alt: "Pote de Iogurte Artesanal TykaYurt sabor Abacaxi com calda em pedaços",
    badge: "Refrescante",
  },
  {
    id: "pessego",
    title: "Iogurte de Pêssego",
    code: "Sabor 03",
    detail: "Pedaços suculentos de pêssego",
    description: "Sabor suave e aromático com calda artesanal de pêssegos selecionados.",
    image: "/images/pessego.jpg",
    alt: "Pote de Iogurte Artesanal TykaYurt sabor Pêssego em calda cremosa",
    badge: "Favorito",
  },
  {
    id: "amora",
    title: "Iogurte de Amora",
    code: "Sabor 04",
    detail: "Amoras silvestres inteiras",
    description: "Frutas escuras antioxidantes com textura densa, cor vibrante e toque rústico.",
    image: "/images/amora.jpg",
    alt: "Pote de Iogurte Artesanal TykaYurt sabor Amora com amoras silvestres",
    badge: "Silvestre",
  },
]

export const FOLDER_SHEETS: FolderSheet[] = PRODUCTS.map((p) => ({
  id: p.id,
  image: p.image,
  alt: p.alt,
  code: p.code,
  title: p.title,
  detail: p.detail,
  product: p,
}))
