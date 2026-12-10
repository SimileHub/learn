import { Toaster } from '@/components/base/toast/toast'
import { DirectionProvider } from '@/components/foundations/direction/direction'
import { AppShell } from '@/components/app/AppShell'
import { matchRoute, useRoute } from '@/lib/router'
import { CheckInPage } from '@/pages/CheckInPage'
import { GuidePage } from '@/pages/GuidePage'
import { ReviewPage } from '@/pages/ReviewPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { StackPage } from '@/pages/StackPage'
import { StacksPage } from '@/pages/StacksPage'
import { TodayPage } from '@/pages/TodayPage'

function Page({ route }) {
  switch (route.name) {
    case 'today':
      return <TodayPage />
    case 'stacks':
      return <StacksPage />
    case 'stack':
      return <StackPage stackId={route.stackId} chapterId={route.chapterId} />
    case 'checkin':
      return <CheckInPage />
    case 'review':
      return <ReviewPage />
    case 'guide':
      return <GuidePage />
    case 'settings':
      return <SettingsPage />
    default:
      return <TodayPage />
  }
}

export default function App() {
  const route = matchRoute(useRoute())
  return (
    <DirectionProvider locale="zh-CN">
      <AppShell route={route}>
        <Page route={route} />
      </AppShell>
      <Toaster position="bottom-end" />
    </DirectionProvider>
  )
}
