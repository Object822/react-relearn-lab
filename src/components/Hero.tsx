import type { CSSProperties } from 'react'
import type { TaskStats } from '../types'
import {
  ArrowRightIcon,
  BookIcon,
  CheckIcon,
  SparklesIcon,
} from './icons'

interface HeroProps {
  stats: TaskStats
  onOpenGuide: () => void
}

export function Hero({ stats, onOpenGuide }: HeroProps) {
  const progressStyle = {
    '--progress': `${stats.percent * 3.6}deg`,
  } as CSSProperties

  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="eyebrow-dot" />
          VUE → REACT · 复健计划
        </p>

        <h1>
          从 Vue 到 React，
          <br />
          先找回<span className="hero-highlight">手感</span>。
        </h1>

        <p className="hero-lead">
          这不是又一个 Todo Demo。任务板只是外壳，里面藏着
          <code>state</code>、<code>effect</code>、<code>context</code>
          和自定义 Hook 的完整路径。先跑起来，再逐层拆开。
        </p>

        <div className="hero-actions">
          <a className="button button--primary" href="#new-task">
            添加第一个练习
            <ArrowRightIcon width={17} height={17} />
          </a>
          <button
            type="button"
            className="button button--ghost"
            onClick={onOpenGuide}
          >
            <BookIcon width={17} height={17} />
            先读概念地图
          </button>
        </div>

        <ul className="hero-points" aria-label="项目特点">
          <li>
            <CheckIcon width={14} height={14} />
            纯函数组件
          </li>
          <li>
            <CheckIcon width={14} height={14} />
            零额外运行时
          </li>
          <li>
            <CheckIcon width={14} height={14} />
            逐行可读
          </li>
        </ul>
      </div>

      <aside className="hero-progress" aria-label="复健进度">
        <div className="progress-card">
          <div className="progress-card__head">
            <div>
              <span className="progress-kicker">RELEARN PROGRESS</span>
              <h2>你的复健进度</h2>
            </div>
            <span className="sparkle-badge">
              <SparklesIcon width={16} height={16} />
            </span>
          </div>

          <div className="progress-body">
            <div
              className="progress-ring"
              style={progressStyle}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stats.percent}
              aria-label={`已完成 ${stats.percent}%`}
            >
              <div className="progress-ring__inner">
                <strong>{stats.percent}%</strong>
                <span>完成度</span>
              </div>
            </div>

            <div className="progress-detail">
              <p>
                已完成 <strong>{stats.done}</strong> / {stats.total} 个知识点
              </p>
              <div className="progress-track" aria-hidden="true">
                <span style={{ width: `${stats.percent}%` }} />
              </div>
              <span className="progress-hint">
                {stats.active > 0
                  ? `还剩 ${stats.active} 个练习，慢慢来。`
                  : '清单已清空，给自己加一个新挑战。'}
              </span>
            </div>
          </div>

          <div className="progress-card__foot">
            <code>UI = f(state)</code>
            <span>数字由左侧任务实时派生</span>
          </div>
        </div>
      </aside>
    </section>
  )
}
