# React 复健工作台

> 写给 Vue 开发者的 React 重启 Demo。  
> 不是一个“看完就忘”的 Todo，而是一个可以点、可以读、可以改的练习场。

![任务板预览](./docs/preview-light.png)

[深色模式预览](./docs/preview-dark.png) · [概念地图预览](./docs/preview-guide.png)

项目里有三个页面：

- **任务板**：真实可用的增删改查，覆盖 state、派生数据、副作用、Context、自定义 Hook、`memo` 和懒加载。
- **概念地图**：用 7 个主题重建 React 心智模型，并逐段对照 Vue 的直觉。
- **对照手册**：14 组 Vue ⇄ React 代码并排对照，支持分类筛选和一键复制。

界面支持浅色 / 深色主题、桌面 / 移动端布局，数据保存在浏览器 `localStorage`。

---

## 快速开始

```bash
cd react-relearn-lab
npm install
npm run dev
```

打开终端里 Vite 输出的地址（默认 `http://localhost:5173`）。

```bash
npm run build    # TypeScript 类型检查 + 生产构建
npm run preview  # 预览构建产物
npm run lint     # oxlint
```

技术栈：**React 19 + TypeScript + Vite**。没有 UI 组件库、没有 Router、没有全局状态库——刻意保持“每一行都能读懂”。

> 依赖已经安装好，直接 `npm run dev` 也能启动。  
> 如果重新 `npm install` 时遇到 `~/.npm/_cacache ... EPERM`，这是本机 npm 缓存权限问题，可执行 `sudo chown -R "$(id -u):$(id -g)" ~/.npm`，或临时用 `npm_config_cache=./.npm-cache npm install`。

---

## 建议的学习顺序（约 60 分钟）

### 1. 先玩 5 分钟

添加任务、勾选、筛选、搜索、切换主题、刷新页面。

重点观察：**刷新后任务还在**，因为它们被 `useEffect` 同步进了 `localStorage`。

### 2. 再读 15 分钟「概念地图」

从顶部导航进入。不要背 API，只看三个问题：

1. React 什么时候重新渲染？
2. state 为什么必须返回新引用？
3. `useEffect` 到底在同步什么？

### 3. 花 10 分钟看「对照手册」

先找到你日常最熟的写法：`v-if`、`v-for`、`v-model`、`watch`、`provide/inject`。  
每看一组，试着遮住 React 那一栏，自己写一遍。

### 4. 用 20 分钟读代码

按下面的顺序读，不要从头文件开始：

```text
src/main.tsx
  ↓ 挂载 + StrictMode
src/App.tsx
  ↓ 页面切换 + lazy / Suspense
src/views/BoardView.tsx
  ↓ 状态、派生数据、组件通信
src/hooks/useTasks.ts
  ↓ useReducer + 持久化
src/components/TaskForm.tsx
  ↓ 受控表单 + useRef
src/components/TaskItem.tsx
  ↓ memo + 稳定回调
src/context/ThemeContext.tsx
  ↓ Context + useMemo
src/hooks/useDailyTip.ts
  ↓ 异步 Effect + 清理
```

### 5. 最后 10 分钟改代码

从文末「练习题」里挑一个，改完再跑一遍。**只看不写，等于没学。**

---

## 这个 Demo 刻意覆盖了什么

| 概念 | 在 Demo 里的落点 | 关键文件 |
| --- | --- | --- |
| 函数组件与 JSX | 所有界面 | 全部 `components/` |
| `useState` | 筛选、搜索、主题、表单 | `BoardView.tsx`、`TaskForm.tsx` |
| `useReducer` | 任务的增删改、清空、恢复 | `hooks/useTasks.ts` |
| 派生数据 | 统计、完成率、筛选结果 | `BoardView.tsx` |
| `useEffect` | 持久化、异步提示、页面标题 | `useTasks.ts`、`useDailyTip.ts` |
| 清理函数 | 取消定时器、避免卸载后更新 | `useDailyTip.ts` |
| `useRef` | 聚焦输入框 | `TaskForm.tsx` |
| Context | 主题跨层共享 | `context/ThemeContext.tsx`、`context/theme.ts` |
| 自定义 Hook | 把领域逻辑从 UI 拿走 | `hooks/` |
| `memo` + `useCallback` | 任务项跳过无意义重渲染 | `TaskItem.tsx`、`BoardView.tsx` |
| `useMemo` | 统计和过滤结果缓存 | `BoardView.tsx` |
| `useDeferredValue` | 搜索输入与列表更新的优先级 | `BoardView.tsx` |
| `lazy` + `Suspense` | 概念地图、对照手册按需加载 | `App.tsx` |
| 受控组件 | 输入框、下拉框 | `TaskForm.tsx` |
| 列表 key | 稳定 ID，而不是下标 | `TaskList.tsx` |
| StrictMode | 暴露 Effect 清理问题 | `main.tsx` |

