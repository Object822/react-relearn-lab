import type { ReactNode } from 'react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { CodeBlock } from '../components/CodeBlock'
import {
  ArrowRightIcon,
  BookIcon,
  CheckIcon,
  CodeIcon,
  CompassIcon,
  LayersIcon,
  SparklesIcon,
  TargetIcon,
} from '../components/icons'

const TOC_ITEMS = [
  { id: 'render-model', index: '01', label: '渲染模型' },
  { id: 'function-render', index: '02', label: '函数与 Hooks' },
  { id: 'immutable-state', index: '03', label: '不可变状态' },
  { id: 'jsx-expression', index: '04', label: 'JSX 表达式' },
  { id: 'effects', index: '05', label: '副作用' },
  { id: 'composition', index: '06', label: '通信与性能' },
  { id: 'practice', index: '07', label: '下一步练习' },
]

function Callout({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <aside className="callout">
      <span className="callout__icon">
        <CompassIcon width={17} height={17} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </aside>
  )
}

function SectionHeading({
  index,
  title,
  kicker,
}: {
  index: string
  title: string
  kicker: string
}) {
  return (
    <header className="section-heading">
      <span className="section-heading__index">{index}</span>
      <div>
        <span className="section-heading__kicker">{kicker}</span>
        <h2>{title}</h2>
      </div>
    </header>
  )
}

