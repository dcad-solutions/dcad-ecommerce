import { supabaseAdmin } from '@/lib/supabase-server'
import PreviaWizard from './PreviaWizard'

// Prévia do fluxo de um serviço (Admin → Serviços → Prévia no portal). O link vale 2 horas.
export const dynamic = 'force-dynamic'

export default async function PreviaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const valido = /^[0-9a-f-]{36}$/i.test(id)
  const db = await supabaseAdmin()
  const { data } = valido
    ? await db.from('servico_previas').select('dados, expira_em').eq('id', id).maybeSingle()
    : { data: null }
  if (!data || new Date(data.expira_em).getTime() < Date.now()) {
    return (
      <main style={{ minHeight: '100dvh', background: '#0F0F0F', color: '#F0F0F0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px 16px', textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ maxWidth: 440 }}>
          <h1 style={{ fontSize: 20, margin: '0 0 8px' }}>Prévia expirada</h1>
          <p style={{ color: '#9A9A9A', margin: 0 }}>Este link de prévia não vale mais. Volte ao cadastro do serviço no Admin e clique de novo em “Prévia no portal”.</p>
        </div>
      </main>
    )
  }
  return <PreviaWizard dados={data.dados as Record<string, unknown>} />
}