---

## 核心数据流

```text
                        ┌──────────────────────┐
                        │  localStorage / seed │
                        └──────────┬───────────┘
                                   │ lazy init
                                   ▼
┌──────────────┐  dispatch   ┌────────────┐   tasks    ┌───────────────────┐
│ TaskForm     │────────────▶│ useReducer │───────────▶│ BoardView         │
│ TaskToolbar  │             │ useTasks   │            │ stats / visible   │
│ TaskItem     │◀────────────│            │◀───────────│ props + callbacks │
└──────────────┘   props     └────────────┘            └─────────┬─────────┘
                                                                │ JSX
                                                                ▼
                                                        React 计算新 UI
                                                                │
                                                                ▼
                                                        commit 到真实 DOM
```

主题是另一条独立链路：

```text
ThemeProvider (Context)
  ├── Header       → 切换按钮
  ├── BoardView    → 所有界面读取 CSS 变量
  └── localStorage → 下次打开保持
```

---

## 目录结构

```text
react-relearn-lab/
├── docs/
│   ├── vue-to-react.md          # 深度解读：从 Vue 心智模型迁移到 React
│   ├── preview-light.png
│   ├── preview-dark.png
│   └── preview-guide.png
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── CodeBlock.tsx        # 带复制反馈的代码块
│   │   ├── DailyTip.tsx         # 异步提示卡片
│   │   ├── Header.tsx           # 导航 + 主题切换
│   │   ├── Hero.tsx             # 首屏 + 进度环
│   │   ├── TaskForm.tsx         # 受控表单 + useRef
│   │   ├── TaskItem.tsx         # memo 任务项
│   │   ├── TaskList.tsx         # 列表 / 空状态
│   │   ├── TaskToolbar.tsx      # 筛选 / 搜索
│   │   └── icons.tsx            # 内联 SVG 图标
│   ├── context/
│   │   ├── ThemeContext.tsx     # ThemeProvider 组件
│   │   └── theme.ts             # Context、useTheme、初始主题
│   ├── data/
│   │   ├── seed.ts              # 示例任务
│   │   └── cheatsheet.ts        # 14 组对照数据
│   ├── hooks/
│   │   ├── useDailyTip.ts       # 异步 Effect 示例
│   │   ├── useDocumentTitle.ts  # 最小自定义 Hook
│   │   └── useTasks.ts          # reducer + localStorage
│   ├── styles/
│   │   └── learn.css            # 阅读页 / 代码块样式
│   ├── utils/
│   │   └── date.ts
│   ├── views/
│   │   ├── BoardView.tsx        # 任务板页面
│   │   ├── GuideView.tsx        # 概念地图（懒加载）
│   │   └── CheatsheetView.tsx   # 对照手册（懒加载）
│   ├── App.tsx                  # 壳层、页面切换、Suspense
│   ├── App.css                  # 主界面样式
│   ├── index.css                # 设计变量、reset、通用组件
│   ├── main.tsx                 # 应用入口
│   └── types.ts                 # 领域类型
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

---

## 代码导读：几个关键设计

### 1. 为什么任务状态用 `useReducer`，而不是一堆 `useState`？

任务有新增、切换完成、删除、清空已完成、恢复示例五种动作。如果拆成多个 `useState`，很容易出现“任务数组更新了，但计数没更新”的不一致。

`useReducer` 把变化收拢成显式动作：

```ts
type TaskAction =
  | { type: 'add'; title: string; category: Category }
  | { type: 'toggle'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'clearDone' }
  | { type: 'reset' }
