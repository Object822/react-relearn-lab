import type { Filter } from '../types'
import { CheckCheckIcon, SearchIcon, XIcon } from './icons'

interface TaskToolbarProps {
  filter: Filter
  onFilterChange: (filter: Filter) => void
  search: string
  onSearchChange: (value: string) => void
  counts: Record<Filter, number>
  canClearDone: boolean
  onClearDone: () => void
}

const FILTER_LABELS: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '进行中' },
  { value: 'done', label: '已完成' },
]

export function TaskToolbar({
  filter,
  onFilterChange,
  search,
  onSearchChange,
  counts,
  canClearDone,
  onClearDone,
}: TaskToolbarProps) {
  return (
    <div className="task-toolbar">
      <div className="filter-tabs" role="group" aria-label="筛选任务">
        {FILTER_LABELS.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`filter-tab${filter === item.value ? ' is-active' : ''}`}
            aria-pressed={filter === item.value}
            onClick={() => onFilterChange(item.value)}
          >
            {item.label}
            <span>{counts[item.value]}</span>
          </button>
        ))}
      </div>

      <div className="toolbar-actions">
        <div className="search-field">
          <SearchIcon width={15} height={15} />
          <label className="sr-only" htmlFor="task-search">
            搜索任务
          </label>
          <input
            id="task-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="搜索任务或分类…"
          />
          {search && (
            <button
              type="button"
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="清空搜索"
            >
              <XIcon width={13} height={13} />
            </button>
          )}
        </div>

        <button
          type="button"
          className="text-button"
          onClick={onClearDone}
          disabled={!canClearDone}
        >
          <CheckCheckIcon width={15} height={15} />
          清除已完成
        </button>
      </div>
    </div>
  )
}
