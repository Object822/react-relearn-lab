export const COMPARISON_GROUPS = ['全部', '模板', '状态', '副作用', '架构'] as const

export type ComparisonGroup = (typeof COMPARISON_GROUPS)[number]

export interface Comparison {
  id: string
  title: string
  group: Exclude<ComparisonGroup, '全部'>
  note: string
  vue: string
  react: string
}

export const comparisons: Comparison[] = [
  {
    id: 'component',
    title: '定义一个组件',
    group: '模板',
    note: 'Vue 用单文件组件区分 template / script；React 组件就是一个返回 JSX 的函数。',
    vue: `
<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="card">
    <h2>{{ title }}</h2>
    <slot />
  </section>
</template>
`,
    react: `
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
`,
  },
  {
    id: 'state',
    title: '响应式状态',
    group: '状态',
    note: 'useState 返回“当前快照 + setter”。调用 setter 不会改当前变量，而是请求下一次渲染。',
    vue: `
import { ref } from 'vue'

const count = ref(0)

// 模板里自动解包
<button @click="count++">{{ count }}</button>
`,
    react: `
import { useState } from 'react'

const [count, setCount] = useState(0)

<button onClick={() => setCount(count + 1)}>
  {count}
</button>
`,
  },
  {
    id: 'object-state',
    title: '更新对象状态',
    group: '状态',
    note: 'React 不做深层响应式追踪。对象、数组都要返回新引用，不能原地修改。',
    vue: `
const user = reactive({
  name: '小林',
  age: 18,
})

user.age = 19 // 直接修改即可
`,
    react: `
const [user, setUser] = useState({
  name: '小林',
  age: 18,
})

setUser((current) => ({
  ...current,
  age: 19,
}))
`,
  },
  {
    id: 'computed',
    title: '派生 / 计算属性',
    group: '状态',
    note: '能从 state 直接算的就直接算；只有计算昂贵或需要稳定引用时，才用 useMemo。',
    vue: `
const doneCount = computed(
  () => tasks.value.filter((task) => task.done).length,
)
`,
    react: `
const doneCount = tasks.filter((task) => task.done).length

// 昂贵计算才需要缓存：
const sorted = useMemo(
  () => [...tasks].sort(byPriority),
  [tasks],
)
`,
  },
  {
    id: 'conditional',
    title: '条件渲染',
    group: '模板',
    note: 'JSX 里没有指令，条件就是表达式。复杂分支可以提前 return，或抽成独立组件。',
    vue: `
<p v-if="loading">加载中…</p>
<p v-else-if="error">{{ error }}</p>
<p v-else>{{ data }}</p>
`,
    react: `
if (loading) return <p>加载中…</p>
if (error) return <p>{error}</p>

return <p>{data}</p>

// 行内写法：
{isOpen && <Panel />}
`,
  },
  {
    id: 'list',
    title: '列表渲染',
    group: '模板',
    note: '用 map 返回 JSX 数组。key 要稳定且唯一，优先用业务 ID，不要用数组下标。',
    vue: `
<ul>
  <li v-for="task in tasks" :key="task.id">
    {{ task.title }}
  </li>
</ul>
`,
    react: `
<ul>
  {tasks.map((task) => (
    <li key={task.id}>{task.title}</li>
  ))}
</ul>
`,
  },
  {
    id: 'class-style',
    title: 'class 与样式',
    group: '模板',
    note: 'class 在 JSX 里写作 className。样式是对象，属性名用 camelCase。',
    vue: `
<div
  class="row"
  :class="{ active: isActive }"
  :style="{ color: textColor }"
/>
`,
    react: `
<div
  className={isActive ? 'row active' : 'row'}
  style={{ color: textColor }}
/>
`,
  },
  {
    id: 'form',
    title: '表单绑定',
    group: '模板',
    note: 'React 没有 v-model。输入框的值由 state 决定，onChange 负责把新值写回 state。',
    vue: `
<input v-model="keyword" placeholder="搜索" />
`,
    react: `
const [keyword, setKeyword] = useState('')

<input
  value={keyword}
  onChange={(event) => setKeyword(event.target.value)}
  placeholder="搜索"
/>
`,
  },
  {
    id: 'effect',
    title: '挂载、更新与清理',
    group: '副作用',
    note: 'useEffect 不是生命周期钩子的改名。它同步的是外部系统；依赖变化或卸载时执行清理。',
    vue: `
onMounted(() => {
  const id = setInterval(tick, 1000)
  onUnmounted(() => clearInterval(id))
})
`,
    react: `
useEffect(() => {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id)
}, [])
`,
  },
  {
    id: 'watch',
    title: '监听某个值',
    group: '副作用',
    note: '优先在事件里处理。确实需要“值变化后同步外部系统”时，再使用带依赖数组的 Effect。',
    vue: `
watch(keyword, (value) => {
  saveSearchHistory(value)
})
`,
    react: `
useEffect(() => {
  saveSearchHistory(keyword)
}, [keyword])
`,
  },
  {
    id: 'props-events',
    title: '父子组件通信',
    group: '架构',
    note: 'React 没有 emits。父组件把回调当普通 prop 传下去，子组件调用它来“通知父级”。',
    vue: `
<!-- 父 -->
<TaskForm @add="handleAdd" />

<!-- 子 -->
const emit = defineEmits<{ add: [title: string] }>()
emit('add', title)
`,
    react: `
// 父
<TaskForm onAdd={handleAdd} />

// 子
function TaskForm({ onAdd }: Props) {
  onAdd(title)
}
`,
  },
  {
    id: 'context',
    title: '跨层共享数据',
    group: '架构',
    note: 'Context 适合主题、登录态等低频全局值。高频变化的大对象放进去，容易造成大范围重渲染。',
    vue: `
provide('theme', theme)
const theme = inject('theme')
`,
    react: `
const ThemeContext = createContext<Theme | null>(null)

<ThemeContext.Provider value={theme}>
  {children}
</ThemeContext.Provider>

const theme = useContext(ThemeContext)
`,
  },
  {
    id: 'slots',
    title: '插槽与 children',
    group: '架构',
    note: 'React 把“插槽内容”当成普通 prop 传入。默认插槽就是 props.children。',
    vue: `
<Card>
  <p>插槽内容</p>
</Card>
`,
    react: `
<Card>
  <p>插槽内容</p>
</Card>

// Card 内部：
function Card({ children }: { children: ReactNode }) {
  return <section>{children}</section>
}
`,
  },
  {
    id: 'routing-store',
    title: '路由与全局状态',
    group: '架构',
    note: 'React 核心库不含路由和状态管理。按需选 React Router、Zustand 等；本 Demo 用 useState 切页，避免引入额外概念。',
    vue: `
// Vue Router
router.push('/tasks')

// Pinia
const store = useTaskStore()
store.addTask(task)
`,
    react: `
// React Router
navigate('/tasks')

// Zustand
const addTask = useTaskStore((state) => state.addTask)
addTask(task)
`,
  },
]
