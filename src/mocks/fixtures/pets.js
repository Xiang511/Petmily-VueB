import { dateOnly, daysAgo, pick } from './utils'

const names = ['小白', '花花', '黑皮', '米克斯', '大吉', '奶茶', '豆豆', '露露']

export const createPets = () =>
  names.map((name, i) => ({
    petId: i + 1,
    speciesId: (i % 2) + 1,
    name,
    gender: i % 2 ? '公' : '母',
    size: pick(['小型', '中型', '大型'], i),
    coatColor: pick(['白色', '黑色', '黃色', '三花'], i),
    photo: '',
    currentStatus: pick(['待領養', '已領養', '照護中'], i),
    behavioralTraits: '親人、活潑',
    isHighMaintenance: i % 3 === 0,
    note: '',
    isDesex: i % 2 === 0,
    createdAt: dateOnly(60 - i),
    updatedAt: dateOnly(5),
  }))

export const createAdoptions = () =>
  Array.from({ length: 6 }, (_, i) => ({
    adoptionId: i + 1,
    name: names[i],
    petId: i + 1,
    userId: i + 1,
    applyDate: dateOnly(30 - i),
    adoptDate: i % 2 ? dateOnly(20 - i) : '',
    returnDate: '',
    returnReason: '',
    status: pick(['待審核', '已通過', '已領養', '已退件'], i),
    followUpDeadline: dateOnly(-30),
  }))

export const createMissingReports = () =>
  Array.from({ length: 6 }, (_, i) => ({
    reportId: i + 1,
    name: names[i],
    petId: i + 1,
    userId: i + 1,
    lastSeenDate: dateOnly(i + 1),
    isActive: i % 3 !== 0,
    lastSeenLat: 22.615 + i * 0.01,
    lastSeenLng: 120.2975 + i * 0.01,
    lostLocation: pick(['高雄市左營區', '高雄市鼓山區', '高雄市三民區'], i),
    createdAt: dateOnly(i + 1),
    updatedAt: dateOnly(i),
  }))

// 護照列表（含詳情欄位：醫療明細與疫苗紀錄）
export const createPassports = () =>
  Array.from({ length: 6 }, (_, i) => ({
    passportId: i + 1,
    petId: i + 1,
    name: names[i],
    weight: 3 + i,
    note: '',
    recordType: pick(['疫苗', '就醫', '健檢'], i),
    recordDate: dateOnly(10 + i),
    createdAt: dateOnly(10 + i),
    updatedAt: dateOnly(i),
    medicalDetailId: i + 1,
    treatmentLocation: '高雄動物醫院',
    disease: pick(['皮膚炎', '腸胃炎', '健康檢查'], i),
    diseaseTreatment: '口服藥物，持續觀察',
    treatmentTime: daysAgo(10 + i),
    treatmentUpdatedAt: daysAgo(9 + i),
    historyId: i + 1,
    type: pick(['八合一', '狂犬病', '六合一'], i),
    vaccinationLocation: '高雄動物醫院',
    vaccinationTime: daysAgo(20 + i),
    vaccinationCreatedAt: daysAgo(20 + i),
    vaccinationUpdatedAt: daysAgo(19 + i),
  }))
