/**
 * catalog.ts — Busca serviços do Supabase e retorna no mesmo formato
 * do array CATALOG estático usado pelo Wizard.jsx.
 *
 * Preços NUNCA são expostos sem login (RLS via preco_po = null para não-autenticados
 * e o fetch aqui usa o client anônimo — se preco for null na resposta, o Wizard
 * usa o valor do CATALOG estático como fallback, mas NUNCA exibe ao usuário não logado).
 */

import { supabase } from './supabase'

export interface PlanOnly {
  name: string
  desc?: string
  fullDesc?: string
  price: number | null
  days: number | null
  exams?: string[]
  offersSlicedFile?: boolean
  priceByQty?: Record<string, number>
}

export interface CatalogAddon {
  key: string
  label: string
  price: number
  perUnit: boolean
  desc?: string
  requiresDsd?: boolean
}

export interface CatalogService {
  id: string
  type: string
  groupLabel?: string
  name: string
  desc: string
  fullDesc: string
  exams: string[]
  includes: string[]
  price: number | null
  days: number
  built: boolean
  videoUrl: string | null
  // Implantodontia
  usesOdontogram?: boolean
  maxTeeth?: number
  usesArch?: boolean
  archAffectsPrice?: boolean
  usesBrand?: boolean
  usesKit?: boolean
  offersUpsell?: boolean
  offersSlicedFile?: boolean
  priceByQty?: Record<string, number>
  planOnly?: PlanOnly | null
  // Imagens do serviço (Storage Supabase)
  imagens?: string[]
  // Regras de preço do Wizard (vindas do Supabase)
  brandFees?: Record<string, number>
  addons?: CatalogAddon[]
  // Etapas ligadas no Admin (wizard_steps), Fluxo (arch = arcada, odonto = dentes) e cobrança
  steps?: Record<string, boolean>
  fluxo?: 'arch' | 'odonto' | null
  unidade?: string
  precoPorDente?: boolean
  // Etapas personalizadas: ordem ('sel' | 'implante' | 'fatiado' | 'prazo' | 'e:<id>') e definições por id
  ordemEtapas?: string[]
  etapasPers?: Record<string, EtapaPers>
  // Seleções rápidas de dentes do odontograma (ex.: 13 a 23)
  selecoesDentes?: { nome: string; dentes: number[] }[]
  // Itens inclusos que o cliente pode dispensar no resumo (só Plan. + Impressão), com desconto fixo por item
  inclusosDispensaveis?: { id: string; nome: string; valor: number }[]
  // Modo prévia (Admin): serviço ainda não salvo
  previa?: boolean
  // Metadados do Supabase
  _supabaseId?: number
}

export interface OpcaoEtapa { id: string; rotulo: string; descricao?: string | null; acrescimo: number; cobranca: 'item' | 'quantidade' }
export interface EtapaPers { id: string; titulo: string; pergunta: string; ajuda: string | null; tipo: 'unica' | 'multipla'; obrigatoria: boolean; cobrada: boolean; opcoes: OpcaoEtapa[] }

export interface CatalogSpecialty {
  id: string
  name: string
  color: string
  icon: string
  desc: string
  imagem?: string
  services: CatalogService[]
}

/** Mapeamento de especialidade (coluna `especialidade` no Supabase) → metadados visuais */
const SPECIALTY_META: Record<string, { color: string; icon: string; desc: string }> = {
  'Implantodontia':       { color: '#E52229', icon: 'ti-tooth',         desc: 'Cirurgia guiada de implantes' },
  'Estética Dental':      { color: '#EA580C', icon: 'ti-sparkles',      desc: 'Planejamento digital do sorriso' },
  'Reabilitação Oral':    { color: '#16A34A', icon: 'ti-dental',        desc: 'Planejamento funcional 3D' },
  'DTM e Bruxismo':       { color: '#CA8A04', icon: 'ti-shield',        desc: 'Placa oclusal digital' },
  'Periodontia':          { color: '#6B7280', icon: 'ti-plant',         desc: 'Perioguide' },
  'Endodontia':           { color: '#2563EB', icon: 'ti-microscope',    desc: 'Guia de acesso endodôntico' },
  'Impressão 3D':         { color: '#0D9488', icon: 'ti-3d-cube-sphere',desc: 'Modelos e biomodelos' },
  'Consultoria Digital':  { color: '#DC2626', icon: 'ti-bulb',          desc: 'Suporte especializado' },
}

