import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getCurrentSession, logoutUser } from '../services/apiAuth'
import Badge from '../components/Badge'
import Bracket from '../components/Bracket'
import DataTable, { skor } from '../components/DataTable'
import { EVENT, rupiah } from '../data/eventInfo'

const MENU = [
  ['Dashboard', 'dash'], ['Data Tim', 'tim'], ['Data Pemain', 'pem'], ['Verifikasi Pembayaran', 'ver'],
  ['Jadwal Pertandingan', 'jad'], ['Hasil Pertandingan', 'has'], ['Bagan Turnamen', 'bag'],
  ['Klasemen', 'kla'], ['Laporan', 'lap'], ['Logout', 'out'],
]

export default function Admin() {
  const [idx, setIdx] = useState(0)
  const [allowed, setAllowed] = useState(false)
  const navigate = useNavigate()
  const klasemenRef = useRef(null)

  useEffect(() => {
    getCurrentSession().then(sesi => {
      if (!sesi || sesi.role !== 'admin') {
        navigate('/')
      } else {
        setAllowed(true)
      }
    })
  }, [navigate])

  if (!allowed) return null

  const panel = MENU[idx][1]
  const pilih = async i => {
    const target = MENU[i][1]
    if (target === 'out') {
      await logoutUser()
      navigate('/')
    } else {
      setIdx(i)
      setTimeout(() => {
        if (target === 'kla') {
          const el = document.getElementById('admin-klasemen') || klasemenRef.current
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      }, 60)
    }
  }

  return (
    <div className="admin">
      <aside className="side">
        <div className="logo">I<span>F</span>C<small>Admin Panel</small></div>
        {MENU.map(([label], i) => (
          <button key={i} className={i === idx ? 'on' : ''} onClick={() => pilih(i)}>{label}</button>
        ))}
      </aside>
      <div className="amain">
        {panel === 'dash' && <Dashboard />}
        {panel === 'tim' && <DataTim />}
        {panel === 'pem' && <DataPemain />}
        {panel === 'ver' && <Verifikasi />}
        {panel === 'jad' && <JadwalPertandingan />}
        {panel === 'has' && <HasilPertandingan />}
        {(panel === 'bag' || panel === 'kla') && (
          <div className="card">
            <h2>Bagan Turnamen dan Klasemen</h2>
            <Bracket isAdmin />
            <div ref={klasemenRef} />
          </div>
        )}
        {panel === 'lap' && <Laporan />}
      </div>
    </div>
  )
}

const hitung = (T, s) => T.filter(t => t.s === s).length

function Dashboard() {
  const { T, M } = useApp()
  const cards = [
    ['Tim Terdaftar', T.length], ['Menunggu Verifikasi', hitung(T, 'Menunggu')],
    ['Terverifikasi', hitung(T, 'Terverifikasi')], ['Total Pertandingan', M.length],
  ]
  return (
    <>
      <h2>Dashboard</h2>
      <p className="sub">Ringkasan informasi turnamen.</p>
      <div className="cards">
        {cards.map(([label, v]) => <div className="card" key={label}><span className="sub">{label}</span><b>{v}</b></div>)}
      </div>
      <div className="card"><h3>Tim Terdaftar</h3>
        <DataTable head={['Nama Tim', 'Status']} rows={T.map(t => [t.n, <Badge s={t.s} />])} />
      </div>
    </>
  )
}

function DataTim() {
  const { T, P, renameTeam, deleteTeam } = useApp()
  const [selected, setSelected] = useState(null)
  const detailRef = useRef(null)

  const bukaDetail = t => {
    setSelected(t)
    setTimeout(() => {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const edit = k => {
    const v = prompt('Nama tim:', T[k].n)
    if (v && v.trim()) renameTeam(k, v.trim())
  }
  const hapus = k => {
    if (confirm('Hapus tim ' + T[k].n + '?')) {
      if (selected?.n === T[k].n) setSelected(null)
      deleteTeam(k)
    }
  }

  const pemainTim = selected ? P.filter(p => p[2] === selected.n) : []

  return (
    <>
      <div className="card">
        <h2>Data Tim</h2>
        <DataTable
          head={['Nama Tim', 'Instansi', 'Kapten', 'Pemain', 'Grup', 'Status', 'Aksi']}
          rows={T.map((t, k) => [
            t.n,
            t.i,
            t.k,
            t.c,
            t.grup || '-',
            <Badge s={t.s} />,
            <>
              <button className="btn btn-light btn-sm" onClick={() => bukaDetail(t)}>Detail</button>{' '}
              <button className="btn btn-primary btn-sm" onClick={() => edit(k)}>Edit</button>{' '}
              <button className="btn btn-bad btn-sm" onClick={() => hapus(k)}>Hapus</button>
            </>,
          ])}
        />
      </div>

      {selected && (
        <div className="card mt-18" ref={detailRef}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3>Detail Tim: {selected.n}</h3>
            <button className="btn btn-light btn-sm" onClick={() => setSelected(null)}>Tutup</button>
          </div>
          <p className="sub">
            Instansi: <b>{selected.i}</b> · Kapten: <b>{selected.k}</b> · Grup: <b>{selected.grup || '-'}</b> · Status: <Badge s={selected.s} />
          </p>

          <h4>Daftar Pemain ({pemainTim.length})</h4>
          {pemainTim.length === 0 ? (
            <p className="sub">Belum ada data pemain terdaftar untuk tim ini.</p>
          ) : (
            <DataTable head={['Nama Pemain', 'NISN']} rows={pemainTim.map(p => [p[0], p[1]])} />
          )}

          <h4 className="mt-14">Dokumen Tim</h4>
          <div className="row">
            {[
              ['Foto Kartu Pelajar', selected.doc_kartu],
              ['Logo Tim', selected.doc_logo],
              ['Bukti Pembayaran', selected.doc_bayar],
            ].map(([label, url]) => (
              <div className="doc" key={label}>
                {url ? (
                  <a href={url} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'underline', fontWeight: 600 }}>
                    Lihat {label} ↗
                  </a>
                ) : (
                  <span style={{ color: '#94a3b8' }}>{label} (Belum ada)</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function DataPemain() {
  const { P } = useApp()
  return <div className="card"><h2>Data Pemain</h2><DataTable head={['Nama', 'NISN', 'Tim']} rows={P} /></div>
}

function Verifikasi() {
  const { T, P, updateTeam } = useApp()
  const menunggu = T.map((t, k) => ({ t, k })).filter(x => x.t.s === 'Menunggu')
  const [pilih, setPilih] = useState('')
  const [alasan, setAlasan] = useState('')
  const aktif = menunggu.find(x => String(x.k) === pilih) || menunggu[0]

  const proses = ok => {
    if (!aktif) return
    if (!ok && !alasan.trim()) { alert('Alasan penolakan wajib diisi.'); return }
    updateTeam(aktif.k, { s: ok ? 'Terverifikasi' : 'Ditolak', r: ok ? '' : alasan.trim() })
    setAlasan(''); setPilih('')
  }

  return (
    <div className="card">
      <h2>Verifikasi Pembayaran</h2>
      <p className="sub">Periksa data tim, pemain, dan dokumen.</p>
      <label>Pilih tim (menunggu verifikasi)</label>
      <select value={aktif ? String(aktif.k) : ''} onChange={e => setPilih(e.target.value)}>
        {menunggu.map(x => <option key={x.k} value={x.k}>{x.t.n}</option>)}
      </select>
      {!aktif ? <p className="mt-14">Tidak ada pendaftaran yang menunggu verifikasi.</p> : (
        <>
          <h4>Data Tim</h4>
          <DataTable head={['Tim', 'Instansi', 'Kapten', 'Pemain']} rows={[[aktif.t.n, aktif.t.i, aktif.t.k, aktif.t.c]]} />
          <h4>Daftar Pemain</h4>
          <DataTable head={['Nama', 'NISN']} rows={P.filter(p => p[2] === aktif.t.n).map(p => [p[0], p[1]])} />
          <h4>Dokumen</h4>
          <div className="row">
            {[
              ['Foto Kartu Pelajar', aktif.t.doc_kartu],
              ['Logo Tim', aktif.t.doc_logo],
              ['Bukti Pembayaran', aktif.t.doc_bayar],
            ].map(([label, url]) => (
              <div className="doc" key={label}>
                {url ? (
                  <a href={url} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'underline', fontWeight: 600 }}>
                    Lihat {label} ↗
                  </a>
                ) : (
                  <span style={{ color: '#94a3b8' }}>{label} (Belum ada)</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      <label>Alasan penolakan (wajib jika ditolak)</label>
      <textarea rows="3" value={alasan} onChange={e => setAlasan(e.target.value)} placeholder="Tuliskan alasan dan petunjuk perbaikan" />
      <div className="form-actions start">
        <button className="btn btn-ok" onClick={() => proses(true)}>Terima</button>
        <button className="btn btn-bad" onClick={() => proses(false)}>Tolak</button>
      </div>
    </div>
  )
}

function JadwalPertandingan() {
  const { T, M, addMatch, editMatch, deleteMatch, updateMatch } = useApp()
  const [f, setF] = useState({ d: '', w: '', a: '', b: '', babak: 'Grup' })
  const a = f.a || T[0]?.n, b = f.b || T[0]?.n
  const set = k => e => setF(x => ({ ...x, [k]: e.target.value }))

  const tambah = () => {
    if (!f.d || !f.w || a === b) { alert('Lengkapi tanggal, waktu, dan pilih dua tim yang berbeda.'); return }
    addMatch({ d: f.d, t: f.w, a, b, l: '1', x: 0, y: 0, s: 'Akan Datang', babak: f.babak, paruh: 'Babak 1' })
    setF({ d: '', w: '', a: '', b: '', babak: 'Grup' })
  }
  const edit = k => {
    const d = prompt('Tanggal (YYYY-MM-DD):', M[k].d)
    const w = d && prompt('Waktu (HH:MM):', M[k].t)
    if (d && w) editMatch(k, { d, t: w })
  }

  return (
    <div className="card">
      <h2>Jadwal Pertandingan</h2>
      <p className="sub">Tambah jadwal baru serta kelola skor, fase, babak, dan status seluruh pertandingan.</p>
      <div className="row">
        <div><label>Tanggal</label><input type="date" value={f.d} onChange={set('d')} /></div>
        <div><label>Waktu</label><input type="time" value={f.w} onChange={set('w')} /></div>
        <div>
          <label>Fase</label>
          <select value={f.babak} onChange={set('babak')}>
            {['Grup', 'QF1', 'QF2', 'QF3', 'QF4', 'SF1', 'SF2', 'Final', 'Juara 3'].map(x => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
        </div>
        <div><label>Tim A</label><select value={a} onChange={set('a')}>{T.map(t => <option key={t.n}>{t.n}</option>)}</select></div>
        <div><label>Tim B</label><select value={b} onChange={set('b')}>{T.map(t => <option key={t.n}>{t.n}</option>)}</select></div>
        <div><label>Lapangan</label><select><option value="1">Lapangan 1</option></select></div>
        <button className="btn btn-primary" onClick={tambah}>Tambah</button>
      </div>
      <div className="mt-18">
        <DataTable
          head={['Tanggal', 'Waktu', 'Fase', 'Pertandingan', 'Skor', 'Babak', 'Status', 'Aksi']}
          rows={M.map((m, k) => [
            m.d,
            m.t,
            <select style={{ minWidth: '88px' }} value={m.babak || 'Grup'} onChange={e => updateMatch(k, 'babak', e.target.value)}>
              {['Grup', 'QF1', 'QF2', 'QF3', 'QF4', 'SF1', 'SF2', 'Final', 'Juara 3'].map(x => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>,
            `${m.a} vs ${m.b} (Lap. 1)`,
            <>
              <input className="input-skor" type="number" min="0" value={m.x} onChange={e => updateMatch(k, 'x', e.target.value)} />
              {' - '}
              <input className="input-skor" type="number" min="0" value={m.y} onChange={e => updateMatch(k, 'y', e.target.value)} />
            </>,
            <select style={{ minWidth: '112px' }} value={m.paruh || 'Babak 1'} onChange={e => updateMatch(k, 'paruh', e.target.value)}>
              {['Babak 1', 'Istirahat', 'Babak 2', 'Extra Time', 'Adu Penalti'].map(x => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>,
            <select style={{ minWidth: '132px' }} value={m.s} onChange={e => updateMatch(k, 's', e.target.value)}>
              {['Akan Datang', 'Berlangsung', 'Selesai'].map(x => <option key={x}>{x}</option>)}
            </select>,
            <>
              <button className="btn btn-light btn-sm" onClick={() => edit(k)}>Edit</button>{' '}
              <button className="btn btn-bad btn-sm" onClick={() => deleteMatch(k)}>Hapus</button>
            </>,
          ])}
        />
      </div>
    </div>
  )
}

function HasilPertandingan() {
  const { M } = useApp()
  const [filterFase, setFilterFase] = useState('Semua')

  const selesai = M.filter(m => m.s === 'Selesai')
  const tampil = filterFase === 'Semua'
    ? selesai
    : selesai.filter(m => (m.babak || 'Grup') === filterFase)

  const hasilTeks = m => {
    if (m.x > m.y) return `${m.a} Menang`
    if (m.y > m.x) return `${m.b} Menang`
    return 'Seri'
  }

  return (
    <div className="card">
      <h2>Hasil Pertandingan</h2>
      <p className="sub">Rekap skor akhir pertandingan yang telah selesai.</p>

      <div className="row" style={{ marginBottom: '14px' }}>
        <div style={{ maxWidth: '220px' }}>
          <label>Filter Fase</label>
          <select value={filterFase} onChange={e => setFilterFase(e.target.value)}>
            {['Semua', 'Grup', 'QF1', 'QF2', 'QF3', 'QF4', 'SF1', 'SF2', 'Final', 'Juara 3'].map(x => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
        </div>
      </div>

      {tampil.length === 0 ? (
        <p className="sub">Belum ada hasil pertandingan pada fase ini.</p>
      ) : (
        <DataTable
          head={['Tanggal', 'Waktu', 'Fase', 'Pertandingan', 'Skor', 'Keterangan']}
          rows={tampil.map(m => [
            m.d,
            m.t,
            m.babak || 'Grup',
            `${m.a} vs ${m.b}`,
            skor(m),
            hasilTeks(m),
          ])}
        />
      )}
    </div>
  )
}

function Laporan() {
  const { T, M } = useApp()
  const ok = hitung(T, 'Terverifikasi')
  const gol = M.reduce((a, m) => a + (m.s === 'Akan Datang' ? 0 : m.x + m.y), 0)
  return (
    <div className="card"><h2>Laporan</h2>
      <h4>Rekap Pendaftaran</h4>
      <DataTable head={['Status', 'Jumlah']} rows={[['Terverifikasi', ok], ['Menunggu', hitung(T, 'Menunggu')], ['Ditolak', hitung(T, 'Ditolak')], ['Total', T.length]]} />
      <h4>Rekap Pembayaran</h4>
      <p>Pembayaran diterima: {ok} tim × {rupiah(EVENT.biaya.pendaftaran)} = <b>{rupiah(ok * EVENT.biaya.pendaftaran)}</b></p>
      <h4>Hasil Turnamen</h4>
      <DataTable head={['Pertandingan', 'Skor']} rows={M.filter(m => m.s === 'Selesai').map(m => [`${m.a} vs ${m.b}`, skor(m)])} />
      <p className="my-10">Total gol: <b>{gol}</b></p>
      <button className="btn btn-primary" onClick={() => window.print()}>Cetak Laporan</button>
    </div>
  )
}