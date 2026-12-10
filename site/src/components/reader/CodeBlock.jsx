import { useState } from 'react'
import { RiCheckLine, RiFileCodeLine, RiFileCopyLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { Highlight } from '@/lib/highlight'
import { copyText } from '@/lib/clipboard'

export function CodeBlock({ block }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    if (await copyText(block.code)) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <figure className="overflow-hidden rounded-2xl bg-background-secondary-default">
      <figcaption className="flex items-center justify-between gap-3 border-b border-separator-border px-4 py-2">
        <span className="flex min-w-0 items-center gap-2">
          <RiFileCodeLine className="size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
          <span className="truncate font-mono text-caption-1-medium text-text-secondary">{block.file || block.lang}</span>
          {block.caption && <span className="truncate text-caption-1-regular text-text-tertiary">{block.caption}</span>}
        </span>
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={copied ? RiCheckLine : RiFileCopyLine}
          aria-label={copied ? '已复制' : '复制代码'}
          onClick={copy}
        />
      </figcaption>
      <pre className="code-block overflow-x-auto px-4 py-3 text-text-primary">
        <code>
          <Highlight code={block.code} lang={block.lang} />
        </code>
      </pre>
    </figure>
  )
}
