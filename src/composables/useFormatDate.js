// 客服系統列表共用的日期格式與序號計算

// 後端沒有資料時會回傳 0001-01-01，視為空值
export const formatDate = (dateStr) => {
  if (!dateStr || String(dateStr).startsWith('0001')) return '-'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return '-'
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 每頁筆數（與後端分頁預設一致）
export const PAGE_SIZE = 10

// 列表序號：依目前頁碼與列索引換算
export const rowNumber = (currentPage, index, pageSize = PAGE_SIZE) =>
  (currentPage - 1) * pageSize + index + 1
