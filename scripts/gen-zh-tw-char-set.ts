/**
 * 一次性／維護用：由簡體 legacy 表產生繁體（臺灣）字元表。
 * 執行：npx tsx scripts/gen-zh-tw-char-set.ts
 */
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Converter } from 'opencc-js'
import { CHAR_SET_ZH700_LEGACY } from '../src/data/charSet_zh700_legacy.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

const convert = Converter({ from: 'cn', to: 'tw' })
const converted = CHAR_SET_ZH700_LEGACY.map((c) => convert(c))

const lines = [
  '/**',
  ' * 繁體中文常用 700 字（由簡體頻表經 OpenCC cn→tw 轉換；新專案預設字庫）。',
  ' */',
  'export const CHAR_SET_ZH_TW700: string[] = [',
  ...converted.map((c) => `  ${JSON.stringify(c)},`),
  ']',
  '',
].join('\n')

writeFileSync(join(root, 'src/data/charSet_zh_tw700.ts'), lines, 'utf8')
console.log('Wrote', converted.length, 'chars to src/data/charSet_zh_tw700.ts')

const set = new Set(converted)
if (set.size !== converted.length) {
  console.warn('Warning: duplicate entries after conversion:', converted.length - set.size)
}
