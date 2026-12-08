'use client'
import Wizard from '@/components/Wizard'

export default function PreviaWizard({ dados }: { dados: Record<string, unknown> }) {
  return <Wizard previa={dados} />
}
