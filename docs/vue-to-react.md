# 从 Vue 到 React：给熟手的迁移笔记

> 配套项目：`react-relearn-lab`  
> 目标不是让你多背几个 API，而是把“Vue 的直觉”改写成“React 的直觉”。

你已经会组件化、会拆分、会做表单和请求。缺的不是工程能力，而是 React 的运行时模型。  
这份笔记按“先校准模型，再对照写法，最后落到工程”的顺序展开。

---

## 0. 先把三个误解放下

### 误解一：React 是“更复杂的 Vue”

React 的核心比 Vue 更薄：它只负责“根据 state 计算 UI，并高效更新 DOM”。  
路由、状态管理、表单库、CSS 方案都不在核心包里。

这不是缺点，而是设计选择：**核心小，组合自由，但需要你自己做技术选型。**

### 误解二：Hooks 是 Composition API 的改名

它们都在解决“逻辑复用”，但运行方式不同：

- Vue 的 `setup` 通常只执行一次，响应式依赖被 Proxy 追踪。
- React 的函数组件**每次渲染都重新执行**，Hooks 依靠调用顺序保存状态。

所以 React 里不能条件调用 Hook，也不能把普通变量当响应式数据。

### 误解三：`useEffect` 是 `mounted` / `updated` / `unmounted` 的拼装

更准确的定义：

> `useEffect` 用来让某个外部系统和当前 state 保持同步。

外部系统包括网络请求、订阅、定时器、`localStorage`、真实 DOM、第三方地图 / 图表实例。  
点击保存、提交表单这类“由事件直接触发”的行为，不应该绕进 Effect。

---

## 1. 一个公式：UI = f(state)

React 组件本质上是一个函数：

```tsx
function Greeting({ name }: { name: string }) {
  return <h1>你好，{name}</h1>
}
```

给定相同的 props / state，它返回相同的 UI 描述。  
state 变化时，React 重新调用函数，拿到新的 UI 描述，再和上一次比较，最后只把差异提交到 DOM。

```text
事件 / 请求 / 定时器
        │
        ▼
   setState(...)
        │
        ▼
 React 重新执行组件函数  ← render 阶段（纯计算）
        │
        ▼
   比较新旧元素树       ← reconciliation
        │
        ▼
   提交最小 DOM 变更     ← commit 阶段
```

### 和 Vue 的关键差异

Vue 的响应式系统知道“谁依赖了哪个值”，可以精确通知；React 不追踪依赖，它直接重新执行组件函数。

这带来两个直接后果：

1. **组件划分和 state 位置很重要**。state 放得太高，变化时重渲染范围就大。
2. **不要在渲染过程中做副作用**。函数可能被执行多次，渲染必须是纯的。

### state 是快照

```tsx
function Counter() {
  const [count, setCount] = useState(0)

  function handleClick() {
    setCount(count + 1)
    setCount(count + 1)
    setCount(count + 1)
  }

  return <button onClick={handleClick}>{count}</button>
}
```

点击一次，最终只加 1。  
因为这次渲染里的 `count` 是一个固定快照，三次 `setCount(count + 1)` 都基于同一个旧值。

需要连续更新时用函数式写法：

```tsx
setCount((current) => current + 1)
setCount((current) => current + 1)
setCount((current) => current + 1)
```

React 会把更新函数排队，依次拿到最新值。

---

## 2. 组件与 JSX

### 2.1 函数组件

Vue SFC：

```vue
<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="card">
    <h2>{{ title }}</h2>
    <slot />
  </section>
</template>
```

React：

```tsx
import type { ReactNode } from 'react'

type CardProps = {
  title: string
  children?: ReactNode
}

export function Card({ title, children }: CardProps) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
```

对应关系：

| Vue | React |
| --- | --- |
| `defineProps` | 函数参数（通常是一个 props 对象） |
| `<slot />` | `props.children` |
| 具名插槽 | 传入 ReactNode / 组件类型的 prop |
| `<script setup>` | 函数体 |
| `<template>` | `return` 的 JSX |

### 2.2 JSX 是表达式

JSX 不是模板语言，它会被编译成创建元素的函数调用（旧版是 `React.createElement`，现代 JSX transform 使用 jsx runtime）。  
花括号里可以放任何 JavaScript 表达式：

