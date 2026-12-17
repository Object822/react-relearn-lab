import type { TabId } from '../types'
import { useTheme } from '../context/theme'
import {
  AtomIcon,
  BookIcon,
  CodeIcon,
  ListIcon,
  MoonIcon,
  SunIcon,
} from './icons'

interface HeaderProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
}

const TABS = [
  { id: 'board', label: '任务板', icon: ListIcon },
  { id: 'guide', label: '概念地图', icon: BookIcon },
  { id: 'cheatsheet', label: '对照手册', icon: CodeIcon },
] as const

export function Header({ activeTab, onTabChange }: HeaderProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onTabChange('board')}
          aria-label="回到 React 复健工作台首页"
        >
          <span className="brand-mark">
            <AtomIcon width={23} height={23} />
          </span>
          <span className="brand-copy">
            <strong>RELEARN</strong>
            <span>React 复健工作台</span>
          </span>
        </button>

        <nav className="main-nav" aria-label="主导航">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab${isActive ? ' is-active' : ''}`}
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon width={16} height={16} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="header-actions">
          <span className="migration-badge">
            <span className="migration-badge__vue">V</span>
            <span className="migration-badge__arrow">→</span>
            <span className="migration-badge__react">R</span>
            <span className="migration-badge__text">Vue 开发者</span>
          </span>

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={isDark ? '切换到浅色主题' : '切换到深色主题'}
            title={isDark ? '切换到浅色主题' : '切换到深色主题'}
          >
            <span className={`theme-toggle__icon${isDark ? ' is-dark' : ''}`}>
              {isDark ? (
                <MoonIcon width={17} height={17} />
              ) : (
                <SunIcon width={17} height={17} />
              )}
            </span>
            <span className="theme-toggle__label">
              {isDark ? '深夜模式' : '日间模式'}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
