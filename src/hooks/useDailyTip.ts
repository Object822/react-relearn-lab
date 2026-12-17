import { useCallback, useEffect, useState } from 'react'

export interface DailyTip {
  tag: string
  title: string
  body: string
}

type TipState =
  | { status: 'loading' }
  | { status: 'success'; tip: DailyTip }
  | { status: 'error'; message: string }

const TIPS: DailyTip[] = [
  {
    tag: 'RENDER',
    title: '状态是快照，不是变量',
    body: '每次渲染拿到的 state 都属于那一次渲染。setState 不会修改当前变量，而是请求下一次渲染。',
  },
  {
    tag: 'EFFECT',
    title: '先想“同步什么”',
    body: 'useEffect 不是 created / mounted 的替代品。先问自己：这段代码要和哪个外部系统保持同步？',
  },
  {
    tag: 'STATE',
    title: '不要直接 push',
    body: 'React 用引用比较判断变化。数组要返回新数组，对象要返回新对象，UI 才会更新。',
  },
  {
    tag: 'HOOKS',
    title: 'Hooks 的顺序必须稳定',
    body: '不要在 if、循环或提前 return 之后调用 Hook。React 依靠调用顺序识别每一个状态。',
  },
  {
    tag: 'PROPS',
    title: '数据向下，事件向上',
    body: '父组件传数据和回调，子组件只负责展示与触发事件。这是 React 最基础的组件通信方式。',
  },
]

/**
 * 模拟一次网络请求，演示四件事：
 * 1. loading / success / error 三种状态；
 * 2. useEffect 的依赖与清理函数；
 * 3. 组件卸载后不再 setState；
 * 4. StrictMode 下 Effect 会额外执行一次，用来暴露清理问题。
 */
export function useDailyTip() {
  const [reloadToken, setReloadToken] = useState(0)
  const [state, setState] = useState<TipState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false

    const timer = window.setTimeout(() => {
      if (cancelled) return

      const tip = TIPS[Math.floor(Math.random() * TIPS.length)]
      setState({ status: 'success', tip })
    }, 650)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [reloadToken])

  // “重新请求”是用户事件，所以 loading 状态在事件里设置，
  // 不放进 Effect 做同步 setState。
  const refresh = useCallback(() => {
    setState({ status: 'loading' })
    setReloadToken((token) => token + 1)
  }, [])

  return { ...state, refresh }
}
