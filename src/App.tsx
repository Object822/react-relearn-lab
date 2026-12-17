import { lazy, Suspense, useEffect, useState } from 'react'
import type { TabId } from './types'
import { ThemeProvider } from './context/ThemeContext'
import { Header } from './components/Header'
import { BoardView } from './views/BoardView'
import { AtomIcon } from './components/icons'
import './App.css'

const GuideView = lazy(() => import('./views/GuideView'))
const CheatsheetView = lazy(() => import('./views/CheatsheetView'))

function ViewLoading({ label }: { label: string }) {
  return (
    <div className="view-loading" role="status" aria-live="polite">
      <span className="view-loading__mark">
        <AtomIcon width={30} height={30} />
      </span>
      <p>{label}</p>
      <div className="view-loading__bar" aria-hidden="true">
        <span />
      </div>
    </div>
  )
}

function AppShell() {
  const [tab, setTab] = useState<TabId>('board')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [tab])

  return (
    <div className="app">
      <div className="ambient" aria-hidden="true">
        <span className="ambient__orb ambient__orb--cyan" />
        <span className="ambient__orb ambient__orb--warm" />
        <span className="ambient__grid" />
      </div>

      <Header activeTab={tab} onTabChange={setTab} />

      <main className="page-shell">
        {tab === 'board' && (
          <BoardView onOpenGuide={() => setTab('guide')} />
        )}

        {tab === 'guide' && (
          <Suspense fallback={<ViewLoading label="概念地图加载中…" />}>
            <GuideView />
          </Suspense>
        )}

        {tab === 'cheatsheet' && (
          <Suspense fallback={<ViewLoading label="对照手册加载中…" />}>
            <CheatsheetView />
          </Suspense>
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <span className="footer-mark">
              <AtomIcon width={17} height={17} />
            </span>
            <p>
              <strong>React 复健工作台</strong>
              <span>为 Vue 开发者准备的 React 重启计划</span>
            </p>
          </div>

          <div className="site-footer__meta">
            <span>React 19</span>
            <span>Vite 8</span>
            <span>TypeScript 7</span>
          </div>

          <div className="site-footer__links">
            <a href="https://react.dev/learn" target="_blank" rel="noreferrer">
              React 文档
            </a>
            <a href="https://cn.vuejs.org/" target="_blank" rel="noreferrer">
              Vue 文档
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  )
}