export default function GuideView() {
  useDocumentTitle('概念地图 · React 复健工作台')

  return (
    <div className="learn-page">
      <header className="learn-hero">
        <div className="learn-hero__copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            MENTAL MODEL · 约 15 分钟
          </p>
          <h1>
            React 不是 Vue 的
            <br />
            <span className="hero-highlight">另一种写法。</span>
          </h1>
          <p>
            你熟悉的响应式、模板、生命周期，在 React 里都有对应物，但底层模型不同。
            这一页不堆 API，只帮你把最容易拧巴的六个概念重新排好。
          </p>
          <div className="learn-hero__meta">
            <span>
              <BookIcon width={15} height={15} />
              7 个主题
            </span>
            <span>
              <CodeIcon width={15} height={15} />
              6 段示例
            </span>
            <span>
              <SparklesIcon width={15} height={15} />
              零基础可读
            </span>
          </div>
        </div>

        <div className="learn-hero__card">
          <span className="learn-hero__card-label">这一页最重要的公式</span>
          <div className="formula-large">
            UI <span>=</span> f(<em>state</em>)
          </div>
          <p>
            你不再命令浏览器“把这里改成红色”；你只描述在当前 state
            下，界面应该是什么样。
          </p>
          <div className="learn-hero__card-foot">
            <span className="status-dot" />
            当前页面由 React.lazy 懒加载
          </div>
        </div>
      </header>

      <div className="learn-layout">
        <aside className="learn-aside">
          <nav className="toc" aria-label="本页目录">
            <span className="toc__title">本页目录</span>
            {TOC_ITEMS.map((item) => (
              <a key={item.id} href={`#${item.id}`}>
                <span>{item.index}</span>
                {item.label}
              </a>
            ))}
            <div className="toc__foot">
              <LayersIcon width={15} height={15} />
              <span>
                建议配合左侧
                <br />
                「对照手册」一起看
              </span>
            </div>
          </nav>
        </aside>

        <article className="prose">
          <section className="prose-section" id="render-model">
            <SectionHeading
              index="01"
              kicker="THE CORE"
              title="React 的核心只有一句话"
            />
            <p className="prose-lead">
              组件是函数，state 是输入，返回的 JSX 是输出。状态变化时，React
              重新调用组件函数，拿到新的输出，再尽量少地更新 DOM。
            </p>

            <CodeBlock
              title="一个最小但完整的 React 组件"
              code={`
function Counter() {
  const [count, setCount] = useState(0)

  return (
    <button onClick={() => setCount((current) => current + 1)}>
      点了 {count} 次
    </button>
  )
}
`}
            />

            <p>
              你写的不是“点击后把文字改成 1”，而是“当 count 是 1
              时，按钮长这样”。React 负责把两次 JSX 的差异同步到真实 DOM。
              这也是为什么 React 代码里很少有直接的 DOM 操作。
            </p>

            <Callout title="用 Vue 的直觉翻译">
              Vue 的响应式系统知道谁依赖了哪个 ref；React
              不做细粒度依赖追踪，它直接重新执行整个组件函数。所以
              <strong>把状态放在正确的组件里</strong>
              比“怎么通知更新”更重要。
            </Callout>
          </section>

          <section className="prose-section" id="function-render">
            <SectionHeading
              index="02"
              kicker="RENDER & HOOKS"
              title="每次渲染，都是一次函数调用"
            />
            <p>
              这是从 Vue 转过来最需要重置的直觉。Vue 的 <code>setup</code>{' '}
              通常只执行一次；React 的函数组件会在每次渲染时重新执行。函数里的普通变量会被重新创建，
              只有 <code>useState</code> 这类 Hook 保存的值能跨渲染保留。
            </p>

            <div className="rules-grid">
              <div className="rule-card">
                <span>规则 01</span>
                <strong>只在顶层调用 Hook</strong>
                <p>不能写进 if、循环、嵌套函数或提前 return 的后面。</p>
              </div>
              <div className="rule-card">
                <span>规则 02</span>
                <strong>顺序必须每次一致</strong>
                <p>React 依靠调用顺序，把每次渲染的 state 对号入座。</p>
              </div>
              <div className="rule-card">
                <span>规则 03</span>
                <strong>函数组件必须返回 UI</strong>
                <p>返回 JSX、null；不要靠修改外部变量驱动界面。</p>
              </div>
            </div>

            <CodeBlock
              title="为什么不能条件调用 Hook"
              code={`
// ❌ 错误：两次渲染的 Hook 顺序可能不同
if (isLoggedIn) {
  const [user, setUser] = useState(null)
}

// ✅ 正确：Hook 永远在顶层，条件只决定返回什么
const [user, setUser] = useState(null)

if (!isLoggedIn) {
  return <Login />
}

return <Profile user={user} />
`}
            />

            <Callout title="普通变量不是响应式数据">
              在组件函数里写 <code>let total = 0</code>，每次渲染都会重置。
              需要触发 UI 更新就放进 state；能从 state
              算出来的，就直接算，不要多存一份。
            </Callout>
          </section>

          <section className="prose-section" id="immutable-state">
            <SectionHeading
              index="03"
              kicker="STATE"
              title="状态更新，要返回新的引用"
            />
            <p>
              React 用 <code>Object.is</code> 做浅比较。你直接{' '}
              <code>tasks.push()</code>，数组还是同一个引用，React
              会认为什么都没变。正确做法是返回新数组、新对象，再把任务列表交给{' '}
              <code>.map()</code> 渲染。
            </p>

            <CodeBlock
              title="任务列表的增删改，都可以返回新引用"
              code={`
// 新增：展开旧数组，把新任务放到最前面
setTasks((tasks) => [
  { id: crypto.randomUUID(), title: '新任务', done: false },
  ...tasks,
])

// 修改：命中的任务返回新对象，其余保持原引用
setTasks((tasks) =>
  tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  ),
)

// 删除：filter 出一个新数组
setTasks((tasks) => tasks.filter((task) => task.id !== id))
`}
            />

            <div className="state-note-grid">
              <div>
                <span className="mini-label">为什么用函数式更新</span>
                <p>
                  <code>setTasks((tasks) =&gt; ...)</code>{' '}
                  总能拿到最新快照，适合连续更新。直接引用外层{' '}
                  <code>tasks</code> 可能拿到旧值。
                </p>
              </div>
              <div>
                <span className="mini-label">什么时候用 useReducer</span>
                <p>
                  当一个状态有多种动作、更新逻辑开始变长，就把 reducer
                  放到组件外。本项目的任务板就是这么做的。
                </p>
              </div>
            </div>

            <Callout title="别把 state 当 Vue 的 data 用">
              Vue 的 <code>reactive</code> 能深度追踪嵌套修改；React
              不会。每层对象都要返回新引用。把 state 设计得尽量扁平，是最省心的做法。
            </Callout>
          </section>

          <section className="prose-section" id="jsx-expression">
            <SectionHeading
              index="04"
              kicker="JSX"
              title="JSX 是表达式，不是模板语法"
            />
            <p>
              JSX 最终会被编译成创建元素的函数调用（旧版是{' '}
              <code>React.createElement</code>，现代 JSX transform 使用 jsx
              runtime）。花括号里可以放任何表达式：三元、逻辑与、数组{' '}
              <code>.map()</code>、函数调用。条件渲染和列表渲染都没有指令，只有
              JavaScript。
            </p>

            <CodeBlock
              title="条件、列表、样式、事件"
              code={`
const visibleTasks = tasks.filter((task) => !task.done)

return (
  <ul className="task-list">
    {visibleTasks.map((task) => (
      <li
        key={task.id}
        className={task.done ? 'task is-done' : 'task'}
        onClick={() => onSelect(task.id)}
      >
        {task.title}
        {task.done && <span className="tag">已完成</span>}
      </li>
    ))}
  </ul>
)
`}
            />

            <div className="table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Vue 模板</th>
                    <th>React JSX</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <code>v-if=&quot;ok&quot;</code>
                    </td>
                    <td>
                      <code>{'{ok && <View />}'}</code>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code>v-for=&quot;item in list&quot;</code>
                    </td>
                    <td>
                      <code>{'{list.map(item => ...)}'}</code>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code>:class=&quot;active&quot;</code>
                    </td>
                    <td>
                      <code>className=&#123;...&#125;</code>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code>@click=&quot;fn&quot;</code>
                    </td>
                    <td>
                      <code>onClick=&#123;fn&#125;</code>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <code>v-model=&quot;value&quot;</code>
                    </td>
                    <td>
                      受控组件：<code>value</code> + <code>onChange</code>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <Callout title="key 不是给浏览器看的">
              列表里的 <code>key</code> 帮 React 判断“这一项还是不是同一项”。
              用稳定 ID，不要用数组下标，否则排序、删除时容易复用错组件状态。
            </Callout>
          </section>

          <section className="prose-section" id="effects">
            <SectionHeading
              index="05"
              kicker="EFFECTS"
              title="useEffect 同步的是外部系统"
            />
            <p>
              不要把它当成 <code>mounted</code> / <code>updated</code> /{' '}
              <code>beforeUnmount</code> 的拼装版。更准确的理解是：
              <strong>把某个外部系统和当前 state 保持同步</strong>。
              外部系统包括请求、订阅、定时器、localStorage、真实 DOM。
            </p>

            <CodeBlock
              title="带清理函数的请求"
              code={`
useEffect(() => {
  const controller = new AbortController()

  fetch('/api/tips', { signal: controller.signal })
    .then((response) => response.json())
    .then((data) => setTip(data))
    .catch((error) => {
      if (error.name !== 'AbortError') setError('加载失败')
    })

  return () => controller.abort()
}, [])
`}
            />

            <div className="effect-grid">
              <div>
                <span className="mini-label">依赖数组</span>
                <p>
                  空数组表示“只在挂载时执行”；有依赖时，依赖变化后先执行上一次的清理，
                  再执行新的 Effect。
                </p>
              </div>
              <div>
                <span className="mini-label">StrictMode</span>
                <p>
                  开发环境会故意执行两次 Effect，用来暴露没有清理的副作用。生产环境不会。
                  不要靠 ref 去“骗过”它。
                </p>
              </div>
              <div>
                <span className="mini-label">能算就别用 Effect</span>
                <p>
                  从 props / state 能直接算出来的值，不要先存 state 再同步。直接在渲染时算。
                </p>
              </div>
              <div>
                <span className="mini-label">清理函数</span>
                <p>
                  取消请求、清定时器、取消订阅、移除事件监听。组件卸载和依赖变化前都会执行。
                </p>
              </div>
            </div>

            <Callout title="什么时候不需要 useEffect">
              点击按钮保存、提交表单、打开弹窗，这些都应该在事件处理函数里完成。
              Effect 只为“渲染之后仍需要和外部世界同步”的事情服务。
            </Callout>
          </section>

          <section className="prose-section" id="composition">
            <SectionHeading
              index="06"
              kicker="COMPOSITION"
              title="数据向下，事件向上"
            />
            <p>
              React 没有 <code>props</code> 之外的隐式组件通信。父组件把数据和回调传下去，
              子组件只负责展示和触发事件。跨多层共享主题、登录态时，再用 Context。
            </p>

            <CodeBlock
              title="本项目的组件通信"
              code={`
// 父组件持有状态
<TaskForm onAdd={handleAdd} />

<TaskList
  tasks={visibleTasks}
  onToggle={handleToggle}
  onRemove={handleRemove}
/>

// 子组件只接收数据、调用回调
<li>
  <input checked={task.done} onChange={() => onToggle(task.id)} />
  {task.title}
</li>
`}
            />

            <div className="performance-stack">
              <div className="performance-stack__head">
                <TargetIcon width={17} height={17} />
                <strong>性能优化，按这个顺序来</strong>
              </div>
              <ol>
                <li>
                  <span>01</span>
                  先把 state 放到真正需要它的组件里，避免大范围重渲染。
                </li>
                <li>
                  <span>02</span>
                  用 <code>useMemo</code> 缓存真的昂贵的计算，不是所有变量。
                </li>
                <li>
                  <span>03</span>
                  用 <code>useCallback</code> 稳定传给 <code>memo</code>{' '}
                  组件的回调，否则浅比较失效。
                </li>
                <li>
                  <span>04</span>
                  先测量，再优化。默认加一堆 memo，往往只会增加复杂度。
                </li>
              </ol>
            </div>

            <Callout title="Context 不是状态库">
              Context 解决的是“跨层级传值”，不是“频繁更新的大对象”。
              把整个任务列表塞进 Context，每次输入都可能导致大范围重渲染。
              本项目的主题用 Context，任务数据仍然留在页面顶层。
            </Callout>
          </section>

          <section className="prose-section" id="practice">
            <SectionHeading
              index="07"
              kicker="YOUR TURN"
              title="接下来，动手改三处"
            />
            <p>
              看代码只能建立“我见过”的错觉。下面三个练习都基于当前项目，
              改完再跑一遍，才算真正过关。
            </p>

            <div className="exercise-list">
              <article>
                <span className="exercise-list__num">01</span>
                <div>
                  <h3>加一个截止日期</h3>
                  <p>
                    给 <code>Task</code> 加 <code>dueDate?: string</code>，
                    在表单里加日期输入，列表里显示“今天 / 已逾期”。想想它应该是 state
                    还是派生值。
                  </p>
                  <span className="exercise-list__hint">
                    练习：类型、受控表单、日期派生
                  </span>
                </div>
              </article>

              <article>
                <span className="exercise-list__num">02</span>
                <div>
                  <h3>加一个撤销删除</h3>
                  <p>
                    删除后显示 5 秒提示，可以撤销。用 <code>useRef</code>{' '}
                    保存定时器，用清理函数取消它，避免内存泄漏。
                  </p>
                  <span className="exercise-list__hint">
                    练习：useRef、Effect 清理、时间窗口
                  </span>
                </div>
              </article>

              <article>
                <span className="exercise-list__num">03</span>
                <div>
                  <h3>换成真实接口</h3>
                  <p>
                    把 <code>useDailyTip</code> 里的 setTimeout 换成一个真实请求，
                    补上错误重试和请求竞态处理。不要用 <code>async</code> 直接传给{' '}
                    <code>useEffect</code>。
                  </p>
                  <span className="exercise-list__hint">
                    练习：异步 Effect、AbortController、错误态
                  </span>
                </div>
              </article>
            </div>

            <div className="next-actions">
              <a
                className="button button--primary"
                href="https://react.dev/learn"
                target="_blank"
                rel="noreferrer"
              >
                打开 React 官方教程
                <ArrowRightIcon width={17} height={17} />
              </a>
              <a
                className="button button--ghost"
                href="https://cn.vuejs.org/guide/extras/reactivity-in-depth.html"
                target="_blank"
                rel="noreferrer"
              >
                <CheckIcon width={16} height={16} />
                对照 Vue 响应式原理
              </a>
            </div>
          </section>
        </article>
      </div>
    </div>
  )
}
