import { useDailyTip } from '../hooks/useDailyTip'
import { RotateIcon, SparklesIcon } from './icons'

export function DailyTip() {
  const tipState = useDailyTip()
  const isLoading = tipState.status === 'loading'

  return (
    <section className={`side-card daily-tip${isLoading ? ' is-loading' : ''}`}>
      <div className="side-card__head">
        <span className="side-card__icon side-card__icon--amber">
          <SparklesIcon width={17} height={17} />
        </span>
        <span className="side-card__kicker">每日提示</span>
        <button
          type="button"
          className={`icon-button refresh-button${isLoading ? ' is-spinning' : ''}`}
          onClick={tipState.refresh}
          disabled={isLoading}
          aria-label="换一条提示"
          title="换一条提示"
        >
          <RotateIcon width={15} height={15} />
        </button>
      </div>

      <div className="daily-tip__body" aria-live="polite">
        {tipState.status === 'loading' && (
          <div className="tip-skeleton" aria-label="正在加载提示">
            <span className="skeleton-line skeleton-line--short" />
            <span className="skeleton-line" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line--medium" />
          </div>
        )}

        {tipState.status === 'success' && (
          <>
            <span className="daily-tip__tag">{tipState.tip.tag}</span>
            <h3>{tipState.tip.title}</h3>
            <p>{tipState.tip.body}</p>
          </>
        )}

        {tipState.status === 'error' && (
          <p className="daily-tip__error">{tipState.message}</p>
        )}
      </div>

      <p className="daily-tip__foot">
        <code>useEffect</code> + 650ms 模拟请求
      </p>
    </section>
  )
}
