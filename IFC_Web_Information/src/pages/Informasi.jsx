
import { EVENT, rupiah } from '../data/eventInfo'
import DataTable from '../components/DataTable'

const List = ({ items }) => (
  <ul>
    {items.map(i => <li key={i}>{i}</li>)}
  </ul>
)

export default function Informasi() {
  const { biaya: b } = EVENT

  return (
    <main className="view container info-page">
      <div className="card mt-24">
        <h2>{EVENT.nama}</h2>
        <p className="tema">{EVENT.tema}</p>
        <p>
          Kompetisi futsal antar pelajar yang diselenggarakan oleh{' '}
          {EVENT.penyelenggara}. Peserta: {EVENT.peserta}.
        </p>
      </div>

      <div className="card">
        <h3>Timeline Kegiatan</h3>
        <div className="info-table-wrap timeline-table">
          <DataTable
            head={['Kegiatan', 'Tanggal', 'Tempat']}
            rows={EVENT.timeline}
          />
        </div>
      </div>

      <div className="card">
        <h3>Hadiah — Total {rupiah(EVENT.totalHadiah)}</h3>
        <div className="info-table-wrap">
          <DataTable
            head={['Kategori', 'Hadiah']}
            rows={EVENT.hadiah}
          />
        </div>
      </div>

      <div className="card">
        <h3>Format & Sistem Pertandingan</h3>

        <h4>Babak Penyisihan</h4>
        <List items={EVENT.format.penyisihan} />

        <h4>Babak Gugur</h4>
        <List items={[
          'Perempat Final (8 → 4 tim)',
          'Semifinal (4 → 2 tim)',
          'Final dan perebutan Juara 3'
        ]} />

        <h4>Waktu Pertandingan</h4>
        <List items={EVENT.format.waktu} />

        <h4>Jika Imbang</h4>
        <List items={EVENT.format.imbang} />

        <h4>Penentuan Peringkat Grup (berurutan)</h4>
        <ol className="info">
          {EVENT.format.peringkat.map(i => (
            <li key={i}>{i}</li>
          ))}
        </ol>
      </div>

      <div className="info-grid">
        <div className="card">
          <h3>Kartu & Denda</h3>
          <List items={EVENT.aturan.kartu} />

          <div className="info-table-wrap">
            <DataTable
              head={['Pelanggaran', 'Denda']}
              rows={[
                ['Kartu kuning', rupiah(b.denda.kuning)],
                ['2 kartu kuning dalam 1 laga', rupiah(b.denda.duaKuning)],
                ['Kartu merah langsung', rupiah(b.denda.merah)]
              ]}
            />
          </div>

          <p>
            Denda dipotong dari uang jaminan; kelebihan wajib dilunasi
            sebelum laga berikutnya.
          </p>
        </div>

        <div className="card">
          <h3>Walk Out (WO)</h3>
          <List items={EVENT.aturan.wo} />
        </div>

        <div className="card">
          <h3>Jersey & Perlengkapan</h3>
          <List items={EVENT.aturan.jersey} />
        </div>

        <div className="card">
          <h3>Peraturan Supporter</h3>
          <List items={EVENT.aturan.supporter} />
        </div>
      </div>
    </main>
  )
}
