import { useEffect, useState } from 'react'
import { RiCalendarCheckLine } from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@/components/base/modal/modal'
import { Textarea } from '@/components/base/textarea/textarea'
import { toast } from '@/components/base/toast/toast'
import { currentStreak, formatLong, todayKey } from '@/lib/date'
import { readOn } from '@/lib/progress'
import { actions, getState, useStore } from '@/lib/store'

export function CheckInModal({ isOpen, onOpenChange, dateKey = todayKey() }) {
  const state = useStore()
  const isToday = dateKey === todayKey()
  const read = readOn(state, dateKey)
  const [minutes, setMinutes] = useState('25')
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const record = state.checkins[dateKey]
    const readMinutes = readOn(state, dateKey).reduce((n, c) => n + c.minutes, 0)
    setMinutes(String(record?.minutes ?? (readMinutes || 25)))
    setNote(record?.note ?? '')
  }, [isOpen, dateKey, state])

  function save(close) {
    const value = Math.max(1, Math.min(600, Math.round(Number(minutes)) || 0))
    const existed = Boolean(state.checkins[dateKey])
    actions.saveCheckIn(dateKey, {
      minutes: value,
      note: note.trim(),
      items: read.map((c) => ({ stackId: c.stackId, chapterId: c.chapterId })),
    })
    const streak = currentStreak(getState().checkins)
    toast.success(existed ? '打卡记录已更新' : isToday ? '打卡成功' : '补卡成功', {
      description: '连续打卡 ' + streak + ' 天',
    })
    close()
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader
            title={isToday ? '今日打卡' : '补打卡 · ' + formatLong(dateKey)}
            description="记下今天读了什么，连续天数会自动更新。"
            icon={RiCalendarCheckLine}
          />
          <ModalBody className="space-y-4">
            <div>
              <p className="text-body-medium text-text-primary">当天已读的章节</p>
              {read.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {read.map((c) => (
                    <Chip key={c.stackId + '/' + c.chapterId} variant="subtle" color="blue">
                      {c.stackTitle} · {c.title}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-body-regular text-text-tertiary">当天还没有标记已读的章节，也可以直接打卡。</p>
              )}
            </div>
            <Input
              label="学习时长（分钟）"
              type="number"
              inputMode="numeric"
              value={minutes}
              onChange={setMinutes}
              hint="按实际情况填，不用精确。"
            />
            <Textarea
              label="今日收获"
              placeholder="今天弄懂的一个概念，或踩到的一个坑…"
              rows={3}
              autoResize
              maxRows={6}
              maxLength={280}
              showCount
              value={note}
              onChange={setNote}
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              取消
            </Button>
            <Button onClick={() => save(close)}>确认打卡</Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}
