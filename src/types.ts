export const CATEGORIES = ['JSX', 'State', 'Hooks', 'Effect', '生态'] as const

export type Category = (typeof CATEGORIES)[number]

export const FILTERS = ['all', 'active', 'done'] as const

export type Filter = (typeof FILTERS)[number]

export interface Task {
  id: string
  title: string
  category: Category
  done: boolean
  createdAt: number
}

export interface TaskStats {
  total: number
  done: number
  active: number
  percent: number
}

export type TabId = 'board' | 'guide' | 'cheatsheet'
