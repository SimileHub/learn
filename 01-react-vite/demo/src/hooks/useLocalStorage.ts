import { useEffect, useState } from 'react'

/**
 * 一个最小的 localStorage 同步 Hook：
 * - 初始值用函数传入，避免每次渲染都执行 JSON.parse
 * - 读取失败（隐私模式、脏数据）时回退到初始值
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 存储空间不足时静默失败，页面仍然可用
    }
  }, [key, value])

  return [value, setValue] as const
}
