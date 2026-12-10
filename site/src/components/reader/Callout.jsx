import { RiAlertLine, RiCodeSSlashLine, RiInformationLine, RiLightbulbLine, RiQuestionLine } from '@remixicon/react'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { cx } from '@/utils/cx'
import { actions, useStore } from '@/lib/store'
import { Blocks, List } from './Blocks'
import { RichText } from './RichText'

const KINDS = {
  tip: { icon: RiLightbulbLine, disc: 'bg-notification-success-background text-notification-success-foreground' },
  warn: { icon: RiAlertLine, disc: 'bg-status-yellow-background text-status-yellow-text' },
  practice: { icon: RiCodeSSlashLine, disc: 'bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300' },
  why: { icon: RiQuestionLine, disc: 'bg-background-tertiary-default text-foreground-icon-secondary' },
  note: { icon: RiInformationLine, disc: 'bg-accent-50 text-accent-600 dark:bg-accent-500/15 dark:text-accent-300' },
}

export function Callout({ block, taskMap }) {
  const kind = KINDS[block.kind] || KINDS.note
  const Icon = kind.icon
  return (
    <div className="flex gap-3 rounded-2xl bg-background-secondary-default p-4">
      <span className={cx('flex size-8 shrink-0 items-center justify-center rounded-full', kind.disc)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        {block.title && <p className="text-body-semibold text-text-primary">{block.title}</p>}
        <div className={cx('space-y-2', block.title && 'mt-1')}>
          {block.blocks.map((inner, i) => (
            <CalloutBlock key={i} block={inner} kind={block.kind} taskMap={taskMap} />
          ))}
        </div>
      </div>
    </div>
  )
}

function CalloutBlock({ block, kind, taskMap }) {
  const state = useStore()
  const ids = taskMap && taskMap.get(block)

  if (block.type === 'p') {
    return (
      <p className="prose-sm text-text-primary">
        <RichText tokens={block.text} />
      </p>
    )
  }

  // Exercises are real to-dos: each item is a checkbox that persists.
  if (block.type === 'list' && kind === 'practice' && ids) {
    return (
      <ul className="space-y-2">
        {block.items.map((item, i) => {
          const id = ids[i]
          const done = Boolean(id && state.tasks[id])
          return (
            <li key={i}>
              <Checkbox isSelected={done} onChange={() => id && actions.toggleTask(id)} className="items-start">
                <span className={cx('prose-sm', done ? 'text-text-tertiary line-through' : 'text-text-primary')}>
                  <RichText tokens={item} />
                </span>
              </Checkbox>
            </li>
          )
        })}
      </ul>
    )
  }

  if (block.type === 'list') return <List block={block} className="prose-sm" />
  return <Blocks blocks={[block]} taskMap={taskMap} />
}
