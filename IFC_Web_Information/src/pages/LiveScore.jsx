
import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import DataTable, { skor } from '../components/DataTable'

export default function LiveScore() {
  const { M } = useApp()
  const [now, setNow] = useState(Date.now())

  const live = M.find(m => m.s === 'Berlangsung')
  const selesaiList = M.filter(m => m.s === 'Selesai')
  const terakhirSelesai = selesaiList[selesaiList.length - 1]
  const tampil = live || terakhirSelesai

  useEffect(() => {
    if (!live || live.paruh === 'Istirahat') return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [live])

  let clock = '00:00'
  if (live) {
    if (live.paruh === 'Istirahat') {
      clock = 'ISTIRAHAT'
    } else if (live.started_at) {
      const diffSec = Math.max(0, Math.floor((now - new Date(live.started_at).getTime()) / 1000))
      const mm = String(Math.floor(diffSec / 60)).padStart(2, '0')
      const ss = String(diffSec % 60).padStart(2, '0')
      clock = `${mm}:${ss}`
    }
  }

  return (
    <main className="view container live-score-page">
      <div className="mt-24">
        <div className="card">
          <h2>Live Score</h2>
          <p className="sub">Hanya satu pertandingan berlangsung di Lapangan 1.</p>
          {tampil ? (
            <div className="live">
              <small style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Lapangan 1 · {tampil.babak || 'Grup'}
              </small>
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px', marginBottom: '6px' }}>
                {live ? (live.paruh || 'Babak 1') : 'Pertandingan Berakhir'}
              </div>
              {live ? (
                <span className="badge">
                  {live.paruh === 'Istirahat' ? 'ISTIRAHAT' : `LIVE ${clock}`}
                </span>
              ) : (
                <span className="badge" style={{ background: '#e2e8f0', color: '#334155' }}>
                  SELESAI
                </span>
              )}
              <div className="match">
                <b>{tampil.a}</b>
                <span className="score">{tampil.x} - {tampil.y}</span>
                <b>{tampil.b}</b>
              </div>
            </div>
          ) : (
            <p>Tidak ada pertandingan yang sedang berlangsung.</p>
          )}
          <h3 className="title-hasil">Hasil Pertandingan</h3>
          <DataTable
            head={['Fase', 'Pertandingan', 'Skor']}
            rows={selesaiList.map(m => [m.babak || 'Grup', `${m.a} vs ${m.b}`, skor(m)])}
          />
        </div>
      </div>
    </main>
  )
}