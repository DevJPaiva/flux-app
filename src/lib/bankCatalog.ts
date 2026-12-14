import type { CardBrand, CardTone } from '../finance'

const LOGO_DEV_KEY = (import.meta.env?.VITE_LOGO_DEV_KEY as string | undefined)?.trim() || ''

export type BankEntry = {
  id: string
  name: string
  domain: string
  defaultTone: CardTone
}

export const BANK_CATALOG: BankEntry[] = [
  { id: 'nubank', name: 'Nubank', domain: 'nubank.com.br', defaultTone: 'purple' },
  { id: 'itau', name: 'Itaú', domain: 'itau.com.br', defaultTone: 'orange' },
  { id: 'inter', name: 'Inter', domain: 'bancointer.com.br', defaultTone: 'orange' },
  { id: 'bradesco', name: 'Bradesco', domain: 'bradesco.com.br', defaultTone: 'red' },
  { id: 'santander', name: 'Santander', domain: 'santander.com.br', defaultTone: 'red' },
  { id: 'bb', name: 'Banco do Brasil', domain: 'bb.com.br', defaultTone: 'yellow' },
  { id: 'caixa', name: 'Caixa', domain: 'caixa.gov.br', defaultTone: 'blue' },
  { id: 'c6', name: 'C6 Bank', domain: 'c6bank.com.br', defaultTone: 'carbon' },
  { id: 'btg', name: 'BTG Pactual', domain: 'btgpactual.com', defaultTone: 'carbon' },
  { id: 'xp', name: 'XP', domain: 'xpi.com.br', defaultTone: 'carbon' },
  { id: 'mercadopago', name: 'Mercado Pago', domain: 'mercadopago.com.br', defaultTone: 'blue' },
  { id: 'picpay', name: 'PicPay', domain: 'picpay.com', defaultTone: 'green' },
]

export const CARD_TONE_OPTIONS: { value: Exclude<CardTone, 'custom'>; label: string; swatch: string; lightText?: boolean }[] = [
  { value: 'gradient', label: 'Flux', swatch: 'linear-gradient(128deg, #6aa6da 0%, #dbe3e9 44%, #e1e5ac 100%)' },
  { value: 'lilac', label: 'Azul Flux', swatch: '#6aa6da' },
  { value: 'white', label: 'Claro', swatch: '#f3f5f7' },
  { value: 'yellow', label: 'Amarelo', swatch: 'linear-gradient(135deg, #facc15 0%, #eab308 100%)' },
  { value: 'purple', label: 'Roxo', swatch: 'linear-gradient(135deg, #820ad1 0%, #4c067d 100%)', lightText: true },
  { value: 'orange', label: 'Laranja', swatch: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)', lightText: true },
  { value: 'red', label: 'Vermelho', swatch: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)', lightText: true },
  { value: 'blue', label: 'Azul', swatch: 'linear-gradient(135deg, #1d4ed8 0%, #1e3a8a 100%)', lightText: true },
  { value: 'green', label: 'Verde', swatch: 'linear-gradient(135deg, #16a34a 0%, #14532d 100%)', lightText: true },
  { value: 'carbon', label: 'Carbono', swatch: 'linear-gradient(135deg, #27292e 0%, #111214 100%)', lightText: true },
]

export const CARD_BRAND_OPTIONS: { value: CardBrand; label: string }[] = [
  { value: 'none', label: 'Nenhuma' },
  { value: 'mastercard', label: 'Mastercard' },
  { value: 'visa', label: 'Visa' },
  { value: 'elo', label: 'Elo' },
  { value: 'amex', label: 'Amex' },
]

