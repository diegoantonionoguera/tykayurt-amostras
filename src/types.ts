export type Product = {
  id: string
  title: string
  code: string
  detail: string
  description: string
  image: string
  alt: string
  regularPrice: number
  promoPrice: number
  badge?: string
}

export type CartItem = {
  product: Product
  quantity: number
}

export type DeliveryMode = "RETIRADA" | "ENTREGA"

export type FolderSheet = {
  id: string
  image: string
  alt?: string
  code?: string
  title: string
  detail?: string
  product: Product
}
