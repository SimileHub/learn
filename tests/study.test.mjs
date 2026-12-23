import assert from 'node:assert/strict'
import test from 'node:test'
import * as study from '../src/lib/study.ts'

const DAY = '2024-02-29'
const NOTE = 'HUSTOJ/A-数塔'

// 每个用例独占一个内存存储和事件目标，resetStudy 同时重置模块内的快照。
function browser(t) {
  const disk = new Map()
  const localStorage = {
    getItem: (key) => disk.get(key) ?? null,
    setItem: (key, value) => disk.set(key, value),
  }
  globalThis.window = Object.assign(new EventTarget(), { localStorage })
  study.resetStudy()
  const updates = []
  const stop = study.subscribeStudy(() => updates.push(study.getStudyState()))
  t.after(() => {
    stop()
    delete globalThis.window
  })
  return {
    updates,
    saved: () => disk.get(study.STUDY_STORAGE_KEY),
    failWrites: () => t.mock.method(localStorage, 'setItem', () => { throw new Error('QuotaExceededError') }),
    external(value, key = study.STUDY_STORAGE_KEY) {
      if (key === null) disk.clear()
      else disk.set(key, value)
      window.dispatchEvent(Object.assign(new Event('storage'), { key }))
    },
  }
}

test('预览带 BOM 的旧备份不写盘，确认后补齐缺省字段并替换原记录', (t) => {
  const { updates, saved } = browser(t)
  study.addTask('旧任务', DAY)
  const before = saved()
  const json = '\uFEFF' + JSON.stringify({ checkins: { [DAY]: { note: '复习' } }, read: { [NOTE]: DAY } })
  const preview = study.parseStudyBackup(json)
  assert.equal(saved(), before)
  assert.equal(updates.length, 1)
  assert.deepEqual(preview.checkins[DAY], { note: '复习', minutes: 0, at: '' })
  assert.deepEqual(preview.plan, { items: [], day: '' })
  assert.equal(preview.settings.fontSize, 'md')
  assert.equal(preview.goal, 5)
  study.importStudy(json)
  assert.deepEqual(JSON.parse(saved()), preview)
  assert.deepEqual(JSON.parse(study.exportStudy()), preview)
  assert.deepEqual(study.readOn(preview, DAY), [NOTE])
  assert.deepEqual(study.getStudyState().tasks, {})
  assert.equal(updates.length, 2)
})

test('损坏或不合规的备份整体拒绝，不覆盖当前数据或发出通知', (t) => {
  const { updates, saved } = browser(t)
  study.checkIn({ minutes: 20 }, DAY)
  const before = saved()
  const snapshot = study.getStudyState()
  const invalid = [
    { checkins: null }, { checkins: [] }, { checkins: { [DAY]: {}, '2023-02-29': {} } },
    { checkins: { [DAY]: { minutes: -1 } } }, { read: { [NOTE]: '2024-02-31' } },
    { checkins: { [DAY]: { minutes: 601 } } }, { checkins: { [DAY]: { minutes: 0.5 } } },
    { tasks: { [DAY]: [{ text: '复习' }, { text: 42 }] } },
    { plan: { items: [{ text: '阅读', noteKey: '无分类' }] } },
    { goal: 8 }, { settings: { fontSize: 'xl' } },
  ]
  assert.throws(() => study.importStudy('{'))
  for (const entry of invalid) {
    const json = JSON.stringify({ checkins: {}, ...entry })
    assert.throws(() => study.importStudy(json), json)
  }
  assert.equal(saved(), before)
  assert.equal(study.getStudyState(), snapshot)
  assert.equal(updates.length, 1)
})

test('缺失或重复的任务和计划 ID 会被修复，勾选只影响一项', (t) => {
  browser(t)
  const items = [{ id: 'a', text: '甲' }, { id: 'a', text: '乙' }, { text: '丙' }, { text: '丁' }]
  study.importStudy(JSON.stringify({ checkins: {}, tasks: { [DAY]: items }, plan: { items, day: DAY } }))
  const { tasks, plan } = study.getStudyState()
  for (const list of [tasks[DAY], plan.items]) {
    assert.equal(list[0].id, 'a')
    assert.equal(new Set(list.map((item) => item.id)).size, items.length)
    assert.ok(list.every((item) => item.id))
  }
  study.toggleTask(tasks[DAY][1].id, DAY)
  study.togglePlanItem(plan.items[2].id, DAY)
  assert.deepEqual(study.getStudyState().tasks[DAY].map((item) => item.done), [false, true, false, false])
  assert.deepEqual(study.getStudyState().plan.items.map((item) => item.done), [false, false, true, false])
})

