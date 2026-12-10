import { useRef, useState } from 'react'
import { RiDownloadLine, RiUploadLine, RiDeleteBinLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { AlertDialog } from '@/components/base/modal/modal'
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control'
import { toast } from '@/components/base/toast/toast'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { todayKey } from '@/lib/date'
import { actions, useStore } from '@/lib/store'

function Row({ label, hint, children }) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="text-body-medium text-text-primary">{label}</p>
        {hint && <p className="mt-0.5 text-caption-1-regular text-text-tertiary">{hint}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export function SettingsPage() {
  const state = useStore()
  const fileRef = useRef(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  function exportData() {
    const blob = new Blob([actions.exportData()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'learn-progress-' + todayKey() + '.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success('已导出学习数据')
  }

  async function importData(e) {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      actions.importData(await file.text())
      toast.success('导入成功', { description: '打卡、进度和卡片记录都已恢复。' })
    } catch (err) {
      toast.error('导入失败', { description: err instanceof Error ? err.message : '文件格式不正确' })
    }
  }

  function reset() {
    actions.reset()
    toast.success('已清空全部学习数据')
  }

  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">外观</h2>
        <div className="mt-4 divide-y divide-separator-border">
          <Row label="主题" hint="浅色或深色，切换时从点击位置展开。">
            <ThemeToggle appearance="segmented" />
          </Row>
          <Row label="阅读字号" hint="只影响正文，不影响界面文字。">
            <SegmentedControl
              aria-label="阅读字号"
              selectedKeys={[state.settings.fontSize]}
              onSelectionChange={(keys) => actions.setSetting('fontSize', [...keys][0])}
            >
              <SegmentedControlItem id="sm">小</SegmentedControlItem>
              <SegmentedControlItem id="md">标准</SegmentedControlItem>
              <SegmentedControlItem id="lg">大</SegmentedControlItem>
            </SegmentedControl>
          </Row>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">学习目标</h2>
        <div className="mt-4">
          <Row label="每天读几章" hint="今日页的进度环和计划按这个目标计算。">
            <SegmentedControl
              aria-label="每日目标"
              selectedKeys={[String(state.settings.dailyGoal)]}
              onSelectionChange={(keys) => actions.setSetting('dailyGoal', Number([...keys][0]))}
            >
              {['1', '2', '3', '4'].map((n) => (
                <SegmentedControlItem key={n} id={n}>
                  {n} 章
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Row>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">数据</h2>
        <p className="mt-1 text-body-regular text-text-secondary">
          打卡、进度、笔记和卡片都只保存在这台设备的浏览器里。换设备或清理浏览器数据前，先导出一份备份。
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="secondary" leadingIcon={RiDownloadLine} onClick={exportData}>
            导出备份
          </Button>
          <Button variant="secondary" leadingIcon={RiUploadLine} onClick={() => fileRef.current?.click()}>
            导入备份
          </Button>
          <Button variant="ghost" leadingIcon={RiDeleteBinLine} onClick={() => setConfirmOpen(true)}>
            清空数据
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importData} />
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">关于</h2>
        <p className="mt-1 text-body-regular text-text-secondary">
          内容来自工作区里的 10 本技术栈学习册，由脚本转换成网站内容；「和 AI 协作时」与自测题为网站补充。界面使用 BoardUI 组件。
        </p>
      </section>

      <AlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="清空全部学习数据？"
        description="打卡记录、阅读进度、笔记和卡片都会被删除，且无法恢复。建议先导出备份。"
        confirmLabel="清空"
        cancelLabel="取消"
        onConfirm={reset}
      />
    </div>
  )
}
