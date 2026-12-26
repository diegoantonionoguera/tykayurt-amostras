export type Campaign = {
  code: string
  neighborhood: string
}

export const BUSINESS_CONFIG = {
  brand: {
    name: "TykaYurt",
    tagline: "Iogurte Artesanal",
    motto: "Delicie-se sem culpa",
    instagram: "@tykayurt_oficial",
  },
  contact: {
    whatsappNumber: "554191731323",
    whatsappDisplay: "(41) 9173-1323",
  },
  pricing: {
    regularUnitPrice: 20,
    couponUnitPrice: 15,
    trioQuantity: 3,
    trioPrice: 49.9,
    // TODO dono: confirmar preço regular, cupom e valor/regra do trio.
  },
  delivery: {
    pickupLabel: "Retirada",
    deliveryLabel: "Entrega",
    pickupFeeLabel: "Taxa de Retirada",
    deliveryFeeLabel: "Taxa de Entrega",
    pickupFeeValue: "R$ 0,00",
    deliveryFeeValue: "A combinar",
    customerDeliveryNotice: "A entrega é por conta do cliente.",
    // TODO dono: confirmar textos e regra de retirada/entrega.
  },
  campaigns: {
    BQ0601: { code: "BQ0601", neighborhood: "Boqueirão" },
    HA1301: { code: "HA1301", neighborhood: "Hauer" },
    BQ2001: { code: "BQ2001", neighborhood: "Boqueirão" },
    HA2701: { code: "HA2701", neighborhood: "Hauer" },
  } satisfies Record<string, Campaign>,
  ga4MeasurementId: "", // TODO dono: confirmar ID do GA4.
} as const

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value)
}

export type OrderPricing = {
  unitCount: number
  trioCount: number
  looseUnitCount: number
  subtotal: number
  trioTotal: number
  looseUnitsTotal: number
  total: number
  discount: number
}

export function calculateOrderPricing(unitCount: number): OrderPricing {
  const { regularUnitPrice, couponUnitPrice, trioQuantity, trioPrice } = BUSINESS_CONFIG.pricing
  const trioCount = Math.floor(unitCount / trioQuantity)
  const looseUnitCount = unitCount % trioQuantity
  const subtotal = unitCount * regularUnitPrice
  const trioTotal = trioCount * trioPrice
  const looseUnitsTotal = looseUnitCount * couponUnitPrice
  const total = trioTotal + looseUnitsTotal

  return {
    unitCount,
    trioCount,
    looseUnitCount,
    subtotal,
    trioTotal,
    looseUnitsTotal,
    total,
    discount: Math.max(0, subtotal - total),
  }
}

export function resolveCampaign(search: string): Campaign | null {
  const rawCode = new URLSearchParams(search).get("c")?.trim().toUpperCase()
  if (!rawCode) {
    try {
      window.sessionStorage.removeItem("tyk-campaign")
    } catch {
      // The page still works when browser storage is unavailable.
    }
    return null
  }

  const campaign = BUSINESS_CONFIG.campaigns[rawCode as keyof typeof BUSINESS_CONFIG.campaigns] ?? null
  try {
    if (campaign) window.sessionStorage.setItem("tyk-campaign", campaign.code)
    else window.sessionStorage.removeItem("tyk-campaign")
  } catch {
    // The page still works when browser storage is unavailable.
  }
  return campaign
}

type TrackingValue = string | number | boolean | null | undefined

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

export function track(eventName: string, data: Record<string, TrackingValue> = {}): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return
  window.gtag("event", eventName, data)
}