```tsx
const isAdmin = user.role === 'admin'
const tasks = [{ id: '1', title: '读完文档' }]

return (
  <div>
    {isAdmin && <AdminPanel />}

    {tasks.length === 0 ? (
      <EmptyState />
    ) : (
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>{task.title}</li>
        ))}
      </ul>
    )}
  </div>
)
```

不能放语句（`if`、`for`、`const` 声明），但可以在 JSX 外层写，再引用结果。

### 2.3 条件渲染

Vue：

```vue
<p v-if="loading">加载中…</p>
<p v-else-if="error">{{ error }}</p>
<p v-else>{{ data }}</p>
```

React 的三种常见写法：

```tsx
// 1. 提前 return，适合大块分支
if (loading) return <Loading />
if (error) return <Error message={error} />
return <Content data={data} />

// 2. 三元，适合二选一
{isOpen ? <Panel /> : <Collapsed />}

// 3. 逻辑与，适合“有就显示”
{isOpen && <Panel />}
```

注意 `&&` 左侧不要放会变成 `0` 的数字，否则页面会出现一个 `0`。用 `count > 0 && ...`。

### 2.4 列表与 key

```tsx
<ul>
  {tasks.map((task) => (
    <li key={task.id}>{task.title}</li>
  ))}
</ul>
```

`key` 帮 React 判断“这一项还是不是同一项”。用稳定业务 ID，不要用数组下标。

用下标的问题：删除第一项后，原来第二项的 key 从 `1` 变成 `0`，React 会以为“第一项还在”，可能复用错误的组件内部状态（输入框内容、动画、展开状态）。

### 2.5 事件

```tsx
<button onClick={() => setOpen(true)}>打开</button>

<input
  value={keyword}
  onChange={(event) => setKeyword(event.target.value)}
/>
```

- 事件名用小驼峰：`onClick`、`onChange`、`onSubmit`。
- 传函数本身，不要立即调用：`onClick={handleClick}`，不是 `onClick={handleClick()}`。
- 需要参数时用箭头函数包一层：`onClick={() => remove(id)}`。
- Vue 的 `.stop`、`.prevent` 没有指令修饰符，直接在处理函数里调用 `event.stopPropagation()` / `event.preventDefault()`。

### 2.6 class 与 style

```tsx
<div
  className={isActive ? 'row active' : 'row'}
  style={{ color: textColor, marginTop: 12 }}
/>
```

- `class` → `className`。
- `style` 是对象，属性名用 camelCase。
- 复杂类名可以用数组 + `filter(Boolean).join(' ')`，或 `clsx` 这类小工具。

---

## 3. 状态：从“可变响应式”切换到“不可变快照”

### 3.1 `useState`

```tsx
const [count, setCount] = useState(0)
const [user, setUser] = useState<User | null>(null)
const [keyword, setKeyword] = useState('')
```

`useState` 返回一个二元组：当前快照、更新函数。  
更新函数触发重新渲染，但**不会修改当前渲染里的变量**。

### 3.2 不可变更新

React 用 `Object.is` 做浅比较。原地修改对象 / 数组，引用没变，React 会认为状态没变。

```tsx
// ❌ 不会触发更新
tasks.push(newTask)
setTasks(tasks)

// ✅ 返回新数组
setTasks((tasks) => [...tasks, newTask])
```

常见操作模板：

```tsx
// 新增
setTasks((tasks) => [newTask, ...tasks])

// 删除
setTasks((tasks) => tasks.filter((task) => task.id !== id))

// 修改某一项
setTasks((tasks) =>
  tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  ),
)

// 修改嵌套对象（尽量把数据设计得扁一些）
setUser((user) =>
  user ? { ...user, profile: { ...user.profile, name: '新名字' } } : user,
)
```

### 3.3 派生状态不要存

```tsx
// ❌ 多存一份，就要多维护一条同步链路
const [doneCount, setDoneCount] = useState(0)

// ✅ 每次渲染直接算
const doneCount = tasks.filter((task) => task.done).length
```

如果计算真的很昂贵，再用 `useMemo`：