```

好处是：状态转换可以单独测试，组件只负责“派发发生了什么”，不必知道怎么改数组。

### 2. 为什么统计数字不单独存 state？

`total`、`done`、`active`、`percent` 全部从 `tasks` 派生：

```ts
const stats = useMemo(() => {
  const done = tasks.filter((task) => task.done).length
  return {
    total: tasks.length,
    done,
    active: tasks.length - done,
    percent: tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100),
  }
}, [tasks])
```

**能算出来的，就不要存。** 这是 React 和 Vue 都适用的原则，但在 React 里尤其重要，因为多存一份 state 就多一条需要同步的链路。

### 3. 为什么持久化放在 `useEffect`，初始化却放在 lazy initializer？

```ts
const [tasks, dispatch] = useReducer(tasksReducer, undefined, readTasks)
```

第三个参数让 `readTasks` 只在首次挂载时执行，避免每次渲染都读一遍 `localStorage`。

保存则是对外部系统的同步，所以放在 Effect：

```ts
useEffect(() => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}, [tasks])
```

读是初始化，写是副作用，职责分开。

### 4. 为什么 `TaskItem` 要用 `memo`，回调还要 `useCallback`？

`memo` 做的是浅比较。如果父组件每次渲染都创建新的 `onToggle` / `onRemove` 函数，`TaskItem` 的 props 永远不相等，`memo` 就白加了。

所以 `BoardView` 里：

```ts
const handleToggle = useCallback(
  (id: string) => dispatch({ type: 'toggle', id }),
  [dispatch],
)
```

> 注意：`useCallback` 不是“性能开关”。只有在传给 `memo` 组件、或者作为其他 Hook 的依赖时，它才有明确收益。

### 5. 为什么主题用 Context，任务却不用？

主题是低频、跨层、所有组件都可能读的值，适合 Context。  
任务列表变化频繁，如果塞进 Context，任何一次输入或勾选都可能让整棵树重新渲染。

**Context 解决“跨层传值”，不解决“状态管理”。** 这是两个问题。

### 6. `useDeferredValue` 在这里做什么？

搜索框的值 `search` 立即更新，保证输入不卡；列表使用延迟版本：

```ts
const deferredSearch = useDeferredValue(search)
```

React 会优先处理输入，再在合适时机用旧列表“追赶”。当前数据量很小，这个优化并不必要；它在这里是为了让你看到 React 18+ 的并发渲染思路。

### 7. 为什么用 `lazy` + `Suspense`？

概念地图和对照手册包含大量静态内容，首屏任务板并不需要它们。`App.tsx` 里：

```ts
const GuideView = lazy(() => import('./views/GuideView'))
```

切换页面时才下载对应 chunk。构建产物里可以看到独立的 `GuideView-*.js` 和 `CheatsheetView-*.js`。

---

## Vue ⇄ React 速查

| Vue 3 | React 19 | 说明 |
| --- | --- | --- |
| `ref()` / `reactive()` | `useState()` | React 不会深度追踪，更新要返回新引用 |
| `computed()` | 直接计算 / `useMemo()` | 优先直接算，昂贵计算再缓存 |
| `watch()` / `watchEffect()` | `useEffect()` | 语义不同：Effect 是同步外部系统 |
| `onMounted` / `onUnmounted` | `useEffect()` + 清理函数 | 不要机械映射生命周期 |
| `v-if` | `{condition && <View />}` / 三元 / 提前 return | JSX 里都是表达式 |
| `v-for` | `array.map()` | `key` 用稳定 ID |
| `v-model` | `value` + `onChange` | 受控组件 |
| `:class` / `:style` | `className` / `style` 对象 | `style` 属性名 camelCase |
| `@click` | `onClick` | 事件名小驼峰 |
| `props` / `emit` | props + 回调函数 | 数据向下，事件向上 |
| `provide()` / `inject()` | `createContext()` / `useContext()` | Context 不是状态库 |
| `<slot />` | `props.children` | 插槽内容也是普通 prop |
| Vue Router | React Router | 核心库不含路由 |
| Pinia | Zustand / Context / Redux | 按规模选择，别一上来就上重装备 |

更完整的 14 组并排代码，直接看应用里的「对照手册」，或读 [`docs/vue-to-react.md`](./docs/vue-to-react.md)。

---

## 设计思路：为什么这样搭

**1. 一个真实闭环，而不是五个孤立示例。**  
计数器、Todo、请求 Demo 各写一遍，知识是碎的。这里把 state、派生、副作用、Context、性能优化放进同一个任务板，你能看到它们如何互相影响。

**2. 不引入 Router 和状态库。**  
对刚回归 React 的人来说，每多一个库，就多一层“到底是谁在更新 UI”的迷雾。页面切换用 `useState` 足够；等你能说清什么时候需要 Router、什么时候需要 Zustand，再引入。

**3. 组件边界按“职责”切，不按“页面区块”切。**  
`TaskForm` 管输入，`TaskToolbar` 管筛选，`TaskItem` 管单条展示，`useTasks` 管数据与持久化。这样每个文件都能单独读懂。

**4. 数据保持扁平。**  
`Task` 只有一层字段，不做嵌套树。React 的不可变更新在扁平结构下最直观，也最不容易漏改引用。

**5. 视觉也是教学的一部分。**  
进度环、统计卡、每日提示都在实时反映 state。你能直观看到“数据变了，UI 自己变”，而不是靠 `document.querySelector` 手动改。

---

## 常见坑（这个项目已经帮你避开）

1. **直接 `push` / 改对象字段**：引用没变，React 不更新。用展开、`map`、`filter` 返回新引用。
2. **把 `useEffect` 当 `mounted` 用**：依赖数组写不全，或者在里面做本可以在事件里完成的事。
3. **在 `if` 里调用 Hook**：两次渲染的 Hook 顺序必须一致。
4. **列表 `key` 用下标**：删除或排序后会复用错组件状态。
5. **Context 里放高频大对象**：所有消费者一起重渲染。
6. **忘记清理定时器 / 请求**：组件卸载后仍在更新状态。`useDailyTip` 演示了 `cancelled` + `clearTimeout`。
7. **`useMemo` / `useCallback` 到处加**：没有测量、没有 `memo` 消费者时，只是增加复杂度。
8. **`localStorage` 空数组被当成“没数据”**：本项目专门处理了“用户删除全部任务后刷新”的情况，空数组也是合法状态。

---

## 练习题

按难度从低到高：

1. **加截止日期**：给 `Task` 加 `dueDate?: string`，表单加日期输入，列表显示“今天 / 已逾期”。想想它是 state 还是派生值。
2. **加撤销删除**：删除后 5 秒内可撤销，用 `useRef` 保存定时器，并在卸载时清理。
3. **支持编辑标题**：双击标题进入编辑，Enter 保存、Esc 取消。练习受控输入与键盘事件。
4. **改成真实接口**：把 `useDailyTip` 的 `setTimeout` 换成 `fetch`，补上错误重试和请求竞态处理。
5. **接入 React Router**：把三个 tab 改成真实路由，支持刷新后停留在当前页、浏览器前进后退。
6. **抽一个 `useFilteredTasks`**：把筛选、搜索、排序逻辑从 `BoardView` 抽成自定义 Hook，保持行为不变。

改完记得跑：

```bash
npm run build
npm run lint
```

---

## 延伸阅读

- [从 Vue 到 React：一份给熟手的迁移笔记](./docs/vue-to-react.md)（本仓库）
- [React 官方教程：Learn React](https://react.dev/learn)
- [React 官方文档：You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Vue 官方文档：深入响应式原理](https://cn.vuejs.org/guide/extras/reactivity-in-depth.html)
- [Vue 官方文档：Vue 的多种使用方式](https://cn.vuejs.org/guide/extras/ways-of-using-vue.html)

---

如果这个项目只能带走一句话：

> **不要问“这段 Vue 在 React 里怎么写”，先问“它对应的是 state、渲染，还是副作用”。**
