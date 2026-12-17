import {
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
} from 'react'
import type { Category, Filter, TaskStats } from '../types'
import { useTasks } from '../hooks/useTasks'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Hero } from '../components/Hero'
import { TaskForm } from '../components/TaskForm'
import { TaskToolbar } from '../components/TaskToolbar'
import { TaskList } from '../components/TaskList'
import { DailyTip } from '../components/DailyTip'
import {
  ArrowRightIcon,
  BookIcon,
  CircleCheckIcon,
  CompassIcon,
  ListIcon,
  RotateIcon,
  TargetIcon,
} from '../components/icons'

interface BoardViewProps {
  onOpenGuide: () => void
}

export function BoardView({ onOpenGuide }: BoardViewProps) {
  const { tasks, dispatch } = useTasks()
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')
  const deferredSearch = useDeferredValue(search)

  useDocumentTitle('React 复健工作台 · 从 Vue 到 React')

  const stats = useMemo<TaskStats>(() => {
    const done = tasks.filter((task) => task.done).length
    return {
      total: tasks.length,
      done,
      active: tasks.length - done,
      percent: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
    }
  }, [tasks])

  const counts: Record<Filter, number> = {
    all: tasks.length,
    active: stats.active,
    done: stats.done,
  }

  /**
   * 派生数据：不额外存一份 filteredTasks。
   * 只要 tasks / filter / 搜索词变化，就重新算一次，永远不会出现两份状态不同步。
   */
  const visibleTasks = useMemo(() => {
    const keyword = deferredSearch.trim().toLowerCase()

    return tasks
      .filter((task) => {
        const matchesFilter =
          filter === 'all' ||
          (filter === 'active' ? !task.done : task.done)
        const matchesSearch =
          keyword.length === 0 ||
          task.title.toLowerCase().includes(keyword) ||
          task.category.toLowerCase().includes(keyword)

        return matchesFilter && matchesSearch
      })
      .sort(
        (a, b) =>
          Number(a.done) - Number(b.done) || b.createdAt - a.createdAt,
      )
  }, [tasks, filter, deferredSearch])

  // 传给 memo(TaskItem) 的回调必须保持引用稳定，否则浅比较会失败。
  const handleToggle = useCallback(
    (id: string) => dispatch({ type: 'toggle', id }),
    [dispatch],
  )

  const handleRemove = useCallback(
    (id: string) => dispatch({ type: 'remove', id }),
    [dispatch],
  )

  const handleAdd = useCallback(
    (title: string, category: Category) =>
      dispatch({ type: 'add', title, category }),
    [dispatch],
  )

  const handleClearDone = useCallback(() => {
    dispatch({ type: 'clearDone' })
  }, [dispatch])

  const handleResetFilters = useCallback(() => {
    setFilter('all')
    setSearch('')
  }, [])

  function handleResetTasks() {
    if (window.confirm('恢复成示例任务？当前清单会被覆盖。')) {
      dispatch({ type: 'reset' })
    }
  }

  return (
    <>
      <Hero stats={stats} onOpenGuide={onOpenGuide} />

      <div className="board-layout">
        <div className="board-main">
          <section className="stats-grid" aria-label="任务概览">
            <article className="stat-card">
              <span className="stat-card__icon stat-card__icon--slate">
                <ListIcon width={18} height={18} />
              </span>
              <div>
                <span className="stat-card__label">全部任务</span>
                <strong className="stat-card__value">{stats.total}</strong>
              </div>
              <p className="stat-card__note">持久化在本地</p>
            </article>

            <article className="stat-card">
              <span className="stat-card__icon stat-card__icon--green">
                <CircleCheckIcon width={18} height={18} />
              </span>
              <div>
                <span className="stat-card__label">已完成</span>
                <strong className="stat-card__value">{stats.done}</strong>
              </div>
              <p className="stat-card__note">完成一个，少一个</p>
            </article>

            <article className="stat-card">
              <span className="stat-card__icon stat-card__icon--amber">
                <TargetIcon width={18} height={18} />
              </span>
              <div>
                <span className="stat-card__label">进行中</span>
                <strong className="stat-card__value">{stats.active}</strong>
              </div>
              <p className="stat-card__note">聚焦下一小步</p>
            </article>

            <article className="stat-card">
              <span className="stat-card__icon stat-card__icon--cyan">
                <CompassIcon width={18} height={18} />
              </span>
              <div>
                <span className="stat-card__label">完成率</span>
                <strong className="stat-card__value">{stats.percent}%</strong>
              </div>
              <p className="stat-card__note">由数据自动派生</p>
            </article>
          </section>

          <section className="panel task-panel" aria-labelledby="task-panel-title">
            <header className="panel-head">
              <div>
                <p className="section-kicker">TODAY&apos;S QUEUE</p>
                <h2 id="task-panel-title">复健清单</h2>
              </div>
              <span className="panel-count">
                <span className="panel-count__dot" />
                {stats.active} 项待完成
              </span>
            </header>

            <TaskForm onAdd={handleAdd} />

            <TaskToolbar
              filter={filter}
              onFilterChange={setFilter}
              search={search}
              onSearchChange={setSearch}
              counts={counts}
              canClearDone={stats.done > 0}
              onClearDone={handleClearDone}
            />

            <TaskList
              tasks={visibleTasks}
              hasAnyTasks={tasks.length > 0}
              filter={filter}
              query={deferredSearch}
              onToggle={handleToggle}
              onRemove={handleRemove}
              onResetFilters={handleResetFilters}
            />

            <footer className="task-panel__foot">
              <p>
                共 {tasks.length} 项
                <span aria-hidden="true"> · </span>
                新增 / 勾选 / 删除都会触发一次不可变更新
              </p>
              <button
                type="button"
                className="text-button text-button--muted"
                onClick={handleResetTasks}
              >
                <RotateIcon width={14} height={14} />
                恢复示例
              </button>
            </footer>
          </section>
        </div>

        <aside className="board-side">
          <DailyTip />

          <section className="side-card model-card">
            <div className="side-card__head">
              <span className="side-card__icon side-card__icon--cyan">
                <BookIcon width={17} height={17} />
              </span>
              <span className="side-card__kicker">心智模型</span>
            </div>
            <p className="model-formula">
              UI <span>=</span> f(<em>state</em>)
            </p>
            <p className="model-copy">
              Vue 追踪“什么变了”；React 重新执行函数，算出“现在该长什么样”。
              你描述结果，不描述过程。
            </p>
            <button
              type="button"
              className="text-button model-link"
              onClick={onOpenGuide}
            >
              展开概念地图
              <ArrowRightIcon width={14} height={14} />
            </button>
          </section>

          <section className="side-card mapping-card">
            <div className="side-card__head">
              <span className="side-card__icon side-card__icon--violet">
                <CompassIcon width={17} height={17} />
              </span>
              <span className="side-card__kicker">Vue → React 速记</span>
            </div>
            <ul className="mapping-list">
              <li>
                <code>ref()</code>
                <span>useState()</span>
              </li>
              <li>
                <code>watchEffect</code>
                <span>useEffect()</span>
              </li>
              <li>
                <code>computed</code>
                <span>直接计算 / useMemo</span>
              </li>
              <li>
                <code>provide/inject</code>
                <span>Context</span>
              </li>
              <li>
                <code>v-if</code>
                <span>三元 / &&</span>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </>
  )
}
