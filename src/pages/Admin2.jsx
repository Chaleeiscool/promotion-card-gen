import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePromoTypes } from '../hooks/usePromoTypes'
import { Field, ImageUpload } from './Admin'

export default function Admin2() {
  const navigate = useNavigate()
  const location = useLocation()
  const { types } = usePromoTypes()
  const formRef = useRef(null)

  const { card1, prefill } = location.state ?? {}
  const pre = prefill ?? {}

  const [form, setForm] = useState({
    productName: pre.productName ?? '',
    buyQty: pre.buyQty ?? '',
    freeProductName: pre.freeProductName ?? '',
    freeQty: pre.freeQty ?? '',
    promoTypeId: pre.promoTypeId ?? '',
    originalPrice: pre.originalPrice ?? '',
    promoPrice: pre.promoPrice ?? '',
    image1: pre.image1 ?? null,
    image2: pre.image2 ?? null,
  })

  const selectedType = types.find(t => t.id === (form.promoTypeId || pre.promoTypeId)) ?? types[0]
  const imageMode = selectedType?.imageMode ?? 'single-duplicate'
  const oneUpload = imageMode === 'single' || imageMode === 'single-duplicate'
  const isBuyXGetY = selectedType?.textStyle === 'buyxgety'

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({
      ...f,
      [name]: value,
      ...(name === 'promoTypeId' ? { image1: null, image2: null } : {}),
    }))
  }

  function handleBack() {
    navigate('/', { state: { prefill: card1 } })
  }

  function handlePreview() {
    if (!formRef.current.reportValidity()) return
    const card2 = {
      ...form,
      promoTypeId: selectedType.id,
      promoLabel: selectedType.displayName || selectedType.label,
      imageMode,
      textStyle: selectedType.textStyle ?? 'standard',
      image2: imageMode === 'single-duplicate' ? form.image1 : form.image2,
    }
    navigate('/preview', { state: { card1, card2, size: 'half' } })
  }

  if (!card1) {
    navigate('/')
    return null
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-slate-800 text-white px-6 py-4 sticky top-0 z-10 flex items-center shadow">
        <button onClick={handleBack} className="text-indigo-200 text-sm font-medium mr-3">
          ← โปรฯ 1
        </button>
        <h1 className="text-xl font-bold flex-1">
          โปรโมชั่นที่ 2
        </h1>
        <div className="text-xs text-slate-400">ครึ่งหน้า A4</div>
      </div>

      {/* Card 1 mini-summary */}
      <div className="bg-slate-700 border-b border-slate-600 px-4 py-2 flex items-center gap-2">
        <span className="text-xs text-slate-300 font-medium">โปรฯ 1:</span>
        <span className="text-xs text-white font-semibold truncate">{card1.productName}</span>
        <span className="text-xs text-slate-400 ml-auto">{card1.promoPrice} THB</span>
      </div>

      <form ref={formRef} className="p-4 space-y-5 max-w-md mx-auto pb-8">
        <Field label="ประเภทโปรฯ">
          <select
            name="promoTypeId"
            value={form.promoTypeId || selectedType?.id || ''}
            onChange={handleChange}
            className="input"
          >
            {types.map(t => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </Field>

        <Field label="ชื่อสินค้า">
          <input
            type="text"
            name="productName"
            value={form.productName}
            onChange={handleChange}
            required
            placeholder="เช่น ชาไทยนม"
            className="input"
          />
        </Field>

        {isBuyXGetY && (
          <Field label="จำนวนที่ซื้อ">
            <input
              type="text"
              name="buyQty"
              value={form.buyQty}
              onChange={handleChange}
              required
              placeholder="เช่น 2 ขวด"
              className="input"
            />
          </Field>
        )}

        {isBuyXGetY && (
          <>
            <Field label="ชื่อสินค้าแถม">
              <input
                type="text"
                name="freeProductName"
                value={form.freeProductName}
                onChange={handleChange}
                required
                placeholder="เช่น น้ำเปล่า"
                className="input"
              />
            </Field>
            <Field label="จำนวนแถม">
              <input
                type="text"
                name="freeQty"
                value={form.freeQty}
                onChange={handleChange}
                required
                placeholder="เช่น 1 ขวด"
                className="input"
              />
            </Field>
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="ราคาปกติ">
            <input
              type="number"
              name="originalPrice"
              value={form.originalPrice}
              onChange={handleChange}
              required
              min="0"
              placeholder="100"
              className="input"
            />
          </Field>
          <Field label="ราคาโปร">
            <input
              type="number"
              name="promoPrice"
              value={form.promoPrice}
              onChange={handleChange}
              required
              min="0"
              placeholder="79"
              className="input"
            />
          </Field>
        </div>

        <Field label="รูปสินค้าหลัก">
          <ImageUpload value={form.image1} onCropped={url => setForm(f => ({ ...f, image1: url }))} />
        </Field>

        {!oneUpload && (
          <Field label="รูปสินค้าแถม">
            <ImageUpload value={form.image2} onCropped={url => setForm(f => ({ ...f, image2: url }))} />
          </Field>
        )}

        <button
          type="button"
          onClick={handlePreview}
          className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-semibold text-base hover:bg-emerald-500 active:scale-95 transition-all"
        >
          ดูตัวอย่าง (2 โปรฯ) →
        </button>
      </form>
    </div>
  )
}
