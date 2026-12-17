import { useEffect, useReducer } from 'react'
import { CATEGORIES } from '../types'
import type { Category, Task } from '../types'
import { seedTasks } from '../data/seed'

const STORAGE_KEY = 'react-relearn-lab.tasks.v1'

export type TaskAction =
  | { type: 'add'; title: string; category: Category }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'clearDone' }
  | { type: 'reset' }

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false

  const task = value as Partial<Task>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.done === 'boolean' &&
    typeof task.createdAt === 'number' &&
    typeof task.category === 'string' &&
    CATEGORIES.includes(task.category as Category)
  )
}

function readTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedTasks

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seedTasks

    // 注意：空数组也是合法状态——用户可能把任务全部删完。
    // 不能用 validTasks.length > 0 来判断，否则刷新后会“复活”示例任务。
    return parsed.filter(isTask)
  } catch {
    return seedTasks
  }
}

function createTaskId(): string {
  // crypto.randomUUID 在非安全上下文里可能不可用（例如用局域网 IP 打开 Vite）。
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

function tasksReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'add':
      return [
        {
          id: createTaskId(),
          title: action.title,
          category: action.category,
          done: false,
          createdAt: Date.now(),
        },
        ...state,
      ]

    case 'toggle':
      return state.map((task) =>
        task.id === action.id ? { ...task, done: !task.done } : task,
      )

    case 'remove':
      return state.filter((task) => task.id !== action.id)

    case 'clearDone':
      return state.filter((task) => !task.done)

    case 'reset':
      return seedTasks

    default:
      return state
  }
}

/**
 * 一个很小的“领域 Hook”：把任务数据与持久化细节从 UI 中拿走。
 * 组件只关心 dispatch 什么动作，不需要知道 localStorage。
 */
export function useTasks() {
  const [tasks, dispatch] = useReducer(tasksReducer, undefined, readTasks)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
    } catch (error) {
      console.warn('任务保存失败，可能是浏览器禁用了 localStorage。', error)
    }
  }, [tasks])

  return { tasks, dispatch }
}
