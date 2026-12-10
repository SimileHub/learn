import { useEffect, useMemo, useState } from 'react'
import { RiCheckLine, RiRefreshLine } from '@remixicon/react'
import { Accordion, AccordionItem } from '@/components/base/accordion/accordion'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { ProgressTrack } from '@/components/base/progress/progress'
import { Select, SelectItem } from '@/components/base/select/select'
import { cx } from '@/utils/cx'
import { allCards, stacks } from '@/lib/content'
import { dueCards, masteredCards } from '@/lib/progress'
import { Link } from '@/lib/router'
import { actions, useStore } from '@/lib/store'

const LEVELS = ['新卡', '学习中', '学习中', '已掌握', '已掌握', '已掌握']
const LEVEL_COLORS = ['soft', 'yellow', 'yellow', 'lime', 'lime', 'lime']

function shuffle(list) {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

export function ReviewPage() {
  const state = useStore()
  const [deck, setDeck] = useState('all')
  const [session, setSession] = useState([])
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [tally, setTally] = useState({ good: 0, again: 0 })

  const pool = useMemo(() => (deck === 'all' ? allCards : allCards.filter((c) => c.stackId === deck)), [deck])
  const byId = useMemo(() => new Map(allCards.map((c) => [c.id, c])), [])
  const due = dueCards(state, pool)
  const card = session.length ? byId.get(session[pos]) : null
  const finished = session.length === 0 && tally.good + tally.again > 0

  function start(ids) {
    setSession(ids)
    setPos(0)
    setFlipped(false)
    setTally({ good: 0, again: 0 })
  }

  function grade(remembered) {
    if (!card) return
    actions.gradeCard(card.id, remembered)
    const rest = session.filter((_, i) => i !== pos)
    const next = remembered ? rest : rest.concat(card.id)
    setSession(next)
    setPos((p) => Math.min(p, Math.max(0, next.length - 1)))
    setFlipped(false)
    setTally((t) => ({ good: t.good + (remembered ? 1 : 0), again: t.again + (remembered ? 0 : 1) }))
  }

  useEffect(() => {
    if (!card) return undefined
    function onKey(e) {
      const tag = e.target && e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === '1') grade(false)
      else if (e.key === '2') grade(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (card) {
    const total = session.length
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-caption-1-medium text-text-tertiary">
            第 {pos + 1} / {total} 张
          </span>
          <span className="text-caption-1-medium text-text-tertiary">
            记住 {tally.good} · 重来 {tally.again}
          </span>
        </div>
        <ProgressTrack percentage={Math.round(((pos + 1) / total) * 100)} size="sm" />

        <div className="flip-card">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? '翻回正面' : '翻到背面查看答案'}
            className="block w-full text-start outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-3xl"
          >
            <div className="flip-inner relative min-h-[280px]" data-flipped={flipped}>
              <div className="flip-face flex min-h-[280px] flex-col rounded-3xl bg-background-secondary-default p-6 sm:p-8">
                <div className="flex items-center justify-between gap-2">
                  <Chip variant="caption" color="blue">
                    {card.stackTitle}
                  </Chip>
                  <Chip variant="caption" color="soft">
                    {card.kind}
                  </Chip>
                </div>
                <p className="my-auto py-6 text-center font-mono text-title-1-semibold break-words text-text-primary">{card.q}</p>
                <p className="text-center text-caption-1-regular text-text-tertiary">点击卡片或按空格查看答案</p>
              </div>
              <div className="flip-face flip-back absolute inset-0 flex flex-col overflow-y-auto rounded-3xl bg-background-secondary-default p-6 sm:p-8">
                <p className="font-mono text-body-medium text-text-tertiary">{card.q}</p>
                <p className="prose-p my-auto py-4 text-text-primary">{card.a}</p>
                <span className="text-caption-1-regular text-text-tertiary">
                  来自{' '}
                  <Link to={'/stack/' + card.stackId + '/' + (card.chapter || 'overview')} className="underline hover:text-text-primary">
                    {card.stackTitle}
                  </Link>
                </span>
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" leadingIcon={RiRefreshLine} onClick={() => grade(false)}>
            没记住
          </Button>
          <Button leadingIcon={RiCheckLine} onClick={() => grade(true)}>
            记住了
          </Button>
        </div>
        <p className="text-center text-caption-1-regular text-text-tertiary">键盘：空格翻面 · 1 没记住 · 2 记住了</p>
      </div>
    )
  }

  const tiles = [
    { label: '待复习', value: due.length },
    { label: '已掌握', value: masteredCards(state, pool) },
    { label: '全部卡片', value: pool.length },
  ]

  return (
    <div className="space-y-4">
      <section className="rounded-3xl bg-background-secondary-default p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-title-2-semibold text-text-primary">
              {finished ? '这一轮复习完成' : due.length ? '今天有 ' + due.length + ' 张卡片到期' : '今天没有到期的卡片'}
            </h2>
            <p className="mt-1 text-body-regular text-text-secondary">
              {finished
                ? '记住了 ' + tally.good + ' 张，没记住的 ' + tally.again + ' 张已经排到下一轮。'
                : '卡片来自各册的速查表：术语、命令和「一句话理解」。记住了就隔几天再见一次。'}
            </p>
          </div>
          <Select label="卡片范围" selectedKey={deck} onSelectionChange={setDeck} className="w-full sm:w-56">
            <SelectItem id="all">全部技术栈</SelectItem>
            {stacks.map((s) => (
              <SelectItem key={s.id} id={s.id}>
                {s.title}
              </SelectItem>
            ))}
          </Select>
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2">
          {tiles.map((tile) => (
            <div key={tile.label} className="rounded-2xl bg-background-primary-default p-3 shadow-card">
              <dt className="text-caption-1-medium text-text-tertiary">{tile.label}</dt>
              <dd className="mt-1 text-title-1-semibold text-text-primary">{tile.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {due.length > 0 && (
            <Button onClick={() => start(shuffle(due.map((c) => c.id)))}>开始复习 · {due.length} 张</Button>
          )}
          <Button variant={due.length > 0 ? 'secondary' : 'primary'} onClick={() => start(shuffle(pool.map((c) => c.id)).slice(0, 20))}>
            {due.length > 0 ? '不等了，全部过一遍' : '再练一轮（随机 20 张）'}
          </Button>
        </div>
      </section>

      <section className="rounded-3xl bg-background-secondary-default p-5">
        <h2 className="text-title-3-semibold text-text-primary">全部卡片</h2>
        <Accordion variant="separated" allowsMultipleExpanded className="mt-3">
          {stacks.map((stack) => {
            const cards = allCards.filter((c) => c.stackId === stack.id)
            return (
              <AccordionItem key={stack.id} id={stack.id} title={stack.title + ' · ' + cards.length + ' 张'}>
                <ul className="space-y-2.5">
                  {cards.map((c) => {
                    const level = state.cards[c.id]?.level ?? 0
                    return (
                      <li key={c.id} className="flex items-start gap-3">
                        <span className="font-mono text-body-medium break-words text-text-primary">{c.q}</span>
                        <span className="min-w-0 flex-1 text-body-regular text-text-secondary">{c.a}</span>
                        <Chip variant="caption" color={LEVEL_COLORS[level]} className={cx('shrink-0')}>
                          {LEVELS[level]}
                        </Chip>
                      </li>
                    )
                  })}
                </ul>
              </AccordionItem>
            )
          })}
        </Accordion>
      </section>
    </div>
  )
}
