import { daysAgo, pick } from './utils'

export const systems = [
  { systemId: 1, systemName: '後台管理' },
  { systemId: 2, systemName: '寵物護照' },
  { systemId: 3, systemName: '遊戲系統' },
]

export const roles = [
  { roleId: 1, roleName: 'Admin' },
  { roleId: 2, roleName: 'Editor' },
  { roleId: 3, roleName: 'Viewer' },
]

export const createPermissions = () => {
  const rows = []
  let mappingId = 1
  for (let userId = 1; userId <= 6; userId++) {
    for (let s = 0; s <= userId % 3; s++) {
      const system = systems[s]
      const role = pick(roles, userId + s)
      rows.push({
        mappingId: mappingId++,
        userId,
        userName: `測試會員${userId}`,
        systemId: system.systemId,
        systemName: system.systemName,
        roleId: role.roleId,
        roleName: role.roleName,
        updatedAt: daysAgo(userId + s),
      })
    }
  }
  return rows
}

const places = [
  {
    city: '高雄市',
    region: 'Kaohsiung',
    country: 'Taiwan',
    latitude: 22.6273,
    longitude: 120.3014,
  },
  { city: '台北市', region: 'Taipei', country: 'Taiwan', latitude: 25.033, longitude: 121.5654 },
  { city: '台中市', region: 'Taichung', country: 'Taiwan', latitude: 24.1477, longitude: 120.6736 },
]

export const createLogins = () => {
  const make = (i, deviceInfo) => ({
    userId: (i % 5) + 1,
    userName: `測試會員${(i % 5) + 1}`,
    loginTime: daysAgo(i, 9 + (i % 8)),
    ipaddress: `203.0.113.${10 + i}`,
    deviceInfo,
    ...pick(places, i),
  })
  return {
    successful: Array.from({ length: 12 }, (_, i) => make(i, 'Chrome 120 / Windows 11')),
    // 失敗紀錄的原因放在 deviceInfo，格式為「裝置 | Reason: 原因」
    failed: Array.from({ length: 6 }, (_, i) =>
      make(i, `Chrome 120 / Windows 11 | Reason: ${pick(['帳號或密碼錯誤', '驗證碼錯誤'], i)}`),
    ),
  }
}
