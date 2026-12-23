import { useEffect, useState } from 'react'
import { RiCalendarCheckLine } from '@remixicon/react'
import { Chip } from '@/components/base/badges/chip'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { Modal, ModalBody, ModalFooter, ModalHeader } from '@/components/base/modal/modal'
import { Textarea } from '@/components/base/textarea/textarea'
import { toast } from '@/components/base/toast/toast'
import { checkIn, formatFullDay, getStudyState, readOn, streakOf, todayKey, useStudy, type CheckInRecord } from '@/lib/study'

export interface CheckInNote {
  key: string
  title: string
  href: string
}

/** 打卡 / 补卡 / 编辑打卡记录。日期由外部传入，所以过去的日期也能补。 */
export function CheckInModal({
  isOpen,
  onOpenChange,
  dateKey,
  today,
  original,
  changed,
  notes,
}: {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  dateKey: string
  today: string
  original?: CheckInRecord
  changed: boolean
  notes: CheckInNote[]
}) {
  const state = useStudy()
  const isToday = dateKey === today
  const read = readOn(state, dateKey)
  const [minutes, setMinutes] = useState('')
  const [note, setNote] = useState('')
  const invalid = !/^\d*$/.test(minutes) || Number(minutes) > 600

  // 使用弹窗打开时的快照，其他标签页修改学习进度时保留本地草稿。
  useEffect(() => {
    if (!isOpen) return
    setMinutes(original?.minutes ? String(original.minutes) : '')
    setNote(original?.note ?? '')
  }, [isOpen, original])

  function save(close: () => void) {
    if (invalid || changed) return
    checkIn({ note: note.trim(), minutes: Number(minutes) }, dateKey)
    const streak = streakOf(getStudyState(), todayKey())
    toast.success(original ? '打卡记录已更新' : isToday ? '打卡成功' : '补卡成功', {
      description: `连续打卡 ${streak} 天`,
    })
    close()
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader
            title={original ? '编辑打卡记录' : isToday ? '今日打卡' : '补打卡'}
            description={formatFullDay(dateKey)}
            icon={RiCalendarCheckLine}
            closeLabel="关闭"
          />
          <ModalBody className="space-y-4">
            <div>
              <p className="text-body-medium text-text-primary">当天已读的笔记</p>
              {read.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {read.map((key) => (
                    <Chip key={key} variant="subtle" color="blue" className="max-w-full whitespace-normal wrap-anywhere">
                      {notes.find((item) => item.key === key)?.title ?? key}
                    </Chip>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-body-regular text-text-tertiary">当天还没有标记已读的笔记，也可以直接打卡。</p>
              )}
            </div>
            <Input
              label="学习时长（分钟）"
              inputMode="numeric"
              value={minutes}
              onChange={setMinutes}
              isInvalid={invalid}
              errorMessage="请输入 0 到 600 之间的整数。"
              hint="可留空或填 0，表示未记时长。"
            />
            <Textarea
              label="学习收获"
              placeholder="弄懂的一个概念，或踩到的一个坑…"
              rows={3}
              autoResize
              maxRows={6}
              maxLength={280}
              showCount
              value={note}
              onChange={(value) => setNote(value)}
            />
            {changed && (
              <p role="alert" className="text-body-regular text-text-error-primary">
                这条记录已在其他页面更改。请先复制草稿，再关闭并重新打开记录。
              </p>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              取消
            </Button>
            <Button disabled={invalid || changed} onClick={() => save(close)}>
              {original ? '保存修改' : '确认打卡'}
            </Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  )
}
