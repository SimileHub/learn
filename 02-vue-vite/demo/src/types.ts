export const CATEGORIES = ['餐饮', '交通', '购物', '学习', '其他'] as const

export type Category = (typeof CATEGORIES)[number]

export type Entry = {
  id: string
  title: string
  amount: number
  category: Category
  /** YYYY-MM-DD */
  date: string
  createdAt: number
}

export type CategoryRow = {
  category: Category
  amount: number
  percent: number
  color: string
}

export const CATEGORY_COLORS: Record<Category, string> = {
  餐饮: '#e07a5f',
  交通: '#3d8bfd',
  购物: '#b07cc6',
  学习: '#2a9d8f',
  其他: '#8d99ae',
}
