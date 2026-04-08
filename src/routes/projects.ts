import { Router } from 'express'
import * as ctrl from '../controllers/projectController.js'

const router = Router()

router.get('/', ctrl.listProjects)
router.post('/', ctrl.createProject)
router.get('/:token', ctrl.getProject)
router.put('/:token/glyphs', ctrl.putGlyph)
router.delete('/:token/glyphs/:character', ctrl.deleteGlyph)
router.delete('/:token', ctrl.deleteProject)

export default router
