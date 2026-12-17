import { memo } from 'react'
import type { Category, Task } from '../types'
import { formatTaskDate } from '../utils/date'
import { CheckIcon, ClockIcon, TrashIcon } from './icons'

interface TaskItemProps {
  task: Task
  onToggle: (id: string) => void
  onRemove: (id: string) => void
}

const CATEGORY_TONE: Record<Category, string> = {
  JSX: 'cyan',
  State: 'violet',
  Hooks: 'orange',
  Effect: 'rose',
  生态: 'green',
}

/**
 * memo 只做浅比较：task 对象没变、两个回调引用没变，就跳过重渲染。
 * 因此父组件里的回调必须用 useCallback 包起来，否则 memo 会失效。
 */
export const TaskItem = memo(function TaskItem({
  task,
  onToggle,
  onRemove,
}: TaskItemProps) {
  return (
    <li className={`task-item${task.done ? ' is-done' : ''}`}>
      <label className="task-check">
        <input
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
          aria-label={`${task.done ? '取消完成' : '完成'}：${task.title}`}
        />
        <span className="task-check__box" aria-hidden="true">
          <CheckIcon width={13} height={13} />
        </span>
      </label>

      <div className="task-content">
        <div className="task-title-row">
          <span className="task-title">{task.title}</span>
          <span
            className={`category-tag category-tag--${CATEGORY_TONE[task.category]}`}
          >
            {task.category}
          </span>
        </div>
        <div className="task-meta">
          <ClockIcon width={12} height={12} />
          <span>{formatTaskDate(task.createdAt)}</span>
          {task.done && <span className="task-done-label">已完成</span>}
        </div>
      </div>

      <button
        type="button"
        className="icon-button task-delete"
        onClick={() => onRemove(task.id)}
        aria-label={`删除任务：${task.title}`}
        title="删除任务"
      >
        <TrashIcon width={16} height={16} />
      </button>
    </li>
  )
})
