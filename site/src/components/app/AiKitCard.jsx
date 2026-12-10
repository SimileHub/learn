import { useState } from 'react'
import { RiCheckboxLine, RiFileCopyLine, RiCheckLine, RiSparkling2Line } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { AI_KIT } from '@/data/ai-kit'
import { copyText } from '@/lib/clipboard'

export function AiKitCard({ stack }) {
  const kit = AI_KIT[stack.id]
  const [copied, setCopied] = useState(false)
  if (!kit) return null

  async function copy() {
    if (await copyText(kit.prompt)) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <section className="rounded-3xl bg-background-secondary-default p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300">
          <RiSparkling2Line className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-title-3-semibold text-text-primary">和 AI 协作时</h2>
          <p className="text-caption-1-regular text-text-tertiary">用 {stack.title} 写代码，说清这几件事能少走很多弯路。</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl bg-background-primary-default p-4 shadow-card">
          <p className="text-body-semibold text-text-primary">提问时说清</p>
          <ol className="mt-2.5 space-y-2">
            {kit.say.map((line, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-background-secondary-default text-caption-2-semibold text-text-secondary">
                  {i + 1}
                </span>
                <span className="text-body-regular text-text-secondary">{line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-2xl bg-background-primary-default p-4 shadow-card">
          <p className="text-body-semibold text-text-primary">拿到代码先看</p>
          <ul className="mt-2.5 space-y-2">
            {kit.check.map((line, i) => (
              <li key={i} className="flex gap-2.5">
                <RiCheckboxLine className="mt-0.5 size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                <span className="text-body-regular text-text-secondary">{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-background-primary-default p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <p className="text-body-semibold text-text-primary">提示词模板</p>
          <Button variant="ghost" size="xs" leadingIcon={copied ? RiCheckLine : RiFileCopyLine} onClick={copy}>
            {copied ? '已复制' : '复制'}
          </Button>
        </div>
        <p className="prose-sm mt-2 text-text-secondary">{kit.prompt}</p>
      </div>
    </section>
  )
}
