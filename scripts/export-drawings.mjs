import { mkdir, writeFile } from 'node:fs/promises'
import { technicalSheets, technicalSheetMarkup, technicalPrintDocument, technicalScheduleCsv } from '../src/technical-drawings.js'

const directory = new URL('../public/drawings/', import.meta.url)
await mkdir(directory, { recursive: true })
await Promise.all([
  ...technicalSheets.map(sheet => writeFile(new URL(sheet.code + '.svg', directory), technicalSheetMarkup(sheet.id), 'utf8')),
  writeFile(new URL('index.html', directory), technicalPrintDocument(), 'utf8'),
  writeFile(new URL('device-schedule.csv', directory), technicalScheduleCsv(), 'utf8'),
])
console.log('Đã xuất 6 tờ SVG, bộ bản vẽ A3 HTML và bảng kê CSV vào public/drawings/.')
console.log('Mở index.html rồi In / Lưu PDF để cập nhật bản PDF khi mô hình thay đổi.')
