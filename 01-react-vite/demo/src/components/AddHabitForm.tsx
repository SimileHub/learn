import { useState, type FormEvent } from 'react'

const COLORS = ['#0891b2', '#7c3aed', '#db2777', '#ea580c', '#16a34a']

type Props = {
  onAdd: (name: string, color: string) => void
}

export function AddHabitForm({ onAdd }: Props) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return

    onAdd(trimmed, color)
    setName('')
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="habit-name">
        新习惯名称
      </label>
      <input
        id="habit-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="例如：阅读 20 分钟"
        maxLength={24}
        autoComplete="off"
      />

      <fieldset className="swatches">
        <legend className="sr-only">选择颜色</legend>
        {COLORS.map((item) => (
          <button
            key={item}
            type="button"
            className={item === color ? 'swatch active' : 'swatch'}
            style={{ background: item }}
            aria-label={`颜色 ${item}`}
            aria-pressed={item === color}
            onClick={() => setColor(item)}
          />
        ))}
      </fieldset>

      <button className="primary" type="submit" disabled={!name.trim()}>
        添加
      </button>
    </form>
  )
}
