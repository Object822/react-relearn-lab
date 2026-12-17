import type { Task } from '../types'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const now = Date.now()

/**
 * 初始数据只负责“让页面一打开就有内容”。
 * 它不会被写回源码，用户对任务的修改会持久化到 localStorage。
 */
export const seedTasks: Task[] = [
  {
    id: 'seed-jsx',
    title: '把一段 Vue 模板改写成 JSX',
    category: 'JSX',
    done: true,
    createdAt: now - 26 * HOUR,
  },
  {
    id: 'seed-state',
    title: '用 useState 管理搜索与筛选',
    category: 'State',
    done: true,
    createdAt: now - 23 * HOUR,
  },
  {
    id: 'seed-effect',
    title: '用 useEffect 把任务同步到 localStorage',
    category: 'Effect',
    done: true,
    createdAt: now - 20 * HOUR,
  },
  {
    id: 'seed-immutable',
    title: '用不可变更新完成任务的增删改',
    category: 'State',
    done: false,
    createdAt: now - 4 * HOUR,
  },
  {
    id: 'seed-hook',
    title: '用自定义 Hook 抽离“异步获取每日提示”',
    category: 'Hooks',
    done: false,
    createdAt: now - 3 * HOUR,
  },
  {
    id: 'seed-lazy',
    title: '读懂 React.lazy 与 Suspense 的加载边界',
    category: '生态',
    done: false,
    createdAt: now - 2 * HOUR,
  },
  {
    id: 'seed-context',
    title: '用 Context + useReducer 重构主题切换',
    category: 'Hooks',
    done: false,
    createdAt: now - 45 * MINUTE,
  },
]
