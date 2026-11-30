import { useState } from 'react'
import { ArrowUpRight, Database, Download, FileSpreadsheet, Loader2, Search, Upload } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { BatchRow } from '../App'
import { buildSampleBatchCustomers, CUSTOMER_PRESETS } from '../data/presets'
import { predictBatchCustomers } from '../services/api'
import type { CustomerInput } from '../types/churn'

interface BatchDashboardProps {
  rows: BatchRow[]
  onRowsChange: (rows: BatchRow[]) => void
  onInspectCustomer: (row: BatchRow) => void
}

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseTelcoCsv(text: string): { ids: string[]; customers: CustomerInput[] } {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    throw new Error('File CSV cần có dòng tiêu đề và ít nhất 1 dòng dữ liệu.')
  }

  const headers = parseCsvLine(lines[0])
  const indexOf = (name: string) => headers.indexOf(name)

  const requiredCols = [
    'gender',
    'SeniorCitizen',
    'Partner',
    'Dependents',
    'tenure',
    'PhoneService',
    'MultipleLines',
    'InternetService',
    'OnlineSecurity',
    'OnlineBackup',
    'DeviceProtection',
    'TechSupport',
    'StreamingTV',
    'StreamingMovies',
    'Contract',
    'PaperlessBilling',
    'PaymentMethod',
    'MonthlyCharges',
    'TotalCharges',
  ]

  for (const col of requiredCols) {
    if (indexOf(col) === -1) {
      throw new Error(`Thiếu cột bắt buộc trong CSV: ${col}`)
    }
  }

  const idIdx = indexOf('customerID')
  const ids: string[] = []
  const customers: CustomerInput[] = []

  for (let i = 1; i < Math.min(lines.length, 201); i += 1) {
    const row = parseCsvLine(lines[i])
    if (row.length < headers.length) continue
    const get = (col: string) => row[indexOf(col)]
    const rawTotal = get('TotalCharges')
    const parsedTotal = rawTotal === '' ? 0 : Number(rawTotal)

    ids.push(idIdx >= 0 ? row[idIdx] : `CUST-${String(i).padStart(3, '0')}`)
    customers.push({
      gender: get('gender') as CustomerInput['gender'],
      SeniorCitizen: Number(get('SeniorCitizen')),
      Partner: get('Partner') as CustomerInput['Partner'],
      Dependents: get('Dependents') as CustomerInput['Dependents'],
      tenure: Number(get('tenure')),
      PhoneService: get('PhoneService') as CustomerInput['PhoneService'],
      MultipleLines: get('MultipleLines') as CustomerInput['MultipleLines'],
      InternetService: get('InternetService') as CustomerInput['InternetService'],
      OnlineSecurity: get('OnlineSecurity') as CustomerInput['OnlineSecurity'],
      OnlineBackup: get('OnlineBackup') as CustomerInput['OnlineBackup'],
      DeviceProtection: get('DeviceProtection') as CustomerInput['DeviceProtection'],
      TechSupport: get('TechSupport') as CustomerInput['TechSupport'],
      StreamingTV: get('StreamingTV') as CustomerInput['StreamingTV'],
      StreamingMovies: get('StreamingMovies') as CustomerInput['StreamingMovies'],
      Contract: get('Contract') as CustomerInput['Contract'],
      PaperlessBilling: get('PaperlessBilling') as CustomerInput['PaperlessBilling'],
      PaymentMethod: get('PaymentMethod') as CustomerInput['PaymentMethod'],
      MonthlyCharges: Number(get('MonthlyCharges')),
      TotalCharges: Number.isNaN(parsedTotal) ? 0 : parsedTotal,
    })
  }

  return { ids, customers }
}

const PIE_COLORS = {
  High: '#e11d48',
  Medium: '#d97706',
  Low: '#059669',
}

const CONTRACT_LABELS: Record<string, string> = {
  'Month-to-month': 'Theo tháng',
  'One year': '1 năm',
  'Two year': '2 năm',
}

const RISK_LABELS: Record<'High' | 'Medium' | 'Low', string> = {
  High: 'Cao',
  Medium: 'Trung bình',
  Low: 'Thấp',
}

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