test('导入和清空写盘失败时，保留原始快照和持久化记录', (t) => {
  const { updates, saved, failWrites } = browser(t)
  study.checkIn({ note: '保留' }, DAY)
  const before = saved()
  const snapshot = study.getStudyState()
  failWrites()
  assert.throws(() => study.importStudy('{"checkins":{}}'))
  assert.throws(study.resetStudy)
  assert.equal(saved(), before)
  assert.equal(study.getStudyState(), snapshot)
  assert.equal(updates.length, 1)
})

test('日常写入失败时，订阅者共享可导出的内存快照，外部事件不会抹掉改动', (t) => {
  const { updates, saved, failWrites, external } = browser(t)
  const second = []
  const stop = study.subscribeStudy(() => second.push(study.getStudyState()))
  const before = saved()
  const write = failWrites()
  study.checkIn({ minutes: 45 }, DAY)
  stop()
  assert.equal(saved(), before)
  assert.equal(updates.length, 1)
  assert.equal(updates[0], second[0])
  assert.equal(updates[0].checkins[DAY].minutes, 45)
  external(before)
  assert.equal(study.getStudyState(), updates[0])
  assert.deepEqual(JSON.parse(study.exportStudy()), updates[0])
  write.mock.restore()
  study.setGoal(3)
  assert.equal(JSON.parse(saved()).checkins[DAY].minutes, 45)
  assert.equal(second.length, 1)
})

test('重试写入时不以旧草稿覆盖其他标签页的新打卡，仍可单独导出草稿', (t) => {
  const { saved, failWrites, external } = browser(t)
  const write = failWrites()
  study.checkIn({ note: '本页草稿' }, DAY)
  const newer = JSON.stringify({ checkins: { [DAY]: { note: '另一页的新记录' } } })
  external(newer)
  write.mock.restore()
  study.setGoal(3)
  assert.equal(saved(), newer)
  const draft = JSON.parse(study.exportStudy())
  assert.equal(draft.checkins[DAY].note, '本页草稿')
  assert.equal(draft.goal, 3)
})

test('从历史缓存恢复后读取其他页面保存的进度', (t) => {
  browser(t)
  window.localStorage.setItem(study.STUDY_STORAGE_KEY, '{"checkins":{},"goal":6}')
  assert.equal(study.getStudyState().goal, 5)
  window.dispatchEvent(Object.assign(new Event('pageshow'), { persisted: true }))
  assert.equal(study.getStudyState().goal, 6)
})

test('跨标签页同步只响应学习记录或清空事件，读不到旧数据时禁止静默覆盖', (t) => {
  const { updates, saved, external } = browser(t)
  external('dark', 'boardui:theme')
  assert.equal(updates.length, 0)
  external('{"checkins":{},"goal":7}')
  assert.equal(updates[0].goal, 7)
  external(null, null)
  assert.equal(updates[1].goal, 5)
  external('{')
  study.checkIn({ note: '待导出' }, DAY)
  assert.equal(saved(), '{')
  assert.equal(JSON.parse(study.exportStudy()).checkins[DAY].note, '待导出')
})

test('跨闰日保留计划及笔记链接，只重置勾选，查看次日不会修改旧快照', (t) => {
  const { saved } = browser(t)
  study.addPlanItem('读数塔', NOTE, DAY)
  const id = study.getStudyState().plan.items[0].id
  study.togglePlanItem(id, DAY)
  const original = study.getStudyState()
  const before = saved()
  const next = study.shiftKey(DAY, 1)
  assert.equal(next, '2024-03-01')
  assert.deepEqual(study.planItems(original, next), [{ id, text: '读数塔', noteKey: NOTE, done: false }])
  assert.equal(saved(), before)
  study.addPlanItem('复习', undefined, next)
  assert.equal(study.getStudyState().plan.day, next)
  assert.equal(study.getStudyState().plan.items[0].done, false)
  assert.equal(original.plan.items[0].done, true)
})
