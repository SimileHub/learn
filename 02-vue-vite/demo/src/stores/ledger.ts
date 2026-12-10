import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import {
  CATEGORIES,
  CATEGORY_COLORS,
  type Category,
  type CategoryRow,
  type Entry,
} from '../types'
import { localDateKey } from '../lib/format'

const STORAGE_KEY = 'vue-ledger:v1'

function dayOffset(offset: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return localDateKey(date)
}

const seed: Entry[] = [
  {
    id: 'seed-1',
    title: '午餐 · 牛肉面',
    amount: 32,
    category: '餐饮',
    date: dayOffset(0),
    createdAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: 'seed-2',
    title: '地铁通勤',
    amount: 6,
    category: '交通',
    date: dayOffset(0),
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: 'seed-3',
    title: '技术书',
    amount: 89,
    category: '学习',
    date: dayOffset(-1),
    createdAt: Date.now() - 1000 * 60 * 60 * 26,
  },
  {
    id: 'seed-4',
    title: '咖啡豆',
    amount: 68,
    category: '购物',
    date: dayOffset(-2),
    createdAt: Date.now() - 1000 * 60 * 60 * 50,
  },
]

function loadEntries(): Entry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Entry[]) : seed
  } catch {
    return seed
  }
}

export const useLedgerStore = defineStore('ledger', () => {
  const entries = ref<Entry[]>(loadEntries())

  const total = computed(() =>
    entries.value.reduce((sum, entry) => sum + entry.amount, 0),
  )

  const todayTotal = computed(() => {
    const today = localDateKey()
    return entries.value
      .filter((entry) => entry.date === today)
      .reduce((sum, entry) => sum + entry.amount, 0)
  })

  const categoryRows = computed<CategoryRow[]>(() => {
    const sums = new Map<Category, number>()
    for (const category of CATEGORIES) sums.set(category, 0)
    for (const entry of entries.value) {
      sums.set(entry.category, (sums.get(entry.category) ?? 0) + entry.amount)
    }

    return [...sums.entries()]
      .map(([category, amount]) => ({
        category,
        amount,
        percent: total.value === 0 ? 0 : (amount / total.value) * 100,
        color: CATEGORY_COLORS[category],
      }))
      .filter((row) => row.amount > 0)
      .sort((a, b) => b.amount - a.amount)
  })

  const topCategory = computed(() => categoryRows.value[0] ?? null)

  function addEntry(input: Omit<Entry, 'id' | 'createdAt'>) {
    entries.value.unshift({
      ...input,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    })
  }

  function removeEntry(id: string) {
    entries.value = entries.value.filter((entry) => entry.id !== id)
  }

  // 任何增删都会同步到 localStorage；deep 监听数组内部变化
  watch(
    entries,
    (value) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        // 隐私模式下 localStorage 可能不可写，忽略即可
      }
    },
    { deep: true },
  )

  return {
    entries,
    total,
    todayTotal,
    categoryRows,
    topCategory,
    addEntry,
    removeEntry,
  }
})
