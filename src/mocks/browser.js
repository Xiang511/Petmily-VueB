import { setupWorker } from 'msw/browser'

import { handlers } from './handlers'
import { installDebugHelpers } from './jwt'

installDebugHelpers()

export const worker = setupWorker(...handlers)
