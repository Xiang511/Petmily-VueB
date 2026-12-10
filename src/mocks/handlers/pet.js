import {
  createAdoptions,
  createMissingReports,
  createPassports,
  createPets,
} from '@/mocks/fixtures/pets'

import { createCrudHandlers, fail, ok } from './helpers'
import { http } from './secured'

const pets = createPets()
const adoptions = createAdoptions()
const missingReports = createMissingReports()
const passports = createPassports()

export const petHandlers = [
  ...createCrudHandlers('/api/Pet', pets, 'petId'),
  ...createCrudHandlers('/api/AdoptionRecord', adoptions, 'adoptionId'),
  ...createCrudHandlers('/api/MissingReports', missingReports, 'reportId'),
  ...createCrudHandlers('/api/PassPort', passports, 'passportId'),

  // 護照詳情（醫療明細與疫苗紀錄）
  http.get('/api/PassPort/:id/detail', ({ params }) => {
    const row = passports.find((p) => String(p.passportId) === String(params.id))
    return row ? ok(row) : fail('找不到資料', 404)
  }),
]
