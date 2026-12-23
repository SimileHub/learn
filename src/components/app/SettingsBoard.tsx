import { useRef, useState } from 'react'
import { RiDeleteBinLine, RiDownloadLine, RiUploadLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { AlertDialog } from '@/components/base/modal/modal'
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control'
import { toast } from '@/components/base/toast/toast'
import { ThemeToggle } from '@/components/application/theme/theme-toggle'
import { downloadStudyBackup, importStudy, parseStudyBackup, resetStudy, setFontSize, setGoal, useStudy, type StudyState } from '@/lib/study'

const GOAL_OPTIONS = [1, 2, 3, 4, 5, 6, 7]

function summary(state: StudyState) {
  const tasks = Object.values(state.tasks).reduce((sum, list) => sum + list.length, 0)
  return `打卡 ${Object.keys(state.checkins).length} 天 · 已读 ${Object.keys(state.read).length} 篇 · 计划 ${state.plan.items.length} 项 · 任务 ${tasks} 项`
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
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

/** 设置页：外观、学习目标、数据备份。全部读写都走 study.ts。 */
export function SettingsBoard() {
  const state = useStudy()
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const [pending, setPending] = useState<{ json: string; name: string; info: string } | null>(null)

  async function importData(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const json = await file.text()
      const backup = parseStudyBackup(json)
      setPending({ json, name: file.name, info: summary(backup) })
    } catch (error) {
      toast.error('导入失败', { description: error instanceof Error ? error.message : '文件格式不正确' })
    }
  }

  function replaceData(backup?: string) {
    try {
      if (backup !== undefined) importStudy(backup)
      else resetStudy()
      toast.success(backup !== undefined ? '已恢复学习数据和阅读设置' : '已清空学习数据并恢复默认设置')
    } catch (error) {
      toast.error('未能更改学习数据', { description: error instanceof Error ? error.message : '请检查浏览器存储权限。' })
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <h1 className="sr-only">设置</h1>
      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">外观</h2>
        <div className="mt-4 divide-y divide-separator-border">
          <Row label="主题" hint="浅色和深色模式都适用于全站。">
            <ThemeToggle appearance="segmented" />
          </Row>
          <Row label="阅读字号" hint="只影响文章正文，不影响界面文字。">
            <SegmentedControl
              aria-label="阅读字号"
              selectedKeys={[state.settings.fontSize]}
              onSelectionChange={(keys) => {
                const next = [...(keys as Set<string>)][0]
                if (next === 'sm' || next === 'md' || next === 'lg') setFontSize(next)
              }}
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
          <Row label="每周打卡天数" hint={`周一开始计算，每周目标为 ${state.goal} 天。`}>
            <SegmentedControl
              aria-label="每周目标天数"
              selectedKeys={[String(state.goal)]}
              onSelectionChange={(keys) => {
                const next = [...(keys as Set<string>)][0]
                if (next) setGoal(Number(next))
              }}
            >
              {GOAL_OPTIONS.map((option) => (
                <SegmentedControlItem key={option} id={String(option)} aria-label={`${option} 天`} className="px-2 sm:px-2.5">
                  {option}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </Row>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">学习数据</h2>
        <p className="mt-1 text-body-regular text-text-secondary">
          打卡、已读、今日计划和任务都只保存在这台设备的浏览器里。换设备或清理浏览器数据前，先导出一份备份。
        </p>
        <p className="mt-3 text-body-2-medium text-text-secondary tabular-nums">{summary(state)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="secondary" leadingIcon={RiDownloadLine} onClick={downloadStudyBackup}>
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
          内容来自仓库里的 Markdown 笔记（<code>content/分类/名字.md</code>），构建时生成静态页面；界面使用 BoardUI 组件。
        </p>
      </section>

      <AlertDialog
        isOpen={pending !== null}
        onOpenChange={(open) => { if (!open) setPending(null) }}
        title="用备份覆盖当前数据？"
        description="导入会替换全部学习记录、每周目标和阅读字号。建议先导出当前数据。"
        confirmLabel="确认覆盖"
        cancelLabel="取消"
        onConfirm={() => { if (pending) replaceData(pending.json) }}
      >
        <div className="space-y-3 text-body-2-regular text-text-secondary">
          <p><strong className="block text-body-medium text-text-primary">当前浏览器</strong>{summary(state)}</p>
          <p><strong className="block text-body-medium wrap-anywhere text-text-primary">{pending?.name}</strong>{pending?.info}</p>
        </div>
      </AlertDialog>
      <AlertDialog
        isOpen={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="清空全部学习数据？"
        description="打卡、已读、计划和任务都会被删除，每周目标和阅读字号会恢复默认值。建议先导出备份。"
        confirmLabel="清空"
        cancelLabel="取消"
        onConfirm={() => replaceData()}
      />
    </div>
  )
}
