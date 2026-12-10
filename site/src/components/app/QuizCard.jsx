import { useState } from 'react'
import { RiInformationLine } from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { RadioGroup } from '@/components/base/radio/radio'
import { RadioCard } from '@/components/base/radio/radio-card'
import { toast } from '@/components/base/toast/toast'
import { cx } from '@/utils/cx'
import { AI_KIT } from '@/data/ai-kit'
import { actions, useStore } from '@/lib/store'

export function QuizCard({ stack }) {
  const state = useStore()
  const quiz = AI_KIT[stack.id]?.quiz ?? []
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  if (!quiz.length) return null

  const saved = state.quiz[stack.id]
  const answered = Object.keys(answers).length
  const score = quiz.reduce((n, q, i) => n + (answers[i] === q.answer ? 1 : 0), 0)

  function submit() {
    setSubmitted(true)
    actions.saveQuiz(stack.id, score, quiz.length)
    toast.success('答对 ' + score + ' / ' + quiz.length + ' 题', {
      description: score === quiz.length ? '基本认知已经过关。' : '答错的题看一眼解析，再回章节里找答案。',
    })
  }

  function reset() {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <section className="rounded-3xl bg-background-secondary-default p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-title-3-semibold text-text-primary">读完自测</h2>
          <p className="text-caption-1-regular text-text-tertiary">{quiz.length} 道题，检验一下基本认知。</p>
        </div>
        {saved && (
          <Chip variant="subtle" color={saved.score === saved.total ? 'lime' : 'neutral'}>
            上次 {saved.score}/{saved.total}
          </Chip>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {quiz.map((q, i) => (
          <div key={i} className="rounded-2xl bg-background-primary-default p-4 shadow-card">
            <p className="text-body-semibold text-text-primary">
              {i + 1}. {q.q}
            </p>
            <RadioGroup
              value={answers[i] ?? null}
              onChange={(v) => setAnswers((a) => ({ ...a, [i]: Number(v) }))}
              aria-label={'第 ' + (i + 1) + ' 题'}
              className="mt-3 grid gap-2"
            >
              {q.options.map((option, oi) => {
                const picked = answers[i] === oi
                const right = submitted && oi === q.answer
                const wrong = submitted && picked && oi !== q.answer
                return (
                  <RadioCard
                    key={oi}
                    value={String(oi)}
                    title={option}
                    className={cx(right && 'ring-1 ring-status-lime-text', wrong && 'ring-1 ring-status-rose-text')}
                  />
                )
              })}
            </RadioGroup>
            {submitted && (
              <p className="mt-3 flex gap-2 text-body-regular text-text-secondary">
                <RiInformationLine className="mt-0.5 size-4 shrink-0 text-foreground-icon-tertiary" aria-hidden />
                {q.why}
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        {submitted ? (
          <Button variant="secondary" onClick={reset}>
            再答一次
          </Button>
        ) : (
          <Button onClick={submit} disabled={answered < quiz.length}>
            提交答案
          </Button>
        )}
        {!submitted && (
          <span className="text-caption-1-regular text-text-tertiary">
            已答 {answered} / {quiz.length}
          </span>
        )}
      </div>
    </section>
  )
}
