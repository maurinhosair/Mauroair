import React, { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plane, Bell, Calendar as CalendarIcon, Clock, Luggage, Search, ArrowUpDown, SlidersHorizontal, DollarSign, ShieldCheck, Info } from 'lucide-react'
import { format } from 'date-fns'

// =============================================
// Mauro Airlines — SPA com filtros + baselines
// =============================================

const cad = (n: number) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(n)
const minsToHHMM = (mins: number) => {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return `${h}h ${m.toString().padStart(2, '0')}m`
}

// Padrões mínimos de preço (CAD) — fornecidos pelo usuário
const priceBaselines: Record<string, number> = {
  REC: 800,       // Recife (ida e volta)
  SAO: 550,       // São Paulo (GRU/CGH/VCP) ida e volta
  SouthAmerica: 500, // países da América do Sul (em geral)
  Caribbean: 300, // Caribe (em geral)
  Asia: 900,      // Japão, China, Coreia (ida e volta)
}

// Resultados simulados (apenas para demo)
const demoResults: any[] = [
  {
    id: 'demo1',
    provider: 'amadeus',
    currency: 'CAD',
    total: 412.36,
    legs: [
      { from: 'YYZ', to: 'SDQ', dep: '2025-10-05T08:25:00-04:00', durationMins: 220, airline: 'DM', flightNo: 'DM101', cabin: 'ECONOMY', stops: 0 },
      { from: 'SDQ', to: 'YYZ', dep: '2025-10-21T14:00:00-04:00', durationMins: 245, airline: 'DM', flightNo: 'DM202', cabin: 'ECONOMY', stops: 0 },
    ],
    bagsIncluded: 0,
    cabin: 'ECONOMY',
    refundable: false,
    score: 0.86,
    deepLink: '#'
  },
  {
    id: 'demo2',
    provider: 'aircanadaNDC',
    currency: 'CAD',
    total: 598.12,
    legs: [
      { from: 'YYZ', to: 'GRU', dep: '2025-11-02T06:10:00-04:00', durationMins: 415, airline: 'AC', flightNo: 'AC94', cabin: 'ECONOMY', stops: 0 },
      { from: 'GRU', to: 'YYZ', dep: '2025-11-18T13:15:00-05:00', durationMins: 385, airline: 'AC', flightNo: 'AC95', cabin: 'ECONOMY', stops: 0 },
    ],
    bagsIncluded: 1,
    cabin: 'ECONOMY',
    refundable: true,
    score: 0.80,
    deepLink: '#'
  },
  {
    id: 'demo3',
    provider: 'latam',
    currency: 'CAD',
    total: 705.55,
    legs: [
      { from: 'YUL', to: 'REC', dep: '2025-10-10T19:40:00-04:00', durationMins: 870, airline: 'LA', flightNo: 'LA8010', cabin: 'ECONOMY', stops: 1 },
      { from: 'REC', to: 'YUL', dep: '2025-10-28T14:55:00-03:00', durationMins: 905, airline: 'LA', flightNo: 'LA8009', cabin: 'ECONOMY', stops: 1 },
    ],
    bagsIncluded: 1,
    cabin: 'ECONOMY',
    refundable: false,
    score: 0.72,
    deepLink: '#'
  }
]

