import type { Filter, Task } from '../types'
import { TaskItem } from './TaskItem'
import { ArrowRightIcon, ListIcon, SearchIcon } from './icons'

interface TaskListProps {
  tasks: Task[]
  hasAnyTasks: boolean
  filter: Filter
  query: string
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onResetFilters: () => void
}

export function TaskList({
  tasks,
  hasAnyTasks,
  filter,
  query,
  onToggle,
  onRemove,
  onResetFilters,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">
          {hasAnyTasks ? (
            <SearchIcon width={25} height={25} />
          ) : (
            <ListIcon width={25} height={25} />
          )}
        </span>
        <h3>{hasAnyTasks ? '没有找到匹配的任务' : '清单还是空的'}</h3>
        <p>
          {hasAnyTasks
            ? '换一个关键词，或者把筛选器切回「全部」。'
            : '从一个小小的练习开始，比收藏十篇教程更有效。'}
        </p>
        {hasAnyTasks ? (
          <button type="button" className="text-button" onClick={onResetFilters}>
            清空筛选条件
            <ArrowRightIcon width={14} height={14} />
          </button>
        ) : (
          <a className="text-button" href="#new-task">
            去添加第一个任务
            <ArrowRightIcon width={14} height={14} />
          </a>
        )}
      </div>
    )
  }

  return (
    <>
      <p className="sr-only" aria-live="polite">
        当前显示 {tasks.length} 项任务
        {filter !== 'all' ? '，已应用筛选' : ''}
        {query ? '，已应用搜索' : ''}
      </p>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </>
  )
}