/** Mapeamento de id de especialidade (formato URL-safe) */
function especialidadeToId(esp: string): string {
  const map: Record<string, string> = {
    'Implantodontia':      'implanto',
    'Estética Dental':     'estetica',
    'Reabilitação Oral':   'reab',
    'DTM e Bruxismo':      'dtm',
    'Periodontia':         'perio',
    'Endodontia':          'endo',
    'Impressão 3D':        'imp3d',
    'Consultoria Digital': 'consult',
  }
  return map[esp] || esp.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '')
}

/** Converte wizard_steps JSONB → flags booleanas do Wizard */
function wizardStepsToFlags(ws: Record<string, boolean> | null) {
  if (!ws) return {}
  return {
    usesOdontogram: false,  // determinado pelo tipo, não pelo wizard_steps
    usesArch:        ws.preplan === false ? false : undefined, // arcada = protocolo
    usesBrand:       ws.marca    ?? false,
    usesKit:         ws.marca    ?? false,  // kit sempre junto com marca
    offersUpsell:    ws.adicionais ?? false,
    offersSlicedFile: ws.sliced  ?? false,
  }
}

/** Converte uma linha do Supabase para CatalogService */
function rowToService(row: Record<string, unknown>): CatalogService {
  const ws = row.wizard_steps as Record<string, boolean> | null
  const tipo = String(row.tipo || '')
  const flags = wizardStepsToFlags(ws)

  // Odontograma: apenas cirurgias guiadas
  const usesOdontogram = tipo === 'cirurgia_guiada_unitaria' || tipo === 'cirurgia_guiada_parcial'
  // Arcada: protocolos e stackable
  const usesArch = tipo === 'protocolo' || tipo === 'stackable'

  // planOnly: só quando "Oferece somente planejamento" está marcado no Admin (coluna sliced_plan_only)
  let planOnly: PlanOnly | null = null
  if (row.sliced_plan_only === true) {
    const planPbq = row.plan_only_price_by_qty as Record<string, number> | null
    planOnly = {
      name:          `Planejamento — ${String(row.nome)}`,
      price:         row.preco_po as number | null,
      days:          row.prazo_po as number | null,
      exams:         (row.exames as string[]) || [],
      offersSlicedFile: ws?.sliced ?? false,
      priceByQty:    planPbq && Object.keys(planPbq).length > 0 ? planPbq : undefined,
    }
  }

  const pbq = row.price_by_qty as Record<string, number> | null
  const bf  = row.brand_fees  as Record<string, number> | null
  const ads = row.addons      as CatalogAddon[] | null

  const service: CatalogService = {
    id:            String(row.tipo || row.id),
    _supabaseId:   row.id as number,
    type:          tipo,
    groupLabel:    row.grupo as string | undefined,
    name:          String(row.nome),
    desc:          String(row.descricao || ''),
    fullDesc:      String(row.desc_completa || row.descricao || ''),
    exams:         (row.exames as string[]) || [],
    includes:      (row.inclui as string[]) || [],
    price:         row.preco as number | null,
    days:          Number(row.prazo_padrao) || 7,
    built:         false,
    videoUrl:      null,
    planOnly,
    imagens: (row.imagens as string[]) || [],
    // Flags do wizard
    usesOdontogram,
    usesArch,
    archAffectsPrice: usesArch,
    ...flags,
    maxTeeth:      (row.max_dentes as number | null) ?? undefined,
    steps:         ws || {},
    fluxo:         row.fluxo === 'arch' || row.fluxo === 'odonto' ? row.fluxo : null,
    unidade:       String(row.unidade || 'unidade'),
    precoPorDente: row.preco_por_dente === true,
    ordemEtapas:   Array.isArray(row.ordem_etapas) ? (row.ordem_etapas as string[]) : [],
    selecoesDentes: Array.isArray(row.selecoes_dentes) ? (row.selecoes_dentes as { nome: string; dentes: number[] }[]) : [],
    // Regras de preço e fluxo vindas do Supabase
    priceByQty:    pbq && Object.keys(pbq).length > 0 ? pbq : undefined,
    brandFees:     bf  && Object.keys(bf).length  > 0 ? bf  : undefined,
    addons:        ads && ads.length > 0 ? ads : undefined,
  }

  return service
}

