import { useEffect, useState } from 'react'
import { ProgressTrack } from '@/components/base/progress/progress'

/** 文章顶部的阅读进度条，跟着正文滚动。 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [percentage, setPercentage] = useState(0)

  useEffect(() => {
    const target = document.getElementById(targetId)
    const container = target?.closest<HTMLElement>('[data-content-scroll]')
    if (!target || !container) return

    const update = () => {
      const total = container.scrollHeight - container.clientHeight
      const offset = Math.max(0, container.scrollTop)
      setPercentage(total - offset <= 1 ? 100 : Math.floor((offset / total) * 100))
    }

    update()
    // 字号、图片加载、折叠目录都会改变可滚动距离。
    const resize = new ResizeObserver(update)
    resize.observe(container)
    resize.observe(target)
    container.addEventListener('scroll', update, { passive: true })
    return () => {
      container.removeEventListener('scroll', update)
      resize.disconnect()
    }
  }, [targetId])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <ProgressTrack percentage={percentage} size="sm" className="h-1 rounded-none bg-transparent" />
    </div>
  )
}
