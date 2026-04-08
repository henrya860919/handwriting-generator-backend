import 'dotenv/config'
import { app } from './app.js'

const PORT = process.env.PORT ?? 3004
const HOST = process.env.HOST ?? '0.0.0.0'

app.listen(Number(PORT), HOST, () => {
  console.log(`\nhandwriting-generator-backend running on http://localhost:${PORT}`)
})
