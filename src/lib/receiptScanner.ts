import { today, type PaymentMethod, type TransactionType } from '../finance'

export const FREE_MONTHLY_SCANS = 3

export type ScannedReceiptDraft = {
  type: TransactionType
  name: string
  amount: number
  category: string
  date: string
  paymentMethod: PaymentMethod
  sourceLabel: string
}

function quotaKey() {
  return `flux-receipt-scans-${today().slice(0, 7)}`
}

export function getUsedScansThisMonth(): number {
  try {
    const raw = Number(localStorage.getItem(quotaKey()) || '0')
    return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0
  } catch {
    return 0
  }
}

export function getRemainingFreeScans(): number {
  return Math.max(0, FREE_MONTHLY_SCANS - getUsedScansThisMonth())
}

export function consumeFreeScan(): number {
  const nextUsed = getUsedScansThisMonth() + 1
  try {
    localStorage.setItem(quotaKey(), String(nextUsed))
  } catch {
    /* Ignore restricted storage */
  }
  return Math.max(0, FREE_MONTHLY_SCANS - nextUsed)
}

const DEMO_RECEIPTS: Omit<ScannedReceiptDraft, 'date' | 'sourceLabel'>[] = [
  { type: 'expense', name: 'iFood', amount: 64.9, category: 'Alimentação', paymentMethod: 'pix' },
  { type: 'expense', name: 'Uber', amount: 28.5, category: 'Transporte', paymentMethod: 'credit' },
  { type: 'expense', name: 'Mercado', amount: 142.8, category: 'Alimentação', paymentMethod: 'debit' },
  { type: 'income', name: 'Pix recebido · Freelance', amount: 450, category: 'Freelance', paymentMethod: 'pix' },
]

export function extractDemoReceipt(fileName?: string): ScannedReceiptDraft {
  const lower = (fileName || '').toLowerCase()
  const idx = getUsedScansThisMonth() % DEMO_RECEIPTS.length
  let picked = DEMO_RECEIPTS[idx]

  if (/uber|99|taxi|transporte/.test(lower)) picked = DEMO_RECEIPTS[1]
  else if (/mercado|super|carrefour|assai/.test(lower)) picked = DEMO_RECEIPTS[2]
  else if (/receb|salario|freelance|entrada/.test(lower)) picked = DEMO_RECEIPTS[3]
  else if (/ifood|rappi|restaurante|pix/.test(lower)) picked = DEMO_RECEIPTS[0]

  return {
    ...picked,
    date: today(),
    sourceLabel: fileName ? `Comprovante "${fileName}"` : 'Comprovante de exemplo',
  }
}
