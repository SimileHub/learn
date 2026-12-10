import { RiCompass3Line } from '@remixicon/react'
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/base/table/table'
import { StackMark } from '@/components/app/Widgets'
import { GUIDE } from '@/data/ai-kit'
import { stacks } from '@/lib/content'
import { Link } from '@/lib/router'

export function GuidePage() {
  return (
    <div className="space-y-4">
      <section className="rounded-3xl bg-background-secondary-default p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300">
            <RiCompass3Line className="size-4" aria-hidden />
          </span>
          <div>
            <h1 className="text-title-2-semibold text-text-primary">怎么用这个站</h1>
            <p className="text-caption-1-regular text-text-tertiary">目标是「用 AI 开发时不卡壳」，不是成为专家。</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {GUIDE.steps.map((step, i) => (
            <div key={step.title} className="rounded-2xl bg-background-primary-default p-4 shadow-card">
              <span className="font-mono text-caption-1-semibold text-text-tertiary">0{i + 1}</span>
              <p className="mt-1 text-body-semibold text-text-primary">{step.title}</p>
              <p className="mt-1 text-body-regular text-text-secondary">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">和 AI 协作的六条原则</h2>
        <p className="mt-1 text-body-regular text-text-secondary">这六条对所有技术栈都适用；每个技术栈的「和 AI 协作时」里还有更具体的说法。</p>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {GUIDE.principles.map((p, i) => (
            <li key={p.title} className="flex gap-3 rounded-2xl bg-background-primary-default p-4 shadow-card">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background-secondary-default text-caption-1-semibold text-text-secondary">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-body-semibold text-text-primary">{p.title}</p>
                <p className="mt-1 text-body-regular text-text-secondary">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">卡壳时先看这里</h2>
        <div className="mt-4 overflow-hidden rounded-2xl bg-background-primary-default shadow-card">
          <Table aria-label="常见卡壳场景" size="sm">
            <TableHeader>
              <TableColumn id="scene" isRowHeader>
                场景
              </TableColumn>
              <TableColumn id="first">先检查什么</TableColumn>
            </TableHeader>
            <TableBody>
              {GUIDE.scenarios.map((s, i) => (
                <TableRow key={i} id={'r' + i}>
                  <TableCell>{s.scene}</TableCell>
                  <TableCell>{s.first}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">每个技术栈的一句话</h2>
        <ul className="mt-3 space-y-2">
          {stacks.map((stack) => (
            <li key={stack.id}>
              <Link
                to={'/stack/' + stack.id}
                className="flex items-start gap-3 rounded-2xl bg-background-primary-default p-3.5 shadow-card transition-colors outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <StackMark stack={stack} />
                <span className="min-w-0">
                  <span className="block text-body-semibold text-text-primary">{stack.title}</span>
                  <span className="mt-0.5 block text-body-regular text-text-secondary">{stack.oneLiner}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