export function isHexDark(hex?: string): boolean {
  if (!hex || !/^#([0-9a-fA-F]{6})$/.test(hex)) return true
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return (0.299 * r + 0.587 * g + 0.114 * b) < 155
}

export function isLightTextCardTone(tone: CardTone, customColor?: string): boolean {
  if (tone === 'custom') return isHexDark(customColor)
  return tone === 'purple' || tone === 'orange' || tone === 'red' || tone === 'blue' || tone === 'green' || tone === 'carbon'
}

export const EXTRA_BANKS: BankEntry[] = [
  { id: 'sicredi', name: 'Sicredi', domain: 'sicredi.com.br', defaultTone: 'green' },
  { id: 'sicoob', name: 'Sicoob', domain: 'sicoob.com.br', defaultTone: 'green' },
  { id: 'pagbank', name: 'PagBank', domain: 'pagbank.com.br', defaultTone: 'green' },
  { id: 'neon', name: 'Neon', domain: 'neon.com.br', defaultTone: 'blue' },
  { id: 'rico', name: 'Rico', domain: 'rico.com.vc', defaultTone: 'orange' },
  { id: 'nomad', name: 'Nomad', domain: 'nomadglobal.com', defaultTone: 'carbon' },
  { id: 'wise', name: 'Wise', domain: 'wise.com', defaultTone: 'green' },
  { id: 'willbank', name: 'Will Bank', domain: 'willbank.com.br', defaultTone: 'carbon' },
  { id: 'pan', name: 'Banco Pan', domain: 'bancopan.com.br', defaultTone: 'blue' },
  { id: 'next', name: 'Next', domain: 'next.me', defaultTone: 'green' },
  { id: 'safra', name: 'Safra', domain: 'safra.com.br', defaultTone: 'carbon' },
  { id: 'banrisul', name: 'Banrisul', domain: 'banrisul.com.br', defaultTone: 'blue' },
  { id: 'portobank', name: 'Porto Bank', domain: 'portoseguro.com.br', defaultTone: 'blue' },
  { id: 'digio', name: 'Digio', domain: 'digio.com.br', defaultTone: 'blue' },
  { id: 'cora', name: 'Cora', domain: 'cora.com.br', defaultTone: 'red' },
  { id: 'stone', name: 'Stone', domain: 'stone.com.br', defaultTone: 'green' },
  { id: 'infinitepay', name: 'InfinitePay', domain: 'infinitepay.io', defaultTone: 'carbon' },
  { id: 'sofisa', name: 'Sofisa Direto', domain: 'sofisadireto.com.br', defaultTone: 'green' },
  { id: 'caju', name: 'Caju', domain: 'caju.com.br', defaultTone: 'red' },
  { id: 'flash', name: 'Flash', domain: 'flashapp.com.br', defaultTone: 'red' },
  { id: 'alelo', name: 'Alelo', domain: 'alelo.com.br', defaultTone: 'green' },
  { id: 'pluxee', name: 'Pluxee', domain: 'pluxee.com.br', defaultTone: 'green' },
  { id: 'ticket', name: 'Ticket', domain: 'ticket.com.br', defaultTone: 'red' },
]

const ALL_BANKS: BankEntry[] = [...BANK_CATALOG, ...EXTRA_BANKS]

function norm(value: string): string {
  return value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  const curr = new Array<number>(b.length + 1)
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]
  }
  return prev[b.length]
}

export type BankSuggestion = BankEntry & { logoUrl: string | null }

export function searchBankSuggestions(query: string, limit = 5): BankSuggestion[] {
  const q = norm(query)
  if (!q) {
    return EXTRA_BANKS.slice(0, limit).map((b) => ({ ...b, logoUrl: getBankLogoUrl(b.name, 48) }))
  }
  const scored: { entry: BankEntry; score: number }[] = []
  for (const entry of ALL_BANKS) {
    const n = norm(entry.name)
    if (n === q) {
      scored.push({ entry, score: 0 })
    } else if (n.startsWith(q)) {
      scored.push({ entry, score: 1 })
    } else if (n.includes(q)) {
      scored.push({ entry, score: 2 })
    } else if (q.length >= 3) {
      const dist = levenshtein(q, n.slice(0, Math.max(q.length, n.length)))
      const maxDist = q.length <= 4 ? 1 : 2
      if (dist <= maxDist) scored.push({ entry, score: 3 + dist })
    }
  }
  scored.sort((a, b) => a.score - b.score || a.entry.name.localeCompare(b.entry.name))
  return scored.slice(0, limit).map(({ entry }) => ({
    ...entry,
    logoUrl: getBankLogoUrl(entry.name, 48),
  }))
}

export function findBankEntry(bank?: string): BankEntry | undefined {
  if (!bank) return undefined
  const normalized = norm(bank)
  return ALL_BANKS.find((entry) => entry.id === normalized || norm(entry.name) === normalized)
}

export function getBankLogoUrl(bank?: string, size = 64): string | null {
  if (!LOGO_DEV_KEY || !bank?.trim()) return null
  const entry = findBankEntry(bank)
  if (entry) {
    return `https://img.logo.dev/${entry.domain}?token=${encodeURIComponent(LOGO_DEV_KEY)}&size=${size}&format=png&fallback=404`
  }
  const clean = bank.trim()
  if (clean.length < 2) return null
  return `https://img.logo.dev/name/${encodeURIComponent(clean)}?token=${encodeURIComponent(LOGO_DEV_KEY)}&size=${size}&format=png&fallback=404`
}
