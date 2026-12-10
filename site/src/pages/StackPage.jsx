import { useEffect, useMemo, useState } from 'react'
import {
  RiArrowLeftLine,
  RiArrowLeftSLine,
  RiArrowRightLine,
  RiArrowRightSLine,
  RiCheckboxCircleFill,
  RiCircleLine,
} from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { ProgressTrack } from '@/components/base/progress/progress'
import { Textarea } from '@/components/base/textarea/textarea'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import { AccentScope, accentVars } from '@/components/app/AccentScope'
import { AiKitCard } from '@/components/app/AiKitCard'
import { QuizCard } from '@/components/app/QuizCard'
import { TermPanel, TermSheet } from '@/components/app/TermPanel'
import { StackMark } from '@/components/app/Widgets'
import { Blocks } from '@/components/reader/Blocks'
import { Callout } from '@/components/reader/Callout'
import { GlossaryView } from '@/components/reader/GlossaryView'
import { TermProvider } from '@/components/reader/TermContext'
import { stackById, taskIdsByBlock } from '@/lib/content'
import { isRead, stackProgress } from '@/lib/progress'
import { Link, navigate } from '@/lib/router'
import { actions, useStore } from '@/lib/store'

export function StackPage({ stackId, chapterId }) {
  const state = useStore()
  const stack = stackById[stackId]
  const chapter = stack && chapterId ? stack.chapters.find((c) => c.id === chapterId) : null

  if (!stack || (chapterId && !chapter)) {
    return (
      <div className="rounded-3xl bg-background-secondary-default p-8 text-center">
        <p className="text-title-3-semibold text-text-primary">没有找到这个页面</p>
        <p className="mt-1 text-body-regular text-text-secondary">可能是链接不完整，或者内容已经调整。</p>
        <Button className="mt-4" variant="secondary" onClick={() => navigate('/stacks')}>
          回到技术栈列表
        </Button>
      </div>
    )
  }

  return chapter ? <ChapterView stack={stack} chapter={chapter} state={state} /> : <Overview stack={stack} state={state} />
}