/** Busca o catálogo do Supabase e retorna no formato CatalogSpecialty[] */
// client: o navegador usa o cliente anônimo/logado; o servidor passa o cliente do servidor para conferir preços
// previa: linha do serviço vinda do formulário do Admin (Prévia no portal) — substitui o serviço salvo ou entra na especialidade
export async function fetchCatalog(client: { from: typeof supabase.from } = supabase, previa?: Record<string, unknown> | null): Promise<CatalogSpecialty[]> {
  // Busca serviços e imagens das especialidades em paralelo
  const [servicosResult, especialidadesResult, etapasResult, itensResult] = await Promise.all([
    client.from('servicos').select('*').eq('ativo', true).order('especialidade').order('nome'),
    client.from('especialidades').select('nome, imagem').eq('ativo', true),
    client.from('wizard_etapas').select('id, titulo, pergunta, ajuda, tipo, obrigatoria, cobrada, opcoes').eq('ativo', true),
    client.from('catalogo_itens').select('id, texto').eq('tipo', 'inclui'),
  ])
  const textoItem: Record<string, string> = {}
  for (const i of (itensResult.data || []) as { id: string; texto: string }[]) textoItem[i.id] = i.texto
  const etapasPorId: Record<string, EtapaPers> = {}
  for (const e of (etapasResult.data || []) as EtapaPers[]) etapasPorId[e.id] = e

  let { data } = servicosResult
  const { error } = servicosResult
  if (previa) {
    const pid = previa.id ? String(previa.id) : null
    data = [...(data || []).filter(r => !pid || String(r.id) !== pid), { ...previa, id: pid || 'previa', _previa: true }]
  }

  if (error || !data || data.length === 0) {
    console.warn('[D-CAD] fetchCatalog: usando fallback estático.', error?.message)
    return [] // Wizard.jsx usará CATALOG estático
  }

  // Mapa nome da especialidade → imagem
  const imagemMap: Record<string, string> = {}
  for (const esp of (especialidadesResult.data || [])) {
    if (esp.imagem) imagemMap[String(esp.nome)] = String(esp.imagem)
  }

  // Especialidades desativadas no Admin (e seus serviços) não aparecem no portal
  const ativas = especialidadesResult.error ? null : new Set((especialidadesResult.data || []).map(e => String(e.nome)))

  // Agrupar por especialidade
  const grouped: Record<string, { rows: Record<string, unknown>[] }> = {}
  for (const row of data) {
    const esp = String(row.especialidade || 'Outros')
    const ehPrevia = (row as Record<string, unknown>)._previa === true
    if (ativas && !ativas.has(esp) && !ehPrevia) continue
    // Fora da vitrine: só entra como complementar/adicional de outro serviço
    if (row.vitrine === false && !ehPrevia) continue
    if (!grouped[esp]) grouped[esp] = { rows: [] }
    grouped[esp].rows.push(row as Record<string, unknown>)
  }

  const catalog: CatalogSpecialty[] = Object.entries(grouped).map(([esp, { rows }]) => {
    const meta = SPECIALTY_META[esp] || { color: '#6B7280', icon: 'ti-star', desc: esp }
    const specId = especialidadeToId(esp)
    return {
      id:       specId,
      name:     esp,
      color:    meta.color,
      icon:     meta.icon,
      desc:     meta.desc,
      imagem:   imagemMap[esp],
      services: rows.map(r => {
        const sv = rowToService(r)
        if (r._previa === true) sv.previa = true
        // Só as etapas personalizadas ativas que o serviço usa (as desativadas somem do pedido)
        const ids = (sv.ordemEtapas || []).filter(k => k.startsWith('e:')).map(k => k.slice(2))
        sv.etapasPers = Object.fromEntries(ids.filter(id => etapasPorId[id]).map(id => [id, etapasPorId[id]]))
        sv.ordemEtapas = (sv.ordemEtapas || []).filter(k => !k.startsWith('e:') || etapasPorId[k.slice(2)])
        // Itens inclusos dispensáveis: só os que continuam inclusos e têm desconto
        const inclui = new Set(Array.isArray(r.inclui_ids) ? (r.inclui_ids as string[]) : [])
        sv.inclusosDispensaveis = (Array.isArray(r.inclui_descontos) ? (r.inclui_descontos as { item_id: string; valor: number }[]) : [])
          .filter(d => inclui.has(d.item_id) && textoItem[d.item_id] && Number(d.valor) > 0)
          .map(d => ({ id: d.item_id, nome: textoItem[d.item_id], valor: Math.round(Number(d.valor) * 100) / 100 }))
        return sv
      }),
    }
  })

  return catalog
}
