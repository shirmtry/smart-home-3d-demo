import './export-drawings.mjs'
import { access, copyFile, mkdtemp, readFile, rm } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { basename, dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'

const candidates = [
  process.env.DRAWINGS_BROWSER,
  join(process.env.ProgramFiles || 'C:/Program Files', 'Google/Chrome/Application/chrome.exe'),
  join(process.env['ProgramFiles(x86)'] || 'C:/Program Files (x86)', 'Microsoft/Edge/Application/msedge.exe'),
  '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean)
let browser
for (const candidate of candidates) {
  try { await access(candidate); browser = candidate; break } catch { /* Try the next installed browser. */ }
}
if (!browser) throw new Error('Cần Chrome hoặc Edge. Đặt DRAWINGS_BROWSER thành đường dẫn trình duyệt, hoặc mở public/drawings/index.html để in PDF.')

const output = new URL('../public/drawings/nha-minh-bo-ban-ve.pdf', import.meta.url)
const tempRoot = resolve(tmpdir())
const profile = await mkdtemp(join(tempRoot, 'nha-minh-drawings-'))
try {
  const run = spawnSync(browser, [
    '--headless=new', '--disable-gpu', '--disable-extensions', '--no-first-run',
    '--disable-background-networking', '--no-pdf-header-footer',
    '--user-data-dir=' + profile, '--print-to-pdf=' + fileURLToPath(output),
    new URL('../public/drawings/index.html', import.meta.url).href,
  ], { windowsHide:true, timeout:60000, encoding:'utf8', maxBuffer:1024 * 1024 })
  if (run.error || run.status !== 0) throw run.error || new Error('Không thể xuất PDF: ' + (run.stderr || run.status))
  const pdf = await readFile(output)
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length
  if (pdf.subarray(0, 5).toString() !== '%PDF-' || pages !== 6) throw new Error('PDF xuất ra chưa đủ sáu trang. Kiểm tra bản HTML.')
  await copyFile(output, new URL('../public/drawings/nha-minh-technical-drawings.pdf', import.meta.url))
  console.log('Đã tạo PDF 6 trang A3: public/drawings/nha-minh-bo-ban-ve.pdf')
} finally {
  // Only remove the temporary browser profile created by this script.
  if (dirname(resolve(profile)) === tempRoot && basename(profile).startsWith('nha-minh-drawings-')) {
    await rm(profile, { recursive:true, force:true, maxRetries:5, retryDelay:300 })
  }
}
