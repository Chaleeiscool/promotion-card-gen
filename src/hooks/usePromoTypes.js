import { useState } from 'react'

const STORAGE_KEY = 'promo_types'

const DEFAULTS = [
  { id: 'buy1get1', label: 'ซื้อ 1 แถม 1', imageMode: 'single-duplicate', textStyle: 'standard' },
  { id: 'buyXgetY', label: 'ซื้อ X แถม Y', imageMode: 'two-images', textStyle: 'buyxgety' },
]

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return DEFAULTS
}

function persist(types) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(types))
}

export function usePromoTypes() {
  const [types, setTypes] = useState(load)

  function add(data) {
    const next = [...types, { ...data, id: crypto.randomUUID() }]
    setTypes(next)
    persist(next)
  }

  function update(id, changes) {
    const next = types.map(t => (t.id === id ? { ...t, ...changes } : t))
    setTypes(next)
    persist(next)
  }

  function remove(id) {
    const next = types.filter(t => t.id !== id)
    setTypes(next)
    persist(next)
  }

  return { types, add, update, remove }
}