```tsx
const sortedTasks = useMemo(
  () => [...tasks].sort((a, b) => a.priority - b.priority),
  [tasks],
)
```

`useMemo` 是性能优化，不是语义保证。React 可能在特殊情况下丢弃缓存，所以不要把它当“只计算一次”的业务逻辑。

### 3.4 `useState` 还是 `useReducer`？

用 `useState`：

- 状态少，更新逻辑简单。
- 几个独立的值，彼此没有复杂联动。

用 `useReducer`：

- 一个状态有多种动作（新增、删除、切换、清空）。
- 更新逻辑开始变长，想把它从组件里拿出来。
- 希望动作显式、可测试、可追踪。

本项目的任务状态：

```ts
type TaskAction =
  | { type: 'add'; title: string; category: Category }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'clearDone' }
  | { type: 'reset' }
```

组件只派发“发生了什么”，reducer 决定“状态怎么变”。

### 3.5 惰性初始化

如果初始值需要读 `localStorage` 或做昂贵计算，用函数形式：

```tsx
const [tasks, dispatch] = useReducer(tasksReducer, undefined, readTasks)

// 或者
const [value, setValue] = useState(() => readFromStorage())
```

不要写成 `useState(readFromStorage())`，那会在每次渲染都执行一次读取。

### 3.6 受控表单

Vue 的 `v-model` 是语法糖。React 里手动把“值”和“变化”接起来：

```tsx
const [keyword, setKeyword] = useState('')

<input
  value={keyword}
  onChange={(event) => setKeyword(event.target.value)}
/>
```

这就是受控组件：**输入框显示什么，由 state 决定**。  
好处是状态单一来源，坏处是每次输入都触发一次渲染；对普通表单完全够用。

非受控组件用 `useRef` 直接读 DOM 值，适合简单表单或需要和第三方库集成时。但大多数情况下优先受控。

---

## 4. 渲染、key 与 memo

### 4.1 渲染不等于操作 DOM

React 的“渲染”分两步：

1. **render**：执行组件函数，计算新的元素树。这一步应该纯，不应有副作用。
2. **commit**：把差异应用到 DOM。这一步由 React 完成。

所以“组件函数执行了”不等于“DOM 更新了”。React 可能多次执行组件，但最终只提交必要变更。

### 4.2 保持渲染纯

```tsx
// ❌ 渲染期间修改外部变量
let renderCount = 0

function Bad() {
  renderCount++
  return <div>{renderCount}</div>
}

// ✅ 用 state 或 ref 记录跨渲染数据
function Good() {
  const renderCount = useRef(0)
  renderCount.current++
  return <div>{renderCount.current}</div>
}
```

（这个例子只用于观察，不推荐在渲染期间写 ref 做业务逻辑。）

纯渲染意味着：同样的输入，输出一致；不修改外部状态；不发请求；不操作 DOM。

### 4.3 `memo` 不是银弹

```tsx
const TaskItem = memo(function TaskItem({ task, onToggle }: Props) {
  // ...
})
```

`memo` 对 props 做浅比较。父组件重渲染时，如果 props 引用都没变，子组件跳过。

但注意：

- 如果父组件每次传新的对象 / 新函数，浅比较会失败。
- 所以常配合 `useCallback` / `useMemo`。
- 不是所有组件都值得 `memo`；包一层也有比较成本。

本项目的组合：

```tsx
const handleToggle = useCallback(
  (id: string) => dispatch({ type: 'toggle', id }),
  [dispatch],
)

<TaskItem task={task} onToggle={handleToggle} onRemove={handleRemove} />
```

`dispatch` 本身稳定，所以 `useCallback` 的依赖很干净。

### 4.4 StrictMode 为什么执行两次？

开发环境下，`<StrictMode>` 会额外执行一次组件渲染、一次 Effect setup + cleanup，用来暴露：

- 渲染不纯；
- 清理函数缺失；
- 订阅 / 定时器泄漏。

生产环境不会重复。不要用 `useRef` 去“只执行一次”绕过它，而是把清理写对。

---

## 5. 副作用：从生命周期到同步

### 5.1 基本形态

```tsx
useEffect(() => {
  // setup：渲染提交后执行
  const id = window.setInterval(tick, 1000)

  // cleanup：依赖变化或组件卸载前执行
  return () => window.clearInterval(id)
}, [])
```