export default function App() {
  const [origins, setOrigins] = useState(['YYZ','YUL','YOW','DTW','MIA'])
  const [destinations, setDestinations] = useState(['BR','PT','IE','FR','JP','CN','KR'])
  const [dateFrom, setDateFrom] = useState<string>(format(new Date(), 'yyyy-MM-dd'))
  const [dateTo, setDateTo] = useState<string>(format(new Date(Date.now() + 1000*60*60*24*14), 'yyyy-MM-dd'))
  const [nightsMin, setNightsMin] = useState<number>(14)
  const [nightsMax, setNightsMax] = useState<number>(21)
  const [maxStops, setMaxStops] = useState<number>(2)
  const [bags, setBags] = useState<number>(0)
  const [maxDuration, setMaxDuration] = useState<number>(1440)
  const [sortBy, setSortBy] = useState<'best'|'cheapest'|'fastest'|'custom'>('best')
  const [loading, setLoading] = useState(false)
  const [rows, setRows] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [threshold, setThreshold] = useState<number>(15)

  const query = useMemo(() => ({
    origins,
    destinations,
    dateFrom,
    dateTo,
    tripType: 'ROUND',
    nightsMin,
    nightsMax,
    maxStops,
    bags,
    maxDurationMins: maxDuration,
    cabin: 'ECONOMY',
    providers: ['amadeus','duffel','kiwi','aircanadaNDC','latam','copa','arajet'],
    sortBy,
    currency: 'CAD'
  }), [origins, destinations, dateFrom, dateTo, nightsMin, nightsMax, maxStops, bags, maxDuration, sortBy])

  const runSearch = async () => {
    setLoading(True); setError(null);
  }
  useEffect(() => { setRows(demoResults) }, [])

  const subscribeAlert = async () => {
    alert('(Demo) Alerta cadastrado para ' + email + ' quando cair ' + threshold + '%')
  }

  const isGoodDeal = (row: any) => {
    const total = row.total as number
    const to = row.legs?.[0]?.to as string | undefined
    if (!to) return false
    if (to === 'REC') return total < priceBaselines.REC
    if (['GRU','CGH','VCP'].includes(to)) return total < priceBaselines.SAO
    if (['NRT','HND','KIX','PVG','PEK','CAN','ICN','GMP','PUS'].includes(to)) return total < priceBaselines.Asia
    if (['PUJ','SDQ','CUN','MBJ','AUA','SJU','NAS'].includes(to)) return total < priceBaselines.Caribbean
    // América do Sul genérica (BOG, LIM, SCL, EZE, UIO, ASU, etc.)
    if (['BOG','LIM','SCL','EZE','UIO','ASU','LPB','VVI','MVD','COR','ROS','CWB','SSA','FOR','BEL','SLZ','POA','BSB','GIG'].includes(to)) return total < priceBaselines.SouthAmerica
    return false
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-white to-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Plane className="w-6 h-6" />
          <h1 className="text-xl font-semibold">Mauro Airlines</h1>
          <span className="ml-auto text-xs text-slate-500 flex items-center gap-1"><ShieldCheck className="w-4 h-4"/> CAD • Resultados priorizam menor preço</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="bg-white rounded-2xl shadow p-4">
          <div className="grid md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-3">
              <label className="text-xs font-medium">Aeroportos de origem (IATA)</label>
              <input value={origins.join(', ')} onChange={e=>setOrigins(e.target.value.split(',').map(s=>s.trim().toUpperCase()).filter(Boolean))} className="w-full border rounded-xl px-3 py-2" placeholder="YYZ, YUL, YOW, DTW, MIA" />
            </div>
            <div className="md:col-span-3">
              <label className="text-xs font-medium">Destinos (país/cidade)</label>
              <input value={destinations.join(', ')} onChange={e=>setDestinations(e.target.value.split(',').map(s=>s.trim()).filter(Boolean))} className="w-full border rounded-xl px-3 py-2" placeholder="BR, PT, IE, FR, JP, CN, KR" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium flex items-center gap-1"><CalendarIcon className="w-4 h-4"/> Ida</label>
              <input type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium flex items-center gap-1"><CalendarIcon className="w-4 h-4"/> Volta</label>
              <input type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} className="w-full border rounded-xl px-3 py-2" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium flex items-center gap-1"><Clock className="w-4 h-4"/> Noites</label>
              <div className="flex gap-2">
                <input type="number" min={1} value={nightsMin} onChange={e=>setNightsMin(parseInt(e.target.value||'0'))} className="w-1/2 border rounded-xl px-3 py-2" />
                <input type="number" min={nightsMin} value={nightsMax} onChange={e=>setNightsMax(parseInt(e.target.value||'0'))} className="w-1/2 border rounded-xl px-3 py-2" />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium flex items-center gap-1"><SlidersHorizontal className="w-4 h-4"/> Paradas máx.</label>
              <input type="number" min={0} max={3} value={maxStops} onChange={e=>setMaxStops(parseInt(e.target.value||'0'))} className="w-full border rounded-xl px-3 py-2" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium flex items-center gap-1"><Luggage className="w-4 h-4"/> Malas despachadas</label>
              <input type="number" min={0} max={2} value={bags} onChange={e=>setBags(parseInt(e.target.value||'0'))} className="w-full border rounded-xl px-3 py-2" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium flex items-center gap-1"><Clock className="w-4 h-4"/> Duração máx. (min)</label>
              <input type="number" min={60} step={30} value={maxDuration} onChange={e=>setMaxDuration(parseInt(e.target.value||'0'))} className="w-full border rounded-xl px-3 py-2" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium">Ordenar por</label>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value as any)} className="w-full border rounded-xl px-3 py-2">
                <option value="best">Melhor (score)</option>
                <option value="cheapest">Mais barato</option>
                <option value="fastest">Mais rápido</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <button onClick={()=>setRows(demoResults)} className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 text-white rounded-2xl px-4 py-2 shadow">
                <Search className="w-4 h-4"/> Buscar
              </button>
            </div>
          </div>
          {error && (
            <p className="text-xs text-amber-700 mt-2 flex items-center gap-2"><Info className="w-4 h-4"/> {error} — resultados de demonstração exibidos.</p>
          )}
        </motion.div>

        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="bg-white rounded-2xl shadow overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between border-b">
            <div className="flex items-center gap-2 text-sm text-slate-600"><ArrowUpDown className="w-4 h-4"/> Melhor oportunidade primeiro</div>
            <div className="text-xs text-slate-500">Moeda: CAD • {rows.length} opções</div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left px-3 py-2">Rank</th>
                  <th className="text-left px-3 py-2">Rota</th>
                  <th className="text-left px-3 py-2">Preço</th>
                  <th className="text-left px-3 py-2">Deal?</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-3 py-3">{i+1}</td>
                    <td className="px-3 py-3">{r.legs?.[0]?.from} → {r.legs?.[0]?.to}</td>
                    <td className="px-3 py-3 font-semibold">{cad(r.total)}</td>
                    <td className="px-3 py-3">{isGoodDeal(r) ? '✅ Barato' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} className="bg-white rounded-2xl shadow p-4">
          <div className="flex flex-col md:flex-row gap-3 md:items-end">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5"/>
              <h2 className="font-semibold">Alertas de queda de preço</h2>
            </div>
            <div className="md:ml-auto grid md:grid-cols-12 gap-2 w-full md:w-auto">
              <input placeholder="seu@email.com" value={email} onChange={e=>setEmail(e.target.value)} className="md:col-span-6 border rounded-xl px-3 py-2"/>
              <div className="md:col-span-4 flex items-center gap-2 border rounded-xl px-3 py-2">
                <DollarSign className="w-4 h-4"/>
                <span className="text-xs">Cair</span>
                <input type="number" min={5} max={70} value={threshold} onChange={e=>setThreshold(parseInt(e.target.value||'0'))} className="w-16 border rounded-lg px-2 py-1"/>
                <span className="text-xs">%</span>
              </div>
              <button onClick={subscribeAlert} className="md:col-span-2 inline-flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-2xl px-4 py-2 shadow">
                <Bell className="w-4 h-4"/> Criar alerta
              </button>
            </div>
          </div>
        </motion.div>

      </main>

      <footer className="py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Mauro Airlines — protótipo UI. Feito para buscas em CAD e ofertas mais baratas possíveis.
      </footer>
    </div>
  )
}
