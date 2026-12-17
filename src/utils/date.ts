const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatTaskDate(timestamp: number): string {
  return dateFormatter.format(new Date(timestamp))
}
