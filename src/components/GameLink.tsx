import PairHost from './PairHost'
import PhoneLink from './PhoneLink'
import SaveSync from './SaveSync'
import { useLink } from '../services/link'
type P = { merge: (d: Record<string, boolean>, c: Record<string, number>) => void; counts: Record<string, number>; onOpenMap?: () => void }
// Aba "Jogo (PC)": no PC, vincula celulares e lê o save; no celular, vincula ao PC e lê o save dele pela rede.
export default function GameLink({ merge, counts, onOpenMap }: P) {
  const link = useLink(), pc = !!window.electronAPI
  return <div className="space-y-6">
    {pc ? <PairHost /> : <PhoneLink />}
    {(pc || link) && <SaveSync merge={merge} counts={counts} onOpenMap={onOpenMap} />}
  </div>
}
