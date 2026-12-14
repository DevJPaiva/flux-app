export type BrandEntry = {
  label: string
  domain: string
  category?: string
  aliases?: string[]
}

export type MerchantSuggestion = {
  label: string
  domain: string
  category?: string
  logoUrl: string | null
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+&.\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const GENERIC_TERMS = new Set([
  'aluguel', 'mercado', 'supermercado', 'padaria', 'feira', 'acougue', 'hortifruti',
  'combustivel', 'gasolina', 'etanol', 'diesel', 'posto', 'estacionamento', 'pedagio',
  'almoco', 'jantar', 'cafe', 'lanche', 'restaurante', 'bar', 'lanchonete', 'pizzaria',
  'farmacia', 'drogaria', 'medico', 'consulta', 'exame', 'dentista', 'hospital', 'academia',
  'compras', 'compras do mes', 'compra', 'gasto', 'despesa', 'cinema', 'cinema e passeios',
  'passeio', 'viagem', 'hotel', 'passagem', 'presente', 'roupa', 'roupas', 'calcado',
  'energia', 'luz', 'agua', 'internet', 'telefone', 'celular', 'condominio', 'iptu', 'ipva',
  'seguro', 'escola', 'faculdade', 'curso', 'livro', 'livros', 'pet', 'petshop', 'veterinario',
  'salao', 'barbearia', 'lavanderia', 'manutencao', 'reforma', 'moveis', 'decoracao',
  'pix', 'transferencia', 'saque', 'tarifa', 'imposto', 'assinatura', 'assinaturas', 'outros',
  'salario', 'freelance', 'rendimentos', 'reembolso', 'bonus', 'dividendo', 'comissao', 'venda',
])

const BRAND_CATALOG: BrandEntry[] = [
  // Mobilidade, delivery e viagens
  { label: 'Uber', domain: 'uber.com', category: 'Transporte' },
  { label: 'Uber Eats', domain: 'ubereats.com', category: 'Alimentação' },
  { label: '99', domain: '99app.com', category: 'Transporte', aliases: ['99pop', '99food'] },
  { label: 'iFood', domain: 'ifood.com.br', category: 'Alimentação' },
  { label: 'Rappi', domain: 'rappi.com.br', category: 'Alimentação' },
  { label: 'Aiqfome', domain: 'aiqfome.com', category: 'Alimentação' },
  { label: 'Zé Delivery', domain: 'ze.delivery', category: 'Alimentação', aliases: ['ze delivery'] },
  { label: 'Shell', domain: 'shell.com', category: 'Transporte' },
  { label: 'Ipiranga', domain: 'ipiranga.com.br', category: 'Transporte' },
  { label: 'Petrobras', domain: 'petrobras.com.br', category: 'Transporte', aliases: ['br mania'] },
  { label: 'Sem Parar', domain: 'semparar.com.br', category: 'Transporte' },
  { label: 'Veloe', domain: 'veloe.com.br', category: 'Transporte' },
  { label: 'Localiza', domain: 'localiza.com', category: 'Transporte' },
  { label: 'Movida', domain: 'movida.com.br', category: 'Transporte' },
  { label: 'LATAM', domain: 'latamairlines.com', category: 'Lazer' },
  { label: 'GOL', domain: 'voegol.com.br', category: 'Lazer' },
  { label: 'Azul', domain: 'voeazul.com.br', category: 'Lazer' },
  { label: 'Airbnb', domain: 'airbnb.com', category: 'Lazer' },
  { label: 'Booking', domain: 'booking.com', category: 'Lazer' },

  // Streaming, assinaturas e tech
  { label: 'Netflix', domain: 'netflix.com', category: 'Assinaturas' },
  { label: 'Spotify', domain: 'spotify.com', category: 'Assinaturas' },
  { label: 'Disney+', domain: 'disneyplus.com', category: 'Assinaturas', aliases: ['disney', 'disney plus'] },
  { label: 'Max', domain: 'max.com', category: 'Assinaturas', aliases: ['hbo', 'hbo max'] },
  { label: 'Prime Video', domain: 'primevideo.com', category: 'Assinaturas', aliases: ['amazon prime'] },
  { label: 'Apple', domain: 'apple.com', category: 'Assinaturas', aliases: ['icloud', 'apple music', 'apple tv'] },
  { label: 'YouTube', domain: 'youtube.com', category: 'Assinaturas', aliases: ['youtube premium'] },
  { label: 'Globoplay', domain: 'globoplay.globo.com', category: 'Assinaturas' },
  { label: 'Paramount+', domain: 'paramountplus.com', category: 'Assinaturas', aliases: ['paramount'] },
  { label: 'Crunchyroll', domain: 'crunchyroll.com', category: 'Assinaturas' },
  { label: 'Deezer', domain: 'deezer.com', category: 'Assinaturas' },
  { label: 'Twitch', domain: 'twitch.tv', category: 'Assinaturas' },
  { label: 'ChatGPT', domain: 'openai.com', category: 'Assinaturas', aliases: ['openai'] },
  { label: 'Claude', domain: 'anthropic.com', category: 'Assinaturas', aliases: ['anthropic'] },
  { label: 'Figma', domain: 'figma.com', category: 'Assinaturas' },
  { label: 'Notion', domain: 'notion.so', category: 'Assinaturas' },
  { label: 'Adobe', domain: 'adobe.com', category: 'Assinaturas' },
  { label: 'Canva', domain: 'canva.com', category: 'Assinaturas' },
  { label: 'Microsoft', domain: 'microsoft.com', category: 'Assinaturas', aliases: ['office'] },
  { label: 'Xbox', domain: 'xbox.com', category: 'Lazer' },
  { label: 'Google', domain: 'google.com', category: 'Assinaturas', aliases: ['google one'] },
  { label: 'GitHub', domain: 'github.com', category: 'Assinaturas' },
  { label: 'Vercel', domain: 'vercel.com', category: 'Assinaturas' },
  { label: 'Steam', domain: 'steampowered.com', category: 'Lazer' },
  { label: 'PlayStation', domain: 'playstation.com', category: 'Lazer', aliases: ['psn'] },
  { label: 'Nintendo', domain: 'nintendo.com', category: 'Lazer' },
  { label: 'Duolingo', domain: 'duolingo.com', category: 'Assinaturas' },

  // Varejo, mercados, farmácias e alimentação
  { label: 'Amazon', domain: 'amazon.com.br', category: 'Outros' },
  { label: 'Mercado Livre', domain: 'mercadolivre.com.br', category: 'Outros', aliases: ['mercadolivre'] },
  { label: 'Shopee', domain: 'shopee.com.br', category: 'Outros' },
  { label: 'Shein', domain: 'shein.com', category: 'Outros' },
  { label: 'AliExpress', domain: 'aliexpress.com', category: 'Outros' },
  { label: 'Magalu', domain: 'magazineluiza.com.br', category: 'Outros', aliases: ['magazine luiza'] },
  { label: 'Casas Bahia', domain: 'casasbahia.com.br', category: 'Outros' },
  { label: 'Americanas', domain: 'americanas.com.br', category: 'Outros' },
  { label: 'Renner', domain: 'lojasrenner.com.br', category: 'Outros', aliases: ['lojas renner'] },
  { label: 'Riachuelo', domain: 'riachuelo.com.br', category: 'Outros' },
  { label: 'C&A', domain: 'cea.com.br', category: 'Outros', aliases: ['cea'] },
  { label: 'Zara', domain: 'zara.com', category: 'Outros' },
  { label: 'Nike', domain: 'nike.com', category: 'Outros' },
  { label: 'Adidas', domain: 'adidas.com', category: 'Outros' },
  { label: 'Decathlon', domain: 'decathlon.com.br', category: 'Outros' },
  { label: 'Centauro', domain: 'centauro.com.br', category: 'Outros' },
  { label: 'O Boticário', domain: 'boticario.com.br', category: 'Outros', aliases: ['boticario'] },
  { label: 'Natura', domain: 'natura.com.br', category: 'Outros' },
  { label: 'Sephora', domain: 'sephora.com.br', category: 'Outros' },
  { label: 'Carrefour', domain: 'carrefour.com.br', category: 'Alimentação' },
  { label: 'Assaí', domain: 'assai.com.br', category: 'Alimentação', aliases: ['assai'] },
  { label: 'Atacadão', domain: 'atacadao.com.br', category: 'Alimentação', aliases: ['atacadao'] },
  { label: 'Pão de Açúcar', domain: 'paodeacucar.com', category: 'Alimentação', aliases: ['pao de acucar'] },
  { label: "Sam's Club", domain: 'samsclub.com.br', category: 'Alimentação', aliases: ['sams club'] },
  { label: 'Drogasil', domain: 'drogasil.com.br', category: 'Outros' },
  { label: 'Droga Raia', domain: 'drogaraia.com.br', category: 'Outros', aliases: ['raia'] },
  { label: 'Pague Menos', domain: 'paguemenos.com.br', category: 'Outros' },
  { label: 'Drogaria São Paulo', domain: 'drogariasaopaulo.com.br', category: 'Outros', aliases: ['drogaria sao paulo'] },
  { label: 'Panvel', domain: 'panvel.com', category: 'Outros' },
  { label: 'Cobasi', domain: 'cobasi.com.br', category: 'Outros' },
  { label: 'Petz', domain: 'petz.com.br', category: 'Outros' },
  { label: "McDonald's", domain: 'mcdonalds.com.br', category: 'Alimentação', aliases: ['mcdonalds', 'mc donalds'] },
  { label: 'Burger King', domain: 'burgerking.com.br', category: 'Alimentação', aliases: ['bk'] },
  { label: 'Starbucks', domain: 'starbucks.com', category: 'Alimentação' },
  { label: 'Outback', domain: 'outback.com.br', category: 'Alimentação' },
  { label: 'Subway', domain: 'subway.com', category: 'Alimentação' },
  { label: "Domino's", domain: 'dominos.com.br', category: 'Alimentação', aliases: ['dominos'] },
  { label: 'Pizza Hut', domain: 'pizzahut.com.br', category: 'Alimentação' },
  { label: "Bob's", domain: 'bobs.com.br', category: 'Alimentação', aliases: ['bobs'] },
  { label: 'Madero', domain: 'restaurantemadero.com.br', category: 'Alimentação' },
  { label: 'Coco Bambu', domain: 'cocobambu.com', category: 'Alimentação' },
  { label: 'Cacau Show', domain: 'cacaushow.com.br', category: 'Alimentação' },
  { label: 'Cinemark', domain: 'cinemark.com.br', category: 'Lazer' },
  { label: 'Kinoplex', domain: 'kinoplex.com.br', category: 'Lazer' },
  { label: 'Ingresso.com', domain: 'ingresso.com', category: 'Lazer', aliases: ['ingresso'] },

  // Fitness, telecom e bancos
  { label: 'Smart Fit', domain: 'smartfit.com.br', category: 'Assinaturas', aliases: ['smartfit'] },
  { label: 'Bluefit', domain: 'bluefit.com.br', category: 'Assinaturas' },
  { label: 'Wellhub', domain: 'wellhub.com', category: 'Assinaturas', aliases: ['gympass'] },
  { label: 'TotalPass', domain: 'totalpass.com', category: 'Assinaturas' },
  { label: 'Vivo', domain: 'vivo.com.br', category: 'Moradia' },
  { label: 'Claro', domain: 'claro.com.br', category: 'Moradia' },
  { label: 'TIM', domain: 'tim.com.br', category: 'Moradia' },
  { label: 'Oi', domain: 'oi.com.br', category: 'Moradia' },
  { label: 'Nubank', domain: 'nubank.com.br', category: 'Outros' },
  { label: 'Inter', domain: 'inter.co', category: 'Outros', aliases: ['banco inter'] },
  { label: 'Itaú', domain: 'itau.com.br', category: 'Outros', aliases: ['itau'] },
  { label: 'Bradesco', domain: 'bradesco.com.br', category: 'Outros' },
  { label: 'Santander', domain: 'santander.com.br', category: 'Outros' },
  { label: 'BTG Pactual', domain: 'btgpactual.com', category: 'Outros', aliases: ['btg'] },
  { label: 'XP', domain: 'xpi.com.br', category: 'Outros' },
  { label: 'C6 Bank', domain: 'c6bank.com.br', category: 'Outros', aliases: ['c6'] },
  { label: 'PicPay', domain: 'picpay.com', category: 'Outros' },
  { label: 'Mercado Pago', domain: 'mercadopago.com.br', category: 'Outros' },
  { label: 'PayPal', domain: 'paypal.com', category: 'Outros' },
]

type IndexedBrand = {
  entry: BrandEntry
  keys: string[]
}

const INDEXED_BRANDS: IndexedBrand[] = BRAND_CATALOG.map((entry) => ({
  entry,
  keys: [...new Set([normalize(entry.label), ...(entry.aliases || []).map(normalize)])].filter(Boolean),
}))

const failedLogoUrls = new Set<string>()

export function markLogoFailed(url: string) {
  failedLogoUrls.add(url)
}

export function isLogoFailed(url: string) {
  return failedLogoUrls.has(url)
}

function getLogoDevToken(): string {
  try {
    return String(import.meta.env?.VITE_LOGO_DEV_KEY || '').trim()
  } catch {
    return ''
  }
}

function buildDomainLogoUrl(domain: string, token: string): string {
  return `https://img.logo.dev/${domain}?token=${encodeURIComponent(token)}&size=128&format=webp&fallback=404`
}

function levenshtein(a: string, b: string, maxDist: number): number {
  const lenA = a.length
  const lenB = b.length
  if (Math.abs(lenA - lenB) > maxDist) return maxDist + 1
  if (lenA === 0) return lenB
  if (lenB === 0) return lenA

  let prev = Array.from({ length: lenB + 1 }, (_, j) => j)
  for (let i = 1; i <= lenA; i++) {
    const curr = [i]
    let rowMin = i
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
      curr.push(val)
      if (val < rowMin) rowMin = val
    }
    if (rowMin > maxDist) return maxDist + 1
    prev = curr
  }
  return prev[lenB]
}

