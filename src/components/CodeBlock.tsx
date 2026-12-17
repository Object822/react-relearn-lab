import { useEffect, useState } from 'react'
import { CheckIcon, CopyIcon } from './icons'

type CodeLanguage = 'tsx' | 'vue' | 'bash'
type CopyState = 'idle' | 'copied' | 'failed'

interface CodeBlockProps {
  code: string
  title?: string
  language?: CodeLanguage
}

const LANGUAGE_LABEL: Record<CodeLanguage, string> = {
  tsx: 'TSX',
  vue: 'Vue SFC',
  bash: 'Terminal',
}

export function CodeBlock({
  code,
  title = '示例代码',
  language = 'tsx',
}: CodeBlockProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')

  useEffect(() => {
    if (copyState === 'idle') return

    const timer = window.setTimeout(() => setCopyState('idle'), 1600)
    return () => window.clearTimeout(timer)
  }, [copyState])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  return (
    <figure className={`code-block code-block--${language}`}>
      <figcaption className="code-block__head">
        <span className="code-block__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="code-block__title">{title}</span>
        <span className="code-block__lang">{LANGUAGE_LABEL[language]}</span>
        <button
          type="button"
          className="code-copy"
          onClick={handleCopy}
          aria-label={`复制${title}代码`}
        >
          {copyState === 'copied' ? (
            <CheckIcon width={14} height={14} />
          ) : (
            <CopyIcon width={14} height={14} />
          )}
          <span aria-live="polite">
            {copyState === 'idle'
              ? '复制'
              : copyState === 'copied'
                ? '已复制'
                : '复制失败'}
          </span>
        </button>
      </figcaption>
      <pre>
        <code>{code.trim()}</code>
      </pre>
    </figure>
  )
}
