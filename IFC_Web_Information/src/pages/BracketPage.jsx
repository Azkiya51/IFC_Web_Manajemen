import Bracket from '../components/Bracket'
import { EVENT } from '../data/eventInfo'

export default function BracketPage() {
  return (
    <main className="view container">
      <div className="card mt-24">
        <h2>Bagan Turnamen dan Klasemen</h2>
        <p className="sub">
          {EVENT.totalTim} tim · {EVENT.totalGrup} grup (A–D) · {EVENT.timLolos} tim lolos ke babak gugur
        </p>
        <Bracket />
      </div>
    </main>
  )
}