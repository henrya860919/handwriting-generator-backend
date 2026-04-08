import type { Request, Response, NextFunction } from 'express'
import { Prisma } from '@prisma/client'
import { AppError } from '../shared/errors.js'

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: { code: err.code, message: err.message } })
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: { code: 'CONFLICT', message: 'Data conflict.' } })
      return
    }
    if (err.code === 'P2003') {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Related record not found.' } })
      return
    }
  }

  console.error('[500]', err)

  const message =
    process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err instanceof Error
        ? err.message
        : 'Internal server error'

  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message } })
}