function maxFuzzyDistance(len: number): number {
  if (len < 4) return 0
  if (len <= 6) return 1
  return 2
}

function findFuzzyBrand(clean: string): BrandEntry | null {
  const firstWord = clean.split(' ')[0]
  const candidates = [clean, ...(firstWord !== clean ? [firstWord] : [])]
  let best: { entry: BrandEntry; dist: number } | null = null

  for (const term of candidates) {
    const maxDist = maxFuzzyDistance(term.length)
    if (maxDist === 0) continue
    for (const { entry, keys } of INDEXED_BRANDS) {
      for (const key of keys) {
        if (key.length < 4) continue
        const dist = levenshtein(term, key, maxDist)
        if (dist <= maxDist && (!best || dist < best.dist)) {
          best = { entry, dist }
        }
      }
    }
  }
  return best?.entry || null
}

export function searchMerchantSuggestions(query: string, limit = 4): MerchantSuggestion[] {
  const clean = normalize(query)
  if (clean.length < 2 || GENERIC_TERMS.has(clean)) return []

  const token = getLogoDevToken()
  const scored: { entry: BrandEntry; rank: number }[] = []

  for (const { entry, keys } of INDEXED_BRANDS) {
    let bestRank = Infinity
    for (const key of keys) {
      if (key === clean) {
        bestRank = Math.min(bestRank, 0)
      } else if (key.startsWith(clean)) {
        bestRank = Math.min(bestRank, 1)
      } else if (clean.length >= 3 && key.includes(clean)) {
        bestRank = Math.min(bestRank, 2)
      } else if (clean.length >= 4 && key.length >= 4) {
        const maxDist = maxFuzzyDistance(Math.max(clean.length, key.length))
        const dist = levenshtein(clean, key, maxDist)
        if (dist <= maxDist) {
          bestRank = Math.min(bestRank, 3 + dist)
        }
      }
    }
    if (bestRank < Infinity) {
      scored.push({ entry, rank: bestRank })
    }
  }

  scored.sort((a, b) => a.rank - b.rank || a.entry.label.length - b.entry.label.length)

  return scored.slice(0, limit).map(({ entry }) => ({
    label: entry.label,
    domain: entry.domain,
    category: entry.category,
    logoUrl: token ? buildDomainLogoUrl(entry.domain, token) : null,
  }))
}

