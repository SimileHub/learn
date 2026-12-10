import { useEffect, useRef, useState } from 'react'
import { Drawer } from '@/components/base/drawer/drawer'
import { ScrollFade, useScrollFade } from '@/components/foundations/scroll-fade/scroll-fade'
import { CommandSearch } from './CommandSearch'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell({ route, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const fade = useScrollFade()
  const scroller = useRef(null)
  const routeKey = [route.name, route.stackId, route.chapterId].join('/')

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
    setMobileOpen(false)
  }, [routeKey])

  return (
    <div className="flex h-dvh bg-background-full">
      <aside className="hidden w-[272px] shrink-0 p-3 lg:block">
        <Sidebar route={route} onSearch={() => setSearchOpen(true)} />
      </aside>

      <Drawer isOpen={mobileOpen} onOpenChange={setMobileOpen} placement="start" size="sm" aria-label="导航菜单" className="gap-0 overflow-visible border-0 bg-transparent p-0 shadow-none">
        {({ close }) => (
          <Sidebar
            route={route}
            onNavigate={close}
            onSearch={() => {
              close()
              setSearchOpen(true)
            }}
          />
        )}
      </Drawer>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar route={route} onMenu={() => setMobileOpen(true)} onSearch={() => setSearchOpen(true)} />
        <div className="relative min-h-0 flex-1">
          <div ref={scroller} onScroll={fade.onScroll} className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 lg:px-8">{children}</div>
          </div>
          <ScrollFade progress={fade.progress} surfaceClassName="from-background-full" />
        </div>
      </div>

      <CommandSearch isOpen={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  )
}
