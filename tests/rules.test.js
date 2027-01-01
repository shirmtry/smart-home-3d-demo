import test from 'node:test'
import assert from 'node:assert/strict'
import { seedRules, validRule, ruleText, scenarioRules } from '../src/rules.js'

const base = () => ({ id: 'validation', name: 'Quy tắc hợp lệ', enabled: true, trigger: { type: 'manual' }, conditions: [], actions: [{ type: 'set', id: 'light', value: true }] })

test('Từ chối dữ liệu quy tắc hỏng mà không làm lỗi trình dựng giao diện', () => {
  const invalid = [null, [], {}, { ...base(), trigger: null }, { ...base(), actions: [null] }, { ...base(), conditions: [null] },
    { ...base(), id: ' ' }, { ...base(), logic: 'MAYBE' }, { ...base(), cooldownSeconds: -1 },
    { ...base(), trigger: { type: 'manual', forSeconds: 5 } },
    { ...base(), trigger: { type: 'time', at: '07:00', forSeconds: 5 } },
    { ...base(), trigger: { type: 'sensor', id: 'light', op: '==', value: true } },
    { ...base(), trigger: { type: 'sensor', id: 'smoke', op: '==', value: 'unknown' } },
    { ...base(), trigger: { type: 'sensor', id: 'smoke', op: '==', value: 'alarm', ids: ['smoke', 'light'] } },
  ]
  for (const rule of invalid) assert.equal(validRule(rule), false, JSON.stringify(rule))
  for (const rule of [...seedRules(), ...scenarioRules, base()]) {
    assert.equal(validRule(rule), true, rule.name)
    assert.equal(typeof ruleText(rule), 'string')
  }
})

test('Kiểm tra miền giá trị và kiểu của điều kiện được lưu', () => {
  for (const condition of [
    { type: 'day', days: [-1, 7] }, { type: 'day', days: [] }, { type: 'day', days: ['1'] },
    { type: 'time', start: '*:00', end: '23:00' },
    { type: 'location', radius: -10, inside: true }, { type: 'location', radius: 100, inside: 'yes' },
    { type: 'number', id: 'light', op: '>', value: 1 }, { type: 'state', id: 'humidity', op: '==', value: 62 },
    { type: 'state', id: 'door', op: 'is_locked' }, { type: 'weather', value: 'sun', not: 'yes' },
  ]) assert.equal(validRule({ ...base(), conditions: [condition] }), false, JSON.stringify(condition))
})

test('Kiểm tra dữ liệu hành động trước khi nhận hoặc nạp quy tắc', () => {
  for (const action of [
    { type: 'set', id: 'light', value: 'on' }, { type: 'set', id: 'lock', value: 'bad' },
    { type: 'set', id: 'smoke', value: 'normal' }, { type: 'value', key: 'mode', value: 'bad' },
    { type: 'value', key: 'speed', value: 4 }, { type: 'setZoneTarget', zoneId: 'phong-khach', value: 33 },
    { type: 'notify', text: ' ' }, { type: 'alarm' }, { type: 'delay', seconds: 0 },
  ]) assert.equal(validRule({ ...base(), actions: [action] }), false, JSON.stringify(action))
})