依赖数组：

| 写法 | 执行时机 |
| --- | --- |
| 不写依赖数组 | 每次渲染提交后都执行 |
| `[]` | 仅在挂载后执行一次（开发环境 StrictMode 会多一次） |
| `[a, b]` | 挂载后执行，且 `a` 或 `b` 变化后重新执行 |

### 5.2 清理函数

清理函数会在两种时机执行：

1. 组件卸载前；
2. 下一次 Effect 执行前（依赖变化时）。

常见清理对象：

```tsx
useEffect(() => {
  const controller = new AbortController()
  const id = window.setInterval(tick, 1000)
  const onResize = () => setWidth(window.innerWidth)

  window.addEventListener('resize', onResize)

  fetch('/api/data', { signal: controller.signal })
    .then((response) => response.json())
    .then(setData)
    .catch((error) => {
      if (error.name !== 'AbortError') setError('加载失败')
    })

  return () => {
    controller.abort()
    window.clearInterval(id)
    window.removeEventListener('resize', onResize)
  }
}, [])
```

### 5.3 异步 Effect 的正确写法

`useEffect` 的回调不能直接是 `async`，因为它必须返回清理函数或 `undefined`，而 `async` 函数返回 Promise。

```tsx
// ❌
useEffect(async () => {
  const data = await fetchData()
  setData(data)
}, [])

// ✅ 在内部定义 async 函数
useEffect(() => {
  let cancelled = false

  async function load() {
    try {
      const data = await fetchData()
      if (!cancelled) setData(data)
    } catch (error) {
      if (!cancelled) setError('加载失败')
    }
  }

  load()

  return () => {
    cancelled = true
  }
}, [])
```

更完整的做法是 `AbortController`，既取消请求，也忽略过期响应。  
本项目的 `useDailyTip` 用 `cancelled + clearTimeout` 演示了同一思路。

### 5.4 什么时候不需要 Effect

```tsx
// ❌ 用 Effect 同步一个能直接算的值
const [fullName, setFullName] = useState('')
useEffect(() => {
  setFullName(`${firstName} ${lastName}`)
}, [firstName, lastName])

// ✅ 直接算
const fullName = `${firstName} ${lastName}`
```

```tsx
// ❌ 点击后保存，却绕进 Effect
useEffect(() => {
  if (submitted) saveForm(form)
}, [submitted, form])

// ✅ 就在事件里做
function handleSubmit() {
  saveForm(form)
}
```

判断标准：**这件事是不是必须“在渲染之后”和外部系统同步？**  
不是的话，优先放在事件处理函数里。

### 5.5 和 Vue 生命周期的对照

| Vue | React 常见写法 | 注意 |
| --- | --- | --- |
| `onMounted` | `useEffect(..., [])` | 语义是“同步外部系统”，不是“挂载” |
| `onUnmounted` | `useEffect` 的 cleanup | 依赖变化时也会执行 |
| `onUpdated` | 通常不需要 | 优先用 state 驱动；没有直接等价物 |
| `watch(source, cb)` | `useEffect(..., [source])` | React 不直接给旧值，需要 `useRef` 保存 |
| `watchEffect` | `useEffect` + 依赖 | React 不会自动推断依赖，需要显式写 |
| `nextTick` | 通常不需要 | React 的更新由调度器处理，不要依赖 DOM 即时状态 |

不要机械地把一个 Vue 生命周期翻译成一个 React Effect。先问“我要同步什么”。

---

## 6. 组件通信

### 6.1 数据向下，事件向上

```tsx
function Parent() {
  const [tasks, setTasks] = useState<Task[]>([])

  function toggle(id: string) {
    setTasks((tasks) =>
      tasks.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task,
      ),
    )
  }

  return <TaskList tasks={tasks} onToggle={toggle} />
}

function TaskList({ tasks, onToggle }: TaskListProps) {
  return (
    <ul>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={onToggle} />
      ))}
    </ul>
  )
}
```

Vue 的 `emit` 对应“父组件传下来的回调”：

```tsx
// 子组件
function TaskForm({ onAdd }: { onAdd: (title: string) => void }) {
  return <button onClick={() => onAdd('新任务')}>添加</button>
}
```

