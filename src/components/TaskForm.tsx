import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { CATEGORIES } from '../types'
import type { Category } from '../types'
import { PlusIcon } from './icons'

interface TaskFormProps {
  onAdd: (title: string, category: Category) => void
}

export function TaskForm({ onAdd }: TaskFormProps) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<Category>('JSX')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextTitle = title.trim()

    if (!nextTitle) {
      setError('先写下一个要练习的知识点。')
      inputRef.current?.focus()
      return
    }

    onAdd(nextTitle, category)
    setTitle('')
    setError('')
    inputRef.current?.focus()
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form__row">
        <div className="task-form__input-wrap">
          <label className="sr-only" htmlFor="new-task">
            新任务名称
          </label>
          <input
            ref={inputRef}
            id="new-task"
            className="text-input"
            type="text"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              if (error) setError('')
            }}
            placeholder="例如：用 useReducer 重写任务列表"
            maxLength={80}
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'new-task-error' : 'new-task-hint'}
          />
        </div>

        <label className="select-wrap">
          <span className="sr-only">任务分类</span>
          <select
            className="select-input"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as Category)
            }
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" className="button button--primary task-form__submit">
          <PlusIcon width={17} height={17} />
          添加任务
        </button>
      </div>

      {error ? (
        <p className="form-message form-message--error" id="new-task-error" role="alert">
          {error}
        </p>
      ) : (
        <p className="form-message" id="new-task-hint">
          按 Enter 提交 · 任务会保存在当前浏览器
        </p>
      )}
    </form>
  )
}
