import { useEffect, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  UserCheck,
} from 'lucide-react'
import type { InspectedCustomer } from '../App'
import { CUSTOMER_PRESETS } from '../data/presets'
import { predictSingleCustomer } from '../services/api'
import type {
  ChurnPredictionResponse,
  ContractOption,
  CustomerInput,
  InternetAddonOption,
  InternetServiceOption,
  MultipleLinesOption,
  PaymentMethodOption,
  YesNo,
} from '../types/churn'
import { RiskGauge } from './RiskGauge'
import { XaiFactorsChart } from './XaiFactorsChart'

const DEFAULT_CUSTOMER = CUSTOMER_PRESETS[0].data

const selectClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500 disabled:bg-slate-100 disabled:text-slate-400'

interface SinglePredictorProps {
  inspectedCustomer?: InspectedCustomer | null
  onClearInspected?: () => void
  onBackToBatch?: () => void
}

export function SinglePredictor({
  inspectedCustomer = null,
  onClearInspected,
  onBackToBatch,
}: SinglePredictorProps) {
  const [customer, setCustomer] = useState<CustomerInput>(DEFAULT_CUSTOMER)
  const [activePresetId, setActivePresetId] = useState<string>(CUSTOMER_PRESETS[0].id)
  const [prediction, setPrediction] = useState<ChurnPredictionResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function runPrediction(payload: CustomerInput) {
    setLoading(true)
    setError(null)
    try {
      const result = await predictSingleCustomer(payload)
      setPrediction(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể kết nối tới API')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (inspectedCustomer) {
      setActivePresetId('')
      setCustomer(inspectedCustomer.data)
      void runPrediction(inspectedCustomer.data)
      return
    }
    void runPrediction(DEFAULT_CUSTOMER)
  }, [inspectedCustomer])

  function handlePresetClick(presetId: string) {
    const found = CUSTOMER_PRESETS.find((item) => item.id === presetId)
    if (!found) return
    onClearInspected?.()
    setActivePresetId(found.id)
    setCustomer(found.data)
    void runPrediction(found.data)
  }

  function updateField<K extends keyof CustomerInput>(key: K, value: CustomerInput[K]) {
    onClearInspected?.()
    setActivePresetId('')
    setCustomer((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'InternetService' && value === 'No') {
        next.OnlineSecurity = 'No internet service'
        next.OnlineBackup = 'No internet service'
        next.DeviceProtection = 'No internet service'
        next.TechSupport = 'No internet service'
        next.StreamingTV = 'No internet service'
        next.StreamingMovies = 'No internet service'
      } else if (
        key === 'InternetService' &&
        value !== 'No' &&
        prev.InternetService === 'No'
      ) {
        next.OnlineSecurity = 'No'
        next.OnlineBackup = 'No'
        next.DeviceProtection = 'No'
        next.TechSupport = 'No'
        next.StreamingTV = 'No'
        next.StreamingMovies = 'No'
      }
      if (key === 'PhoneService' && value === 'No') {
        next.MultipleLines = 'No phone service'
      } else if (key === 'PhoneService' && value === 'Yes' && prev.PhoneService === 'No') {
        next.MultipleLines = 'No'
      }
      if (key === 'tenure' || key === 'MonthlyCharges') {
        const t = key === 'tenure' ? Number(value) : prev.tenure
        const m = key === 'MonthlyCharges' ? Number(value) : prev.MonthlyCharges
        next.TotalCharges = Math.round(t * m * 100) / 100
      }
      return next
    })
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-slate-500" strokeWidth={1.5} />
            <span className="text-sm font-semibold text-slate-900">
              Hồ sơ khách hàng mẫu
            </span>
            {inspectedCustomer && (
              <>
                <span className="rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 font-mono text-xs text-sky-700">
                  Đang xem: {inspectedCustomer.id}
                </span>
                {onBackToBatch && (
                  <button
                    type="button"
                    onClick={onBackToBatch}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:text-slate-900"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Quay lại danh sách
                  </button>
                )}
              </>
            )}
          </div>
          <span className="text-xs text-slate-500">Chọn nhanh để kiểm thử</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CUSTOMER_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.id)}
                className={`rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                  isSelected
                    ? 'border-sky-500 bg-sky-50/60 ring-1 ring-sky-500/20'
                    : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">{preset.name}</span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      preset.tag === 'High Risk'
                        ? 'bg-rose-500'
                        : preset.tag === 'Medium Risk'
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {preset.description}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Thông số khách hàng</h2>
            <button
              type="button"
              onClick={() => void runPrediction(customer)}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
              ) : (
                <Activity className="h-4 w-4" strokeWidth={1.5} />
              )}
              Phân tích rủi ro
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <h3 className="mb-3 text-xs font-medium text-slate-500">
                Nhân khẩu học &amp; Gắn bó
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Giới tính</label>
                  <select
                    className={selectClass}
                    value={customer.gender}
                    onChange={(e) => updateField('gender', e.target.value as 'Male' | 'Female')}
                  >
                    <option value="Female">Nữ</option>
                    <option value="Male">Nam</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Khách hàng cao tuổi</label>
                  <select
                    className={selectClass}
                    value={customer.SeniorCitizen}
                    onChange={(e) => updateField('SeniorCitizen', Number(e.target.value))}
                  >
                    <option value={0}>Không</option>
                    <option value={1}>Có</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Có bạn đời / gia đình</label>
                  <select
                    className={selectClass}
                    value={customer.Partner}
                    onChange={(e) => updateField('Partner', e.target.value as YesNo)}
                  >
                    <option value="Yes">Có</option>
                    <option value="No">Không</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Người phụ thuộc</label>
                  <select
                    className={selectClass}
                    value={customer.Dependents}
                    onChange={(e) => updateField('Dependents', e.target.value as YesNo)}
                  >
                    <option value="Yes">Có</option>
                    <option value="No">Không</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-3 text-xs font-medium text-slate-500">
                Hợp đồng &amp; Cước phí
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">
                    Số tháng gắn bó:{' '}
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {customer.tenure}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={72}
                    value={customer.tenure}
                    onChange={(e) => updateField('tenure', Number(e.target.value))}
                    className="mt-2 w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">
                    Cước tháng:{' '}
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      ${customer.MonthlyCharges.toFixed(1)}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={18}
                    max={120}
                    step={0.5}
                    value={customer.MonthlyCharges}
                    onChange={(e) => updateField('MonthlyCharges', Number(e.target.value))}
                    className="mt-2 w-full accent-sky-600"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Tổng cước ($)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={customer.TotalCharges}
                    onChange={(e) => updateField('TotalCharges', Math.max(0, Number(e.target.value)))}
                    className={`${selectClass} font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Loại hợp đồng</label>
                  <select
                    className={selectClass}
                    value={customer.Contract}
                    onChange={(e) => updateField('Contract', e.target.value as ContractOption)}
                  >
                    <option value="Month-to-month">Theo tháng</option>
                    <option value="One year">1 năm</option>
                    <option value="Two year">2 năm</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Thanh toán</label>
                  <select
                    className={selectClass}
                    value={customer.PaymentMethod}
                    onChange={(e) => updateField('PaymentMethod', e.target.value as PaymentMethodOption)}
                  >
                    <option value="Electronic check">Ví / Séc điện tử</option>
                    <option value="Mailed check">Séc bưu điện</option>
                    <option value="Bank transfer (automatic)">Chuyển khoản tự động</option>
                    <option value="Credit card (automatic)">Thẻ tín dụng tự động</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Hóa đơn điện tử</label>
                  <select
                    className={selectClass}
                    value={customer.PaperlessBilling}
                    onChange={(e) => updateField('PaperlessBilling', e.target.value as YesNo)}
                  >
                    <option value="Yes">Có</option>
                    <option value="No">Không</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-3 text-xs font-medium text-slate-500">
                Dịch vụ Viễn thông &amp; Tiện ích
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Dịch vụ thoại</label>
                  <select
                    className={selectClass}
                    value={customer.PhoneService}
                    onChange={(e) => updateField('PhoneService', e.target.value as YesNo)}
                  >
                    <option value="Yes">Có</option>
                    <option value="No">Không</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Đa đường dây</label>
                  <select
                    className={selectClass}
                    value={customer.MultipleLines}
                    disabled={customer.PhoneService === 'No'}
                    onChange={(e) =>
                      updateField('MultipleLines', e.target.value as MultipleLinesOption)
                    }
                  >
                    <option value="No">Không</option>
                    <option value="Yes">Có</option>
                    <option value="No phone service">Không dùng thoại</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-slate-600">Dịch vụ Internet</label>
                  <select
                    className={selectClass}
                    value={customer.InternetService}
                    onChange={(e) =>
                      updateField('InternetService', e.target.value as InternetServiceOption)
                    }
                  >
                    <option value="Fiber optic">Cáp quang</option>
                    <option value="DSL">Cáp đồng DSL</option>
                    <option value="No">Không dùng</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ['OnlineSecurity', 'Bảo mật trực tuyến'],
                    ['OnlineBackup', 'Sao lưu trực tuyến'],
                    ['DeviceProtection', 'Bảo vệ thiết bị'],
                    ['TechSupport', 'Hỗ trợ kỹ thuật'],
                    ['StreamingTV', 'Truyền hình TV'],
                    ['StreamingMovies', 'Xem phim trực tuyến'],
                  ] as const
                ).map(([fieldKey, label]) => (
                  <div key={fieldKey}>
                    <label className="mb-1.5 block text-xs text-slate-600">{label}</label>
                    <select
                      className={selectClass}
                      value={customer[fieldKey]}
                      disabled={customer.InternetService === 'No'}
                      onChange={(e) =>
                        updateField(fieldKey, e.target.value as InternetAddonOption)
                      }
                    >
                      <option value="No">Không</option>
                      <option value="Yes">Có</option>
                      <option value="No internet service">Không dùng Internet</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {error && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              Không thể kết nối máy chủ dự đoán: {error}. Vui lòng kiểm tra lại kết nối.
            </div>
          )}

          {prediction && (
            <>
              <RiskGauge
                probability={prediction.churn_probability}
                riskLevel={prediction.risk_level}
                prediction={prediction.churn_prediction}
              />

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-2 flex items-center gap-2">
                  {prediction.risk_level === 'Low' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" strokeWidth={1.5} />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-amber-600" strokeWidth={1.5} />
                  )}
                  <h3 className="text-sm font-semibold text-slate-900">
                    Kế hoạch giữ chân đề xuất
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">
                  {prediction.recommendation}
                </p>
              </div>

              <XaiFactorsChart factors={prediction.top_factors} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
