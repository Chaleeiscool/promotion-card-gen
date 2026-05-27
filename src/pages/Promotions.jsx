import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePromoTypes } from '../hooks/usePromoTypes'

const IMAGE_MODE_LABELS = {
  'single': 'รูปเดียว',
  'single-duplicate': 'รูปเดียว (แสดงซ้ำ 2 รูป)',
  'two-images': '2 รูปต่างกัน',
}

const EMPTY_FORM = { label: '', displayName: '', imageMode: 'single-duplicate', textStyle: 'standard' }

export default function Promotions() {
  const navigate = useNavigate()
  const { types, add, update, remove } = usePromoTypes()
  const [editingId, setEditingId] = useState(null) // id being edited, or 'new'
  const [form, setForm] = useState(EMPTY_FORM)

  function openNew() {
    setForm(EMPTY_FORM)
    setEditingId('new')
  }

  function openEdit(type) {
    setForm({ label: type.label, displayName: type.displayName ?? '', imageMode: type.imageMode, textStyle: type.textStyle ?? 'standard' })
    setEditingId(type.id)
  }

  function closeForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  function handleSave() {
    if (!form.label.trim()) return
    if (editingId === 'new') {
      add({ label: form.label.trim(), displayName: form.displayName.trim(), imageMode: form.imageMode, textStyle: form.textStyle })
    } else {
      update(editingId, { label: form.label.trim(), displayName: form.displayName.trim(), imageMode: form.imageMode, textStyle: form.textStyle })
    }
    closeForm()
  }

  function handleDelete(id) {
    if (types.length <= 1) return // keep at least one
    remove(id)
    if (editingId === id) closeForm()
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-slate-800 text-white px-6 py-4 sticky top-0 z-10 flex items-center shadow">
        <button onClick={() => navigate('/')} className="text-indigo-200 text-sm font-medium mr-3">
          ← กลับ
        </button>
        <h1 className="text-xl font-bold flex-1">
          จัดการประเภทโปรฯ
        </h1>
      </div>

      <div className="p-4 max-w-md mx-auto space-y-3">
        <button
          onClick={openNew}
          className="w-full border-2 border-dashed border-indigo-400 text-indigo-600 font-semibold py-3 rounded-xl hover:bg-indigo-50 active:scale-95 transition-all text-sm"
        >
          + เพิ่มประเภทโปรฯ
        </button>

        {editingId === 'new' && (
          <PromoForm
            form={form}
            onChange={setForm}
            onSave={handleSave}
            onCancel={closeForm}
            title="เพิ่มประเภทใหม่"
          />
        )}

        {types.map(type => (
          <div key={type.id}>
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-800 truncate">{type.label}</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {IMAGE_MODE_LABELS[type.imageMode]}
                </div>
              </div>
              <button
                onClick={() => editingId === type.id ? closeForm() : openEdit(type)}
                className="text-sm text-indigo-500 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors shrink-0"
              >
                {editingId === type.id ? 'ยกเลิก' : 'แก้ไข'}
              </button>
            </div>

            {editingId === type.id && (
              <PromoForm
                form={form}
                onChange={setForm}
                onSave={handleSave}
                onCancel={closeForm}
                onDelete={types.length > 1 ? () => handleDelete(type.id) : null}
                title="แก้ไขประเภทโปรฯ"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function PromoForm({ form, onChange, onSave, onCancel, onDelete, title }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <p className="text-sm font-semibold text-slate-700">{title}</p>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อประเภทโปรฯ</label>
        <input
          type="text"
          value={form.label}
          onChange={e => onChange(f => ({ ...f, label: e.target.value }))}
          placeholder="เช่น ลด 50%"
          className="input"
          autoFocus
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">ชื่อโปรโมชั่น (แสดงบนการ์ด)</label>
        <input
          type="text"
          value={form.displayName}
          onChange={e => onChange(f => ({ ...f, displayName: e.target.value }))}
          placeholder="เช่น Special Deal, ลดพิเศษ"
          className="input"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-2">รูปแบบรูปสินค้า</label>
        <div className="space-y-2">
          {[
            { value: 'single', label: 'รูปเดียว', desc: 'อัพโหลด 1 รูป แสดง 1 ช่อง' },
            { value: 'single-duplicate', label: 'รูปเดียว (แสดงซ้ำ 2 รูป)', desc: 'อัพโหลด 1 รูป แสดง 2 ช่องเหมือนกัน' },
            { value: 'two-images', label: '2 รูปต่างกัน', desc: 'อัพโหลด 2 รูปแยกกัน' },
          ].map(opt => (
            <label
              key={opt.value}
              className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                form.imageMode === opt.value
                  ? 'border-indigo-500 bg-white'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <input
                type="radio"
                name="imageMode"
                value={opt.value}
                checked={form.imageMode === opt.value}
                onChange={() => onChange(f => ({ ...f, imageMode: opt.value }))}
                className="mt-0.5 accent-indigo-600"
              />
              <div>
                <div className="text-sm font-medium text-slate-800">{opt.label}</div>
                <div className="text-xs text-slate-400">{opt.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-2">รูปแบบการนำเสนอข้อความ</label>
        <div className="space-y-2">
          {[
            { value: 'standard', label: 'Standard', desc: 'ชื่อโปร + ชื่อสินค้า + ราคา' },
            { value: 'buyxgety', label: 'Buy X Get Y', desc: 'ชื่อโปร + ซื้อ X แถม Y + ราคา' },
            { value: 'discount', label: 'ลดราคา', desc: 'รูปซ้าย + ชื่อโปร ชื่อสินค้า ราคาขวา' },
          ].map(opt => (
            <label
              key={opt.value}
              className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                form.textStyle === opt.value
                  ? 'border-indigo-500 bg-white'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <input
                type="radio"
                name="textStyle"
                value={opt.value}
                checked={form.textStyle === opt.value}
                onChange={() => onChange(f => ({ ...f, textStyle: opt.value }))}
                className="mt-0.5 accent-indigo-600"
              />
              <div>
                <div className="text-sm font-medium text-slate-800">{opt.label}</div>
                <div className="text-xs text-slate-400">{opt.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={onSave}
          disabled={!form.label.trim()}
          className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-indigo-700 transition-colors"
        >
          บันทึก
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          ยกเลิก
        </button>
        {onDelete && (
          <button
            onClick={onDelete}
            className="px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 bg-white border border-red-200 hover:bg-red-50 transition-colors"
          >
            ลบ
          </button>
        )}
      </div>
    </div>
  )
}
