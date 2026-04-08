import type { Request } from 'express'
import { AppError } from '../shared/errors.js'

function first(v: string | string[] | undefined): string | undefined {
  if (v === undefined) return undefined
  return Array.isArray(v) ? v[0] : v
}

/** Express 5：路由參數可能是 string | string[] */
export function paramToken(req: Request): string {
  const t = first(req.params.token)
  if (typeof t !== 'string' || !t.length) {
    throw new AppError(400, 'VALIDATION_ERROR', 'token required')
  }
  return t
}

export function paramCharacter(req: Request): string {
  const c = first(req.params.character)
  if (typeof c !== 'string' || !c.length) {
    throw new AppError(400, 'VALIDATION_ERROR', 'character required')
  }
  try {
    return decodeURIComponent(c)
  } catch {
    throw new AppError(400, 'VALIDATION_ERROR', 'invalid character param')
  }
}