export function getMerchantLogoUrl(name: string): string | null {
  const token = getLogoDevToken()
  if (!token) return null

  const clean = normalize(name)
  if (!clean || clean.length < 2) return null

  // 1. Exact or word-boundary match on curated Brazilian & global brands
  for (const { entry, keys } of INDEXED_BRANDS) {
    for (const key of keys) {
      if (clean === key) return buildDomainLogoUrl(entry.domain, token)
    }
  }
  for (const { entry, keys } of INDEXED_BRANDS) {
    for (const key of keys) {
      if (key.length < 3) continue
      if (clean.startsWith(`${key} `) || clean.endsWith(` ${key}`) || clean.includes(` ${key} `)) {
        return buildDomainLogoUrl(entry.domain, token)
      }
    }
  }

  // 2. Skip generic Portuguese terms or pure numbers
  if (GENERIC_TERMS.has(clean) || /^\d+$/.test(clean)) return null

  // 3. Typo-tolerant fuzzy match on curated brands (e.g. "Spotfy" -> Spotify, "Netflx" -> Netflix)
  const fuzzy = findFuzzyBrand(clean)
  if (fuzzy) return buildDomainLogoUrl(fuzzy.domain, token)

  // 4. Skip long free-form descriptions
  const words = clean.split(' ')
  if (words.length > 3 || words.every((w) => GENERIC_TERMS.has(w))) return null

  // 5. Fallback to Logo.dev brand name lookup (with 404 fallback to Lucide category icon)
  return `https://img.logo.dev/name/${encodeURIComponent(name.trim())}?token=${encodeURIComponent(token)}&size=128&format=webp&fallback=404`
}