### 6.2 Context

当主题、登录用户、语言这类值需要跨多层传递时：

```tsx
const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light')

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  const value = useMemo(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme],
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme 必须在 ThemeProvider 内使用')
  return context
}
```

要点：

- `value` 用 `useMemo` 稳定引用，避免 Provider 每次渲染都让消费者更新。
- 自定义 `useTheme` 把“必须存在 Provider”的错误集中处理。
- Context 不是状态库。高频变化的大对象放进去，所有消费者都会重渲染。

### 6.3 插槽

```tsx
<Card title="今日任务">
  <TaskList tasks={tasks} />
</Card>

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      {children}
    </section>
  )
}
```

具名插槽可以用多个 ReactNode prop：

```tsx
<Layout sidebar={<Sidebar />} content={<Main />} />

function Layout({ sidebar, content }: LayoutProps) {
  return (
    <div className="layout">
      <aside>{sidebar}</aside>
      <main>{content}</main>
    </div>
  )
}
```

---

## 7. Hooks 规则与自定义 Hook

### 7.1 两条硬规则

1. **只在顶层调用 Hook**：不能放在 `if`、循环、嵌套函数、`try/catch` 里。
2. **只在 React 函数组件或自定义 Hook 中调用 Hook**：不能放在普通函数里。

原因：React 靠调用顺序识别每个 Hook 的状态。条件调用会让两次渲染的顺序错位。

```tsx
// ❌
if (isLoggedIn) {
  const [user, setUser] = useState(null)
}

// ✅
const [user, setUser] = useState(null)
if (!isLoggedIn) return <Login />
```

### 7.2 自定义 Hook

自定义 Hook 就是一个以 `use` 开头、内部可以调用其他 Hook 的函数。它复用的是**逻辑**，不是状态实例。

```tsx
function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}

function useDebouncedValue<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debounced
}
```

每次调用 `useDebouncedValue`，都会得到独立的 state。  
本项目的 `useTasks` 和 `useDailyTip` 都是这个模式。

### 7.3 闭包陷阱

```tsx
function Timer() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      console.log(count) // 永远是 0：闭包捕获了首次渲染的 count
    }, 1000)

    return () => clearInterval(id)
  }, []) // 依赖为空，Effect 不会重建
}
```

修法有两种：

```tsx
// 1. 把 count 放进依赖，Effect 每次重建
useEffect(() => {
  const id = setInterval(() => console.log(count), 1000)
  return () => clearInterval(id)
}, [count])

// 2. 用函数式更新，不依赖外部 count
useEffect(() => {
  const id = setInterval(() => setCount((current) => current + 1), 1000)
  return () => clearInterval(id)
}, [])
```

### 7.4 `useRef` 的两个用途

```tsx
// 1. 访问 DOM
const inputRef = useRef<HTMLInputElement>(null)
inputRef.current?.focus()

// 2. 保存跨渲染的可变值（修改不会触发渲染）
const timerRef = useRef<number | null>(null)
timerRef.current = window.setTimeout(() => {}, 1000)
```

不要把 `useRef` 当 state 用。它适合“需要跨渲染保留，但不需要驱动 UI”的值。

---

## 8. 性能优化：先测量，再动手

### 8.1 优化顺序

1. **移动 state**：把 state 放到真正需要它的组件里，缩小重渲染范围。
2. **拆分组件**：让昂贵的部分独立。
3. **`useMemo`**：缓存昂贵计算。
4. **`memo` + `useCallback`**：跳过子组件重渲染。
5. **虚拟化 / 懒加载**：大列表、非首屏内容。

### 8.2 `useMemo`

```tsx
const visibleTasks = useMemo(() => {
  const keyword = search.trim().toLowerCase()

  return tasks
    .filter((task) => {
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? !task.done : task.done)
      const matchesKeyword =
        keyword.length === 0 ||
        task.title.toLowerCase().includes(keyword) ||
        task.category.toLowerCase().includes(keyword)

      return matchesFilter && matchesKeyword
    })
    .sort((a, b) => Number(a.done) - Number(b.done))
}, [tasks, filter, search])
```

不要这样：