function Overview({ stack, state }) {
  const progress = stackProgress(state, stack)
  const next = stack.chapters.find((c) => !isRead(state, stack.id, c.id))
  const tasksDone = stack.tasks.filter((t) => state.tasks[t.id]).length

  return (
    <div className="space-y-6">
      <AccentScope accent={stack.accent} className="relative overflow-hidden rounded-3xl bg-accent-500/8 p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -top-28 -end-28 size-80 rounded-full bg-accent-500/15 blur-3xl" />
        <div className="relative">
          <p className="font-mono text-caption-1-semibold tracking-wide text-accent-700 dark:text-accent-300">{stack.kicker}</p>
          <h1 className="mt-2 text-display-3-semibold text-text-primary sm:text-display-2-semibold">{stack.title}</h1>
          <p className="mt-1 text-title-3-regular text-text-secondary">{stack.subtitle}</p>
          <p className="prose-lead mt-4 max-w-2xl text-text-secondary">{stack.lead}</p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {stack.tags.map((tag) => (
              <Chip key={tag} variant="subtle" color="soft">
                {tag}
              </Chip>
            ))}
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-background-primary-default p-3.5 shadow-card">
              <dt className="text-caption-1-medium text-text-tertiary">定位</dt>
              <dd className="mt-0.5 text-body-medium text-text-primary">{stack.role}</dd>
            </div>
            <div className="rounded-2xl bg-background-primary-default p-3.5 shadow-card">
              <dt className="text-caption-1-medium text-text-tertiary">示例项目</dt>
              <dd className="mt-0.5 text-body-medium text-text-primary">{stack.demo}</dd>
              <dd className="font-mono text-caption-2-regular text-text-tertiary">{stack.folder}/demo</dd>
            </div>
            <div className="rounded-2xl bg-background-primary-default p-3.5 shadow-card">
              <dt className="text-caption-1-medium text-text-tertiary">示例验证</dt>
              <dd className="mt-0.5 text-body-medium text-text-primary">{stack.verified}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              trailingIcon={RiArrowRightLine}
              onClick={() => navigate('/stack/' + stack.id + '/' + (next ? next.id : stack.chapters[0].id))}
            >
              {next ? (progress.done ? '继续读：' + next.title : '开始阅读') : '从头再读一遍'}
            </Button>
            <span className="text-caption-1-medium text-text-secondary">
              已读 {progress.done} / {progress.total} 章 · 全册约 {stack.minutes} 分钟
            </span>
          </div>
        </div>
      </AccentScope>

      <div className="grid gap-3 sm:grid-cols-3">
        {stack.features.map((feature) => (
          <div key={feature.no} className="rounded-2xl bg-background-secondary-default p-4">
            <span className="font-mono text-caption-1-semibold text-text-tertiary">{feature.no}</span>
            <p className="mt-1 text-body-semibold text-text-primary">{feature.title}</p>
            <p className="mt-0.5 text-body-2-regular text-text-secondary">{feature.body}</p>
          </div>
        ))}
      </div>

      {stack.oneLiner && (
        <Callout block={{ type: 'callout', kind: 'note', title: '一句话理解', blocks: [{ type: 'p', text: [stack.oneLiner] }] }} />
      )}

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-title-3-semibold text-text-primary">章节</h2>
          <span className="text-caption-1-medium text-text-tertiary">
            {progress.done} / {progress.total} 已读
          </span>
        </div>
        <AccentScope accent={stack.accent} className="mt-3">
          <ProgressTrack percentage={progress.pct} size="sm" />
        </AccentScope>
        <ol className="mt-3 space-y-2">
          {stack.chapters.map((chapter, i) => {
            const read = isRead(state, stack.id, chapter.id)
            return (
              <li key={chapter.id}>
                <Link
                  to={'/stack/' + stack.id + '/' + chapter.id}
                  className="group flex items-center gap-3 rounded-2xl bg-background-primary-default p-3.5 shadow-card transition-colors outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-background-secondary-default text-caption-1-semibold text-text-secondary">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-body-semibold text-text-primary">{chapter.title}</span>
                      {chapter.optional && (
                        <Chip variant="caption" color="neutral">
                          选读
                        </Chip>
                      )}
                      {chapter.id === 'basics' && (
                        <Chip variant="caption" color="blue">
                          零基础先读
                        </Chip>
                      )}
                      {chapter.kind === 'glossary' && (
                        <Chip variant="caption" color="neutral">
                          术语表
                        </Chip>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-caption-1-regular text-text-tertiary">
                      {chapter.sections.length ? chapter.sections.map((s) => s.title).join(' · ') : '本章没有小节'}
                    </span>
                  </span>
                  <span className="shrink-0 text-caption-1-medium text-text-tertiary">{chapter.minutes} 分钟</span>
                  {read ? (
                    <RiCheckboxCircleFill className="size-5 shrink-0 text-accent-500" aria-label="已读" />
                  ) : (
                    <RiArrowRightSLine
                      className="size-5 shrink-0 text-foreground-icon-tertiary transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  )}
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      <AiKitCard stack={stack} />
      <QuizCard stack={stack} />

      {stack.tasks.length > 0 && (
        <section className="rounded-3xl bg-background-secondary-default p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-title-3-semibold text-text-primary">动手练习</h2>
            <span className="text-caption-1-medium text-text-tertiary">
              {tasksDone} / {stack.tasks.length} 已完成
            </span>
          </div>
          <ul className="mt-3 space-y-2.5">
            {stack.tasks.map((task) => {
              const done = Boolean(state.tasks[task.id])
              return (
                <li key={task.id}>
                  <Checkbox isSelected={done} onChange={() => actions.toggleTask(task.id)} className="items-start">
                    <span className={cx('text-body-regular', done ? 'text-text-tertiary line-through' : 'text-text-primary')}>{task.text}</span>
                  </Checkbox>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

function ChapterNotes({ stack, chapter }) {
  const state = useStore()
  const saved = state.notes[stack.id + '/' + chapter.id] ?? ''
  const [text, setText] = useState(saved)

  useEffect(() => {
    setText(saved)
    // Only when the chapter changes: typing must not be overwritten by its own save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stack.id, chapter.id])

  return (
    <Textarea
      label="本章笔记"
      placeholder="用自己的话记下要点…"
      rows={4}
      autoResize
      maxRows={12}
      value={text}
      onChange={setText}
      onBlur={() => actions.setNote(stack.id, chapter.id, text)}
      hint="离开输入框时自动保存，只存在本机浏览器。"
    />
  )
}

function ChapterView({ stack, chapter, state }) {
  const index = stack.chapters.indexOf(chapter)
  const prev = stack.chapters[index - 1]
  const next = stack.chapters[index + 1]
  const read = isRead(state, stack.id, chapter.id)
  const taskMap = useMemo(() => taskIdsByBlock(stack, chapter), [stack, chapter])
  const size = state.settings.fontSize

  useEffect(() => {
    actions.setLast(stack.id, chapter.id)
  }, [stack.id, chapter.id])

  function finish() {
    if (!read) {
      actions.setRead(stack.id, chapter.id, true)
      toast.success('已标记为已读', { description: next ? '下一章：' + next.title : stack.title + ' 全部读完' })
    }
    navigate('/stack/' + stack.id + (next ? '/' + next.id : ''))
  }

  return (
    <TermProvider key={chapter.id} stackId={stack.id} style={accentVars(stack.accent)} className="grid gap-8 xl:grid-cols-[minmax(0,720px)_248px] xl:justify-between">
      <article className="min-w-0">
        <header>
          <Link
            to={'/stack/' + stack.id}
            className="inline-flex items-center gap-2 rounded-2lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <StackMark stack={stack} />
            <span className="text-caption-1-medium text-text-tertiary">
              {stack.title} · 第 {index + 1} / {stack.chapters.length} 章
            </span>
          </Link>
          <h1 className="mt-3 text-display-4-semibold text-text-primary">{chapter.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Chip variant="subtle" color="soft">
              约 {chapter.minutes} 分钟
            </Chip>
            {chapter.sections.length > 0 && (
              <Chip variant="subtle" color="soft">
                {chapter.sections.length} 个小节
              </Chip>
            )}
            {chapter.codeBlocks > 0 && (
              <Chip variant="subtle" color="soft">
                {chapter.codeBlocks} 段代码
              </Chip>
            )}
            {chapter.optional && (
              <Chip variant="subtle" color="yellow">
                选读 · 代码较多
              </Chip>
            )}
            {chapter.id === 'basics' && (
              <Chip variant="subtle" color="blue">
                零基础先读
              </Chip>
            )}
            {chapter.kind === 'glossary' && (
              <Chip variant="subtle" color="neutral">
                术语表 · 随时查阅
              </Chip>
            )}
            <Button
              size="small"
              variant={read ? 'secondary' : 'primary'}
              leadingIcon={read ? RiCheckboxCircleFill : RiCircleLine}
              className="ms-auto"
              onClick={() => actions.toggleRead(stack.id, chapter.id)}
            >
              {read ? '已读' : '标记已读'}
            </Button>
          </div>
        </header>

        <div className={cx('mt-6 space-y-5', size === 'lg' ? 'reader-lg' : size === 'sm' ? 'reader-sm' : '')}>
          {chapter.kind === 'glossary' ? (
            <GlossaryView stack={stack} chapter={chapter} />
          ) : (
            <>
              <Blocks blocks={chapter.blocks} taskMap={taskMap} />
              {chapter.sections.map((section) => (
                <section key={section.id} className="pt-3">
                  <h2 className="text-title-3-semibold text-text-primary">{section.title}</h2>
                  <div className="mt-3 space-y-5">
                    <Blocks blocks={section.blocks} taskMap={taskMap} />
                  </div>
                </section>
              ))}
            </>
          )}
        </div>

        <footer className="mt-10 rounded-3xl bg-background-secondary-default p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-title-3-semibold text-text-primary">{read ? '这一章已读完' : '读完这一章了？'}</p>
              <p className="mt-1 text-body-regular text-text-secondary">
                {next ? '标记已读，然后进入「' + next.title + '」。' : '这是最后一章。标记已读，回到目录回顾整册。'}
              </p>
            </div>
            <Button className="shrink-0" trailingIcon={RiArrowRightLine} onClick={finish}>
              {read ? (next ? '下一章' : '回到目录') : next ? '标记已读并继续' : '标记已读'}
            </Button>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-separator-border pt-4">
            {prev ? (
              <Link
                to={'/stack/' + stack.id + '/' + prev.id}
                className="flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                <RiArrowLeftLine className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            <Link to={'/stack/' + stack.id} className="shrink-0 text-body-2-medium text-text-tertiary transition-colors hover:text-text-primary">
              目录
            </Link>
            {next ? (
              <Link
                to={'/stack/' + stack.id + '/' + next.id}
                className="flex min-w-0 items-center gap-1.5 text-body-2-medium text-text-secondary transition-colors hover:text-text-primary"
              >
                <span className="truncate">{next.title}</span>
                <RiArrowRightLine className="size-4 shrink-0" aria-hidden />
              </Link>
            ) : (
              <span />
            )}
          </div>
        </footer>
      </article>

      <aside className="hidden xl:block">
        <div className="sticky top-2 space-y-4">
          <TermPanel />
          <nav aria-label="章节目录" className="rounded-3xl bg-background-secondary-default p-4">
            <p className="text-caption-1-semibold text-text-tertiary">目录</p>
            <ol className="mt-2 space-y-0.5">
              {stack.chapters.map((c, i) => {
                const done = isRead(state, stack.id, c.id)
                const current = c.id === chapter.id
                return (
                  <li key={c.id}>
                    <Link
                      to={'/stack/' + stack.id + '/' + c.id}
                      aria-current={current ? 'page' : undefined}
                      className={cx(
                        'flex items-center gap-2 rounded-2lg px-2 py-1.5 text-body-2-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                        current ? 'bg-background-primary-default text-text-primary shadow-card' : 'text-text-secondary hover:bg-background-secondary-hover',
                      )}
                    >
                      <span className="w-4 shrink-0 text-caption-1-medium text-text-tertiary">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate">{c.title}</span>
                      {done && <RiCheckboxCircleFill className="size-4 shrink-0 text-accent-500" aria-label="已读" />}
                    </Link>
                  </li>
                )
              })}
            </ol>
            {chapter.sections.length > 0 && (
              <>
                <p className="mt-4 text-caption-1-semibold text-text-tertiary">本章小节</p>
                <ul className="mt-2 space-y-1">
                  {chapter.sections.map((s) => (
                    <li key={s.id} className="px-2 text-body-2-regular text-text-secondary">
                      {s.title}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </nav>
          <div className="rounded-3xl bg-background-secondary-default p-4">
            <ChapterNotes stack={stack} chapter={chapter} />
          </div>
        </div>
      </aside>
      <TermSheet />
    </TermProvider>
  )
}
