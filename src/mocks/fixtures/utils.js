// 產生距今 n 天前的 ISO 時間字串
export const daysAgo = (n, hour = 10) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

export const dateOnly = (n) => daysAgo(n).slice(0, 10)

// 依序輪流取值
export const pick = (arr, i) => arr[i % arr.length]