```tsx
const doubled = useMemo(() => count * 2, [count]) // 没必要
```

### 8.3 `useCallback` + `memo`

```tsx
const TaskItem = memo(function TaskItem({ task, onToggle }: Props) {
  // ...
})

const handleToggle = useCallback(
  (id: string) => dispatch({ type: 'toggle', id }),
  [dispatch],
)
```

只有当子组件被 `memo` 包裹，或者这个函数要作为其他 Hook 的依赖时，`useCallback` 才有意义。

### 8.4 Context 的性能

```tsx
// ❌ 每次渲染都是新对象，所有消费者都更新
<ThemeContext.Provider value={{ theme, toggleTheme }}>

// ✅ 稳定引用
const value = useMemo(
  () => ({ theme, toggleTheme }),
  [theme, toggleTheme],
)
```

### 8.5 懒加载

```tsx
const GuideView = lazy(() => import('./views/GuideView'))

<Suspense fallback={<Loading />}>
  <GuideView />
</Suspense>
```

`lazy` 让代码分割成独立 chunk，`Suspense` 提供加载态。  
本项目的概念地图和对照手册都用了这一套。

### 8.6 `useDeferredValue`

```tsx
const deferredSearch = useDeferredValue(search)
const visibleTasks = useMemo(
  () => filterTasks(tasks, deferredSearch),
  [tasks, deferredSearch],
)
```

输入框用最新的 `search`，列表用稍旧的 `deferredSearch`，让输入优先保持流畅。  
数据量小的时候不需要；它是并发渲染的工具，不是默认配置。

---

## 9. 工程映射

### 9.1 路由

Vue：Vue Router。  
React：核心库不带路由，常用 React Router。

```tsx
// React Router 示意
<Routes>
  <Route path="/" element={<BoardView />} />
  <Route path="/guide" element={<GuideView />} />
</Routes>
```

本 Demo 为了减少概念，用 `useState` 切换三个页面。  
什么时候该上 Router？当需要 URL、刷新保持、前进后退、分享链接、嵌套布局时。

### 9.2 全局状态

| 场景 | 建议 |
| --- | --- |
| 一个页面的局部状态 | `useState` / `useReducer` |
| 跨层但低频（主题、用户） | Context |
| 跨页面、复杂业务 | Zustand / Redux Toolkit 等 |
| 服务端数据缓存 | TanStack Query / SWR |

不要因为“Vue 用 Pinia”就在 React 里也立刻找一个 Pinia。先看状态的影响范围。

### 9.3 文件组织

Vue SFC 把 template / script / style 放在一个文件里；React 通常一个组件一个 `.tsx`，样式单独放。

本项目的组织方式：

```text
components/  纯展示与交互组件
views/       页面级组件
hooks/       可复用逻辑
context/     跨层共享
data/        静态数据和类型化内容
utils/       纯函数
```

按职责分层，而不是按“每个页面一个超大文件”。

### 9.4 样式

React 没有 scoped CSS 的默认方案。常见选择：

- 普通 CSS / CSS Modules；
- Tailwind；
- CSS-in-JS；
- 组件库主题。

本项目用普通 CSS + CSS 变量，目的是让样式结构可见，不引入额外编译概念。

### 9.5 Vue 指令与 React 写法

| Vue | React |
| --- | --- |
| `v-text` / `{{ }}` | `{value}` |
| `v-html` | `dangerouslySetInnerHTML`（谨慎） |
| `v-show` | 条件 `style.display` 或 class |
| `v-if` | 条件表达式 / 提前 return |
| `v-for` | `map()` |
| `v-model` | 受控组件 |
| `@click.stop` | `event.stopPropagation()` |
| `@submit.prevent` | `event.preventDefault()` |
| `:key` | `key` |
| `<Teleport>` | `createPortal` |
| `<Transition>` | CSS 过渡 / 动画库 |
| `<KeepAlive>` | 无直接等价物，按需缓存状态 |

---

## 10. 读这个 Demo 时，重点看什么

### 数据流

```text
seed / localStorage
        │
        ▼
useReducer(tasksReducer)
        │
        ├── tasks ──▶ stats（useMemo）
        │             visibleTasks（useMemo + useDeferredValue）
        │
        └── dispatch ◀── TaskForm / TaskToolbar / TaskItem
```

