import { useMemo, useState } from 'react'
import { CodeBlock } from '../components/CodeBlock'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  COMPARISON_GROUPS,
  comparisons,
} from '../data/cheatsheet'
import type { ComparisonGroup } from '../data/cheatsheet'
import {
  ArrowRightIcon,
  BookIcon,
  CodeIcon,
  LayersIcon,
  SparklesIcon,
} from '../components/icons'

const GROUP_DESCRIPTIONS: Record<ComparisonGroup, string> = {
  全部: '从模板语法到工程架构，按需跳读。',
  模板: 'JSX 不是模板语言，它更接近“返回 UI 的 JavaScript”。',
  状态: '从 ref / reactive 切换到 state + 不可变更新。',
  副作用: 'Effect 同步外部系统，而不是机械地替换生命周期。',
  架构: 'React 核心很薄，路由和状态库都是可选项。',
}

export default function CheatsheetView() {
  const [group, setGroup] = useState<ComparisonGroup>('全部')
  useDocumentTitle('Vue ↔ React 对照手册 · 复健工作台')

  const filtered = useMemo(
    () =>
      group === '全部'
        ? comparisons
        : comparisons.filter((item) => item.group === group),
    [group],
  )

  return (
    <div className="learn-page cheatsheet-page">
      <header className="cheat-hero">
        <div className="cheat-hero__copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            CHEAT SHEET · {comparisons.length} 组对照
          </p>
          <h1>
            把 Vue 的肌肉记忆，
            <br />
            <span className="hero-highlight">翻译成 React。</span>
          </h1>
          <p>
            左边是你已经会的，右边是等价写法。先建立映射，再理解差异，
            最后忘掉映射——那时你就真的会 React 了。
          </p>
          <div className="cheat-hero__tags">
            <span>
              <CodeIcon width={15} height={15} />
              Vue 3 &lt;script setup&gt;
            </span>
            <span>
              <LayersIcon width={15} height={15} />
              React 19 + TypeScript
            </span>
            <span>
              <SparklesIcon width={15} height={15} />
              每段都可复制
            </span>
          </div>
        </div>

        <div className="cheat-hero__note">
          <span className="cheat-hero__note-label">迁移心法</span>
          <blockquote>
            “不要问这段 Vue 代码在 React 里怎么写；
            <br />
            先问它对应的是 state、渲染，还是副作用。”
          </blockquote>
          <div className="cheat-hero__note-foot">
            <BookIcon width={15} height={15} />
            先分类，再翻译
          </div>
        </div>
      </header>

      <section className="cheat-toolbar" aria-label="对照手册筛选">
        <div className="filter-tabs" role="group" aria-label="按主题筛选">
          {COMPARISON_GROUPS.map((item) => {
            const count =
              item === '全部'
                ? comparisons.length
                : comparisons.filter((entry) => entry.group === item).length

            return (
              <button
                key={item}
                type="button"
                className={`filter-tab${group === item ? ' is-active' : ''}`}
                aria-pressed={group === item}
                onClick={() => setGroup(item)}
              >
                {item}
                <span>{count}</span>
              </button>
            )
          })}
        </div>
        <p>{GROUP_DESCRIPTIONS[group]}</p>
      </section>

      <div className="cheat-grid">
        {filtered.map((item, index) => (
          <article className="cheat-card" key={item.id}>
            <header className="cheat-card__head">
              <span className="cheat-card__index">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="cheat-card__title">
                <div>
                  <h2>{item.title}</h2>
                  <span className="cheat-card__group">{item.group}</span>
                </div>
                <p>{item.note}</p>
              </div>
            </header>

            <div className="cheat-card__codes">
              <CodeBlock
                language="vue"
                title="Vue 3"
                code={item.vue}
              />
              <CodeBlock
                language="tsx"
                title="React 19"
                code={item.react}
              />
            </div>
          </article>
        ))}
      </div>

      <section className="migration-principles">
        <header>
          <span className="section-kicker">BEFORE YOU GO</span>
          <h2>真正迁移时，记住这三件事</h2>
        </header>

        <div className="principle-grid">
          <article>
            <span>01</span>
            <h3>状态放低，不要放大</h3>
            <p>
              state 放在真正需要它的组件里。能由 props / state
              算出来的值，不要再存一份。
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>先事件，后 Effect</h3>
            <p>
              用户操作能在事件处理函数里完成，就不要绕进 useEffect。
              Effect 只留给外部系统同步。
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>引用要变，数据要平</h3>
            <p>
              React 用引用判断变化。保持数据扁平，更新时创建新对象，
              比研究各种“强制刷新”技巧有用得多。
            </p>
          </article>
        </div>

        <a
          className="button button--primary"
          href="https://react.dev/learn"
          target="_blank"
          rel="noreferrer"
        >
          带着问题去读官方文档
          <ArrowRightIcon width={17} height={17} />
        </a>
      </section>
    </div>
  )
}
