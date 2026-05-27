import { useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ReactCrop from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { usePromoTypes } from '../hooks/usePromoTypes'

export default function Admin() {
  const navigate = useNavigate()
  const location = useLocation()
  const { types } = usePromoTypes()
  const formRef = useRef(null)

  const prefill = location.state?.prefill ?? {}

  const [selectedSize, setSelectedSize] = useState('full')

  const [form, setForm] = useState({
    productName: prefill.productName ?? '',
    buyQty: prefill.buyQty ?? '',
    freeProductName: prefill.freeProductName ?? '',
    freeQty: prefill.freeQty ?? '',
    promoTypeId: prefill.promoTypeId ?? '',
    originalPrice: prefill.originalPrice ?? '',
    promoPrice: prefill.promoPrice ?? '',
    image1: prefill.image1 ?? null,
    image2: prefill.image2 ?? null,
  })

  const selectedType = types.find(t => t.id === (form.promoTypeId || prefill.promoTypeId)) ?? types[0]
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

  function buildCard() {
    return {
      ...form,
      promoTypeId: selectedType.id,
      promoLabel: selectedType.displayName || selectedType.label,
      imageMode,
      textStyle: selectedType.textStyle ?? 'standard',
      image2: imageMode === 'single-duplicate' ? form.image1 : form.image2,
    }
  }

  function handleSize(size) {
    if (!formRef.current.reportValidity()) return
    const card = buildCard()
    if (size === 'full') {
      navigate('/preview', { state: { card, size: 'full' } })
    } else {
      navigate('/form2', { state: { card1: card } })
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-slate-800 text-white px-6 py-4 sticky top-0 z-10 flex items-center shadow">
        <h1 className="text-xl font-bold flex-1">สร้างโปรโมชั่น</h1>
        <button
          type="button"
          onClick={() => navigate('/promotions')}
          className="text-xs text-slate-300 hover:text-white transition-colors"
        >
          จัดการโปรฯ
        </button>
      </div>

      <form ref={formRef} className="p-4 space-y-4 max-w-md mx-auto pb-8">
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

        <div className="pt-2">
          <p className="text-xs text-slate-400 text-center mb-3">เลือกขนาดกระดาษ</p>
          <div className="grid grid-cols-2 gap-3 mb-3">
            {[
              { value: 'full', label: 'เต็มหน้า A4', desc: '1 โปรฯ ต่อ 1 แผ่น' },
              { value: 'half', label: 'ครึ่งหน้า A4', desc: '2 โปรฯ ต่อ 1 แผ่น' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSelectedSize(opt.value)}
                className={`border-2 rounded-xl p-4 text-center active:scale-95 transition-all ${
                  selectedSize === opt.value
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                <div className={`font-bold text-sm ${selectedSize === opt.value ? 'text-indigo-700' : 'text-slate-700'}`}>
                  {opt.label}
                </div>
                <div className={`text-xs mt-0.5 ${selectedSize === opt.value ? 'text-indigo-400' : 'text-slate-400'}`}>
                  {opt.desc}
                </div>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSize(selectedSize)}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl active:scale-95 transition-all"
          >
            ดำเนินการต่อ →
          </button>
        </div>
      </form>
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function getCroppedImg(imgEl, pixelCrop) {
  const scaleX = imgEl.naturalWidth / imgEl.width
  const scaleY = imgEl.naturalHeight / imgEl.height
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(pixelCrop.width * scaleX)
  canvas.height = Math.round(pixelCrop.height * scaleY)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(
    imgEl,
    pixelCrop.x * scaleX,
    pixelCrop.y * scaleY,
    pixelCrop.width * scaleX,
    pixelCrop.height * scaleY,
    0, 0,
    canvas.width,
    canvas.height,
  )
  return canvas.toDataURL('image/jpeg', 0.92)
}

function CropModal({ imageSrc, onConfirm, onCancel }) {
  const [crop, setCrop] = useState({ unit: '%', x: 0, y: 0, width: 100, height: 100 })
  const [completedCrop, setCompletedCrop] = useState(null)
  const imgRef = useRef(null)

  function onImageLoad(e) {
    const { width, height } = e.currentTarget
    setCompletedCrop({ unit: 'px', x: 0, y: 0, width, height })
  }

  function handleConfirm() {
    if (!completedCrop?.width || !completedCrop?.height || !imgRef.current) return
    const dataUrl = getCroppedImg(imgRef.current, completedCrop)
    onConfirm(dataUrl)
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      <div className="flex-1 overflow-auto flex items-center justify-center p-4">
        <ReactCrop
          crop={crop}
          onChange={c => setCrop(c)}
          onComplete={c => setCompletedCrop(c)}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="crop"
            onLoad={onImageLoad}
            style={{ maxHeight: '70vh', maxWidth: '100%', display: 'block' }}
          />
        </ReactCrop>
      </div>

      <div className="bg-white px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="py-3 rounded-xl border-2 border-gray-200 text-sm font-semibold text-gray-600 active:scale-95 transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!completedCrop?.width || !completedCrop?.height}
            className="py-3 rounded-xl bg-blue-600 disabled:bg-blue-300 text-white text-sm font-semibold active:scale-95 transition-all"
          >
            Crop
          </button>
        </div>
      </div>
    </div>
  )
}

export function ImageUpload({ value, onCropped }) {
  const [pendingSrc, setPendingSrc] = useState(null)

  function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setPendingSrc(ev.target.result)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <>
      <label
        className={`block w-full border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
          value ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white hover:border-indigo-400'
        }`}
      >
        <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
        {value ? (
          <img src={value} alt="preview" className="max-h-36 mx-auto object-contain rounded-lg" />
        ) : (
          <div className="text-slate-400 py-2">
            <div className="text-4xl mb-2">📷</div>
            <p className="text-sm">แตะเพื่ออัพโหลดรูป</p>
          </div>
        )}
      </label>

      {pendingSrc && (
        <CropModal
          imageSrc={pendingSrc}
          onConfirm={dataUrl => { onCropped(dataUrl); setPendingSrc(null) }}
          onCancel={() => setPendingSrc(null)}
        />
      )}
    </>
  )
}