### 建议观察点

1. **新增任务**：`TaskForm` 只调用 `onAdd`，不知道数组怎么更新。
2. **勾选任务**：`TaskItem` 只调用 `onToggle(id)`，reducer 负责切换。
3. **删除全部后刷新**：空数组是合法状态，不会被示例数据覆盖。
4. **切换主题**：Context 更新，CSS 变量变化，组件不需要层层传 `theme`。
5. **切换页面**：`lazy` 触发 chunk 加载，`Suspense` 展示 loading。
6. **刷新页面**：`readTasks` 惰性初始化，`useEffect` 负责后续保存。
7. **每日提示**：请求期间切换页面，清理函数取消定时器，避免卸载后更新。

### 文件阅读顺序

```text
src/main.tsx
src/App.tsx
src/views/BoardView.tsx
src/hooks/useTasks.ts
src/components/TaskForm.tsx
src/components/TaskItem.tsx
src/context/ThemeContext.tsx
src/hooks/useDailyTip.ts
src/views/GuideView.tsx
src/views/CheatsheetView.tsx
```

---

## 11. 七天复健计划

每天 30–45 分钟，重点是“写 + 改”，不是“看”。

### Day 1：渲染模型

- 读第 1 节，用自己的话解释 `UI = f(state)`。
- 把 `Counter` 改成“每次 +2”，分别用直接更新和函数式更新写一遍。
- 观察 `setCount` 连续调用三次的结果。

### Day 2：JSX 与组件

- 把一段 Vue 模板（列表 + 条件 + 事件）改写成 JSX。
- 给 `TaskItem` 加一个“优先级”标签。
- 练习 `children` 和条件渲染。

### Day 3：状态与不可变更新

- 不看代码，手写任务的增删改三个更新函数。
- 给任务加 `tags: string[]`，实现添加 / 删除标签。
- 解释为什么不能 `push`。

### Day 4：Effect

- 把 `useDailyTip` 改成真实 `fetch`。
- 加上 `AbortController` 和错误重试。
- 观察 StrictMode 下 Effect 执行两次，确认清理函数正确。

### Day 5：组件通信

- 把任务筛选状态提升到 `BoardView`，让统计卡和列表共享。
- 用 Context 加一个“紧凑模式”开关。
- 思考：为什么任务数据不放进 Context？

### Day 6：性能与工程

- 给任务列表加 `memo`，用 React DevTools Profiler 观察渲染次数。
- 加一个路由（React Router），让三个页面支持 URL。
- 拆分一个 `useFilteredTasks` 自定义 Hook。

### Day 7：做一个自己的小项目

任选其一：

- 读书笔记（筛选、标签、搜索、持久化）。
- 记账看板（表单、分类汇总、图表）。
- 习惯打卡（日期、连续天数、统计）。

要求：至少用到一个自定义 Hook、一个 Context、一个异步 Effect，并写清楚每个 state 为什么存在。

---

## 12. 最后检查清单

- [ ] 我能解释组件为什么重新渲染。
- [ ] 我知道 state 是快照，连续更新要用函数式写法。
- [ ] 我不会直接修改数组 / 对象。
- [ ] 我知道 `useEffect` 的依赖数组和清理函数怎么工作。
- [ ] 我能区分“事件处理”和“副作用”。
- [ ] 我知道 `key` 为什么不能用下标。
- [ ] 我能写出一个自定义 Hook。
- [ ] 我知道 `memo` / `useMemo` / `useCallback` 各自解决什么问题，以及什么时候不需要。
- [ ] 我知道 Context 不是状态库。
- [ ] 我能把 Vue Router / Pinia 的需求映射到 React 的选型。

如果都能打勾，你已经不是“忘了 React 的 Vue 开发者”，而是**同时拥有两套 UI 心智模型的工程师**。

---

## 参考资料

- [React 官方教程](https://react.dev/learn)
- [React 参考：Hooks](https://react.dev/reference/react)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Vue 官方文档](https://cn.vuejs.org/)
- [Vue 深入响应式原理](https://cn.vuejs.org/guide/extras/reactivity-in-depth.html)
