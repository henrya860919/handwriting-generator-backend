import { Router } from 'express'
import projectsRouter from './projects.js'

export const apiRouter = Router()

apiRouter.get('/', (_req, res) => {
  res.json({ data: { message: 'Handwriting Generator API v1' } })
})

apiRouter.use('/projects', projectsRouter)
