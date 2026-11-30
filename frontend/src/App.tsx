import { useEffect, useState } from 'react'
import { BarChart3, Layers, Radio, RefreshCw } from 'lucide-react'
import { BatchDashboard } from './components/BatchDashboard'
import { SinglePredictor } from './components/SinglePredictor'
import { fetchHealth } from './services/api'
import type { ChurnPredictionResponse, CustomerInput, HealthResponse } from './types/churn'

type ActiveTab = 'single' | 'batch'

export interface BatchRow {
  id: string
  input: CustomerInput
  result: ChurnPredictionResponse
}

export interface InspectedCustomer {
  id: string
  data: CustomerInput
}

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('single')
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [checkingHealth, setCheckingHealth] = useState(false)
  const [batchRows, setBatchRows] = useState<BatchRow[]>([])
  const [inspectedCustomer, setInspectedCustomer] = useState<InspectedCustomer | null>(null)

  async function checkApiHealth() {
    setCheckingHealth(true)
    try {
      const data = await fetchHealth()
      setHealth(data)
    } catch {
      setHealth(null)
    } finally {
      setCheckingHealth(false)
    }
  }

  useEffect(() => {
    void checkApiHealth()
  }, [])

  function handleInspectFromBatch(row: BatchRow) {
    setInspectedCustomer({ id: row.id, data: row.input })
    setActiveTab('single')
  }

  const isHealthy = health?.status === 'healthy' && health.model_loaded

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-900 text-white shadow-xs">
              <Radio className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-slate-900">
                ChurnGuard
              </h1>
              <p className="text-xs text-slate-500">
                Hệ thống dự đoán &amp; giữ chân khách hàng
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <nav className="flex rounded-lg border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('single')}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  activeTab === 'single'
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="h-4 w-4" strokeWidth={1.5} />
                Phân tích khách hàng
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('batch')}
                className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  activeTab === 'batch'
                    ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="h-4 w-4" strokeWidth={1.5} />
                Phân tích hàng loạt (CSV)
              </button>
            </nav>

            <button
              type="button"
              onClick={() => void checkApiHealth()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition-colors duration-150 hover:border-slate-300 hover:text-slate-900"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isHealthy ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              <span>{isHealthy ? 'Hệ thống sẵn sàng' : 'Mất kết nối máy chủ'}</span>
              <RefreshCw
                className={`h-3.5 w-3.5 text-slate-400 ${checkingHealth ? 'animate-spin' : ''}`}
                strokeWidth={1.5}
              />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-6">
        {activeTab === 'single' ? (
          <SinglePredictor
            inspectedCustomer={inspectedCustomer}
            onClearInspected={() => setInspectedCustomer(null)}
            onBackToBatch={() => setActiveTab('batch')}
          />
        ) : (
          <BatchDashboard
            rows={batchRows}
            onRowsChange={setBatchRows}
            onInspectCustomer={handleInspectFromBatch}
          />
        )}
      </main>
    </div>
  )
}

export default App