export function BatchDashboard({
  rows,
  onRowsChange,
  onInspectCustomer,
}: BatchDashboardProps) {
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'High' | 'Medium' | 'Low'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function runBatch(ids: string[], customers: CustomerInput[]) {
    setLoading(true)
    setError(null)
    try {
      const response = await predictBatchCustomers(customers)
      const merged: BatchRow[] = response.predictions.map((result, idx) => ({
        id: ids[idx] ?? `CUST-${String(idx + 1).padStart(3, '0')}`,
        input: customers[idx],
        result,
      }))
      merged.sort((a, b) => b.result.churn_probability - a.result.churn_probability)
      onRowsChange(merged)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể xử lý danh sách khách hàng')
    } finally {
      setLoading(false)
    }
  }

  function handleSampleBatch() {
    const customers = buildSampleBatchCustomers()
    const ids = customers.map((_, idx) => `DEMO-${String(idx + 1).padStart(3, '0')}`)
    void runBatch(ids, customers)
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file) return
    try {
      const text = await file.text()
      const { ids, customers } = parseTelcoCsv(text)
      await runBatch(ids, customers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể đọc file CSV')
    }
  }

  const total = rows.length
  const churnCount = rows.filter((r) => r.result.churn_prediction === 'Churn').length
  const highCount = rows.filter((r) => r.result.risk_level === 'High').length
  const mediumCount = rows.filter((r) => r.result.risk_level === 'Medium').length
  const lowCount = rows.filter((r) => r.result.risk_level === 'Low').length
  const totalMonthlyRevenue = rows.reduce((sum, r) => sum + r.input.MonthlyCharges, 0)
  const highRiskMonthlyRevenue = rows
    .filter((r) => r.result.risk_level === 'High')
    .reduce((sum, r) => sum + r.input.MonthlyCharges, 0)

  const pieData = [
    { name: 'Rủi ro cao', value: highCount, color: PIE_COLORS.High },
    { name: 'Trung bình', value: mediumCount, color: PIE_COLORS.Medium },
    { name: 'Rủi ro thấp', value: lowCount, color: PIE_COLORS.Low },
  ].filter((d) => d.value > 0)

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredRows = rows.filter((row) => {
    const matchesTier = riskFilter === 'ALL' || row.result.risk_level === riskFilter
    const matchesQuery = !normalizedQuery || row.id.toLowerCase().includes(normalizedQuery)
    return matchesTier && matchesQuery
  })

  function handleDownloadTemplateCsv() {
    const columns = [
      'customerID',
      'gender',
      'SeniorCitizen',
      'Partner',
      'Dependents',
      'tenure',
      'PhoneService',
      'MultipleLines',
      'InternetService',
      'OnlineSecurity',
      'OnlineBackup',
      'DeviceProtection',
      'TechSupport',
      'StreamingTV',
      'StreamingMovies',
      'Contract',
      'PaperlessBilling',
      'PaymentMethod',
      'MonthlyCharges',
      'TotalCharges',
    ]
    const sampleLines = CUSTOMER_PRESETS.map((preset, idx) => {
      const d = preset.data
      return [
        `SAMPLE-${String(idx + 1).padStart(3, '0')}`,
        d.gender,
        String(d.SeniorCitizen),
        d.Partner,
        d.Dependents,
        String(d.tenure),
        d.PhoneService,
        d.MultipleLines,
        d.InternetService,
        d.OnlineSecurity,
        d.OnlineBackup,
        d.DeviceProtection,
        d.TechSupport,
        d.StreamingTV,
        d.StreamingMovies,
        d.Contract,
        d.PaperlessBilling,
        d.PaymentMethod,
        String(d.MonthlyCharges),
        String(d.TotalCharges),
      ].join(',')
    })
    const blob = new Blob([[columns.join(','), ...sampleLines].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'mau_danh_sach_khach_hang.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function handleExportCsv() {
    if (filteredRows.length === 0) return
    const header = [
      'Mã KH',
      'Loại hợp đồng',
      'Số tháng gắn bó',
      'Cước tháng ($)',
      'Nguy cơ rời bỏ (%)',
      'Mức độ rủi ro',
      'Kế hoạch giữ chân đề xuất',
    ].join(',')

    const lines = filteredRows.map((row) =>
      [
        escapeCsvCell(row.id),
        escapeCsvCell(CONTRACT_LABELS[row.input.Contract] ?? row.input.Contract),
        String(row.input.tenure),
        row.input.MonthlyCharges.toFixed(1),
        (row.result.churn_probability * 100).toFixed(1),
        escapeCsvCell(RISK_LABELS[row.result.risk_level]),
        escapeCsvCell(row.result.recommendation),
      ].join(','),
    )

    const csvContent = `\uFEFF${[header, ...lines].join('\n')}`
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'danh_sach_cham_soc_khach_hang.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Phân tích tập khách hàng hàng loạt (CSV)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tải lên danh sách khách hàng (.csv, tối đa 200 dòng/lượt) hoặc dùng dữ liệu mẫu để lọc nhóm cần chăm sóc ưu tiên
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSampleBatch}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            ) : (
              <Database className="h-4 w-4" strokeWidth={1.5} />
            )}
            Chạy thử 16 khách hàng mẫu
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50">
            <Upload className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
            Tải file CSV
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => void handleFileUpload(e.target.files?.[0])}
            />
          </label>

          <button
            type="button"
            onClick={handleDownloadTemplateCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 hover:text-slate-900"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} />
            File CSV mẫu
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <FileSpreadsheet className="h-9 w-9 text-slate-400" strokeWidth={1.5} />
          <p className="mt-3 text-sm font-medium text-slate-700">
            Chưa có danh sách khách hàng nào được phân tích
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Nhấn &ldquo;Chạy thử 16 khách hàng mẫu&rdquo; hoặc tải file CSV để xem phân bố rủi ro
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs text-slate-500">Tổng khách hàng</div>
              <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
                {total}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs text-slate-500">Có nguy cơ rời bỏ</div>
              <div className="mt-1.5 text-2xl font-semibold text-rose-600 tabular-nums">
                {churnCount}{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({Math.round((churnCount / total) * 100)}%)
                </span>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs text-slate-500">Nhóm rủi ro cao</div>
              <div className="mt-1.5 text-2xl font-semibold text-amber-600 tabular-nums">
                {highCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="text-xs text-slate-500">Doanh thu tháng rủi ro cao</div>
              <div className="mt-1.5 text-2xl font-semibold text-sky-600 tabular-nums">
                ${highRiskMonthlyRevenue.toFixed(0)}{' '}
                <span className="text-xs font-normal text-slate-500">
                  / ${totalMonthlyRevenue.toFixed(0)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Phân bố tầng rủi ro</h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '0.5rem',
                        color: '#0f172a',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex justify-center gap-4 text-xs text-slate-600 tabular-nums">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-rose-600" /> Cao ({highCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-600" /> Trung bình ({mediumCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" /> Thấp ({lowCount})
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Danh sách khách hàng (Ưu tiên rủi ro giảm dần)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Nhấn vào một khách hàng để xem phân tích chi tiết và mô phỏng giữ chân
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      strokeWidth={1.5}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm mã KH..."
                      className="w-32 rounded-md border border-slate-300 bg-white py-1 pl-8 pr-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {(
                      [
                        ['ALL', 'Tất cả'],
                        ['High', 'Cao'],
                        ['Medium', 'Trung bình'],
                        ['Low', 'Thấp'],
                      ] as const
                    ).map(([tier, label]) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setRiskFilter(tier)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                          riskFilter === tier
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredRows.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.5} />
                    Xuất CSV
                  </button>
                </div>
              </div>

              <div className="max-h-80 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5 font-medium">Mã KH</th>
                      <th className="px-3 py-2.5 font-medium">Hợp đồng</th>
                      <th className="px-3 py-2.5 text-right font-medium">Tháng</th>
                      <th className="px-3 py-2.5 text-right font-medium">Cước/tháng</th>
                      <th className="px-3 py-2.5 text-right font-medium">Nguy cơ</th>
                      <th className="px-3 py-2.5 font-medium">Mức độ</th>
                      <th className="px-3 py-2.5 text-right font-medium">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {filteredRows.map((row) => (
                      <tr
                        key={row.id}
                        onClick={() => onInspectCustomer(row)}
                        className="cursor-pointer transition-colors duration-150 hover:bg-slate-50"
                      >
                        <td className="px-3 py-2 font-mono text-slate-700">{row.id}</td>
                        <td className="px-3 py-2">
                          {CONTRACT_LABELS[row.input.Contract] ?? row.input.Contract}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          {row.input.tenure}
                        </td>
                        <td className="px-3 py-2 text-right font-mono tabular-nums">
                          ${row.input.MonthlyCharges.toFixed(1)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-medium tabular-nums">
                          {(row.result.churn_probability * 100).toFixed(1)}%
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                              row.result.risk_level === 'High'
                                ? 'border-rose-200 bg-rose-50 text-rose-700'
                                : row.result.risk_level === 'Medium'
                                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {RISK_LABELS[row.result.risk_level]}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            Xem <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
