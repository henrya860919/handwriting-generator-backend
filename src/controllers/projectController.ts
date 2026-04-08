import { randomBytes } from 'crypto'
import type { Request, Response, NextFunction } from 'express'
import { prisma } from '../lib/prisma.js'
import { paramCharacter, paramToken } from '../lib/route-params.js'
import { AppError } from '../shared/errors.js'
import { CHAR_SET_EN } from '../data/charSet_en.js'
import { CHAR_SET_ZH700_LEGACY } from '../data/charSet_zh700_legacy.js'
import { CHAR_SET_ZH_TW700 } from '../data/charSet_zh_tw700.js'

function resolveCharSet(key: string): string[] {
  if (key === 'en_basic') return [...CHAR_SET_EN]
  if (key === 'zh_tw_700') return [...CHAR_SET_ZH_TW700]
  if (key === 'zh_700') return [...CHAR_SET_ZH700_LEGACY]
  throw new AppError(
    400,
    'INVALID_CHAR_SET',
    'charSet must be en_basic, zh_tw_700, or zh_700 (legacy simplified)',
  )
}

export async function listProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const rows = await prisma.project.findMany({
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { glyphs: true } } },
    })

    const projects = rows.map((p) => ({
      id: p.id,
      token: p.token,
      fontName: p.fontName,
      charSet: p.charSet,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
      glyphCount: p._count.glyphs,
      charSetSize: resolveCharSet(p.charSet).length,
    }))

    res.json({ projects })
  } catch (err) {
    next(err)
  }
}

export async function createProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { fontName, charSet } = req.body as Record<string, unknown>

    if (!fontName || typeof fontName !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'fontName required')
    }
    if (!charSet || typeof charSet !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'charSet required')
    }
    resolveCharSet(charSet)

    const token = randomBytes(16).toString('hex')
    const project = await prisma.project.create({
      data: { token, fontName: fontName.slice(0, 100), charSet },
    })

    res.json({ token, projectId: project.id })
  } catch (err) {
    next(err)
  }
}

export async function getProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = paramToken(req)

    const project = await prisma.project.findUnique({
      where: { token },
      include: { glyphs: true },
    })
    if (!project) throw new AppError(404, 'NOT_FOUND', 'Project not found')

    const charSet = resolveCharSet(project.charSet)
    const glyphs: Record<string, string> = {}
    for (const row of project.glyphs) {
      glyphs[row.glyphChar] = row.svgPath
    }

    res.json({
      projectId: project.id,
      fontName: project.fontName,
      charSetKey: project.charSet,
      charSet,
      glyphs,
    })
  } catch (err) {
    next(err)
  }
}

export async function putGlyph(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = paramToken(req)
    const { character, svgPath } = req.body as Record<string, unknown>

    if (typeof character !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'character required')
    }
    if (typeof svgPath !== 'string') {
      throw new AppError(400, 'VALIDATION_ERROR', 'svgPath required')
    }

    const project = await prisma.project.findUnique({
      where: { token },
      select: { id: true, charSet: true },
    })
    if (!project) throw new AppError(404, 'NOT_FOUND', 'Project not found')

    const allowed = new Set(resolveCharSet(project.charSet))
    if (!allowed.has(character)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'character not in set')
    }

    await prisma.glyph.upsert({
      where: { projectId_glyphChar: { projectId: project.id, glyphChar: character } },
      create: { projectId: project.id, glyphChar: character, svgPath },
      update: { svgPath },
    })

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
}

export async function deleteGlyph(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = paramToken(req)
    const decoded = paramCharacter(req)

    const project = await prisma.project.findUnique({
      where: { token },
      select: { id: true },
    })
    if (!project) throw new AppError(404, 'NOT_FOUND', 'Project not found')

    await prisma.glyph.deleteMany({
      where: { projectId: project.id, glyphChar: decoded },
    })

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
}

export async function deleteProject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = paramToken(req)

    const deleted = await prisma.project.deleteMany({
      where: { token },
    })
    if (deleted.count === 0) throw new AppError(404, 'NOT_FOUND', 'Project not found')

    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
}
