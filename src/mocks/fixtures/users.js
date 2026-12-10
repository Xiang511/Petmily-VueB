// 會員假資料：欄位對應 /api/Users 回應
export const createUsers = () =>
  Array.from({ length: 25 }, (_, i) => {
    const id = i + 1
    return {
      userId: id,
      name: `測試會員${id}`,
      photo: '',
      job: id % 2 ? '工程師' : '設計師',
      phone: `0912-000-${String(id).padStart(3, '0')}`,
      birthday: '1995-01-01',
      city: id % 2 ? '台北市' : '高雄市',
      point: id * 10,
      note: '',
      hasPriorExp: id % 3 === 0,
      status: true,
      isSubscribe: id % 2 === 0,
      isVerify: id % 4 !== 0,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    }
  })

export const mockAdmin = { userId: 0, name: 'Mock 管理員', photo: '' }
