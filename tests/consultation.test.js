import test from 'node:test'
import assert from 'node:assert/strict'
import { createConsultationPlan, consultationText, validateConsultationContact } from '../src/consultation.js'

const base = { homeType: 'apartment', area: 100, floors: 1, priorities: ['comfort'], installation: 'new' }

test('Consultation: suggestions scale with area and floors, while apartments stay on one floor', () => {
  const apartment = createConsultationPlan({ ...base, floors: 5 })
  const townhouse = createConsultationPlan({ ...base, homeType: 'townhouse', floors: 3, area: 240 })
  assert.equal(apartment.values.floors, 1)
  assert.equal(apartment.zones, 3)
  assert.equal(townhouse.zones, 6)
  assert.ok(townhouse.lighting.min > apartment.lighting.min)
  assert.ok(townhouse.lighting.max > townhouse.lighting.min)
  assert.match(townhouse.questions[0], /3 tầng/)
  assert.ok(createConsultationPlan({ ...base, area: 300 }).questions.length > apartment.questions.length)
})

test('Consultation: selected needs determine scope and situations without mutating input', () => {
  const input = { ...base, priorities: ['security', 'energy', 'security', 'unknown'] }
  const original = structuredClone(input)
  const plan = createConsultationPlan(input)
  assert.deepEqual(plan.scope.map(item => item.id), ['security', 'energy'])
  assert.deepEqual(plan.values.priorities, ['security', 'energy'])
  assert.ok(plan.scenarios.some(text => text.includes('Vắng nhà')))
  assert.ok(plan.scenarios.some(text => text.includes('Phòng trống')))
  assert.ok(!plan.scenarios.some(text => text.includes('Đi ngủ')))
  assert.deepEqual(input, original)
  input.priorities.push('family')
  assert.deepEqual(plan.values.priorities, ['security', 'energy'])
})

test('Consultation: a starter room has a smaller scope than an entire home with the same area', () => {
  const home = { ...base, homeType: 'townhouse', floors: 4, area: 320 }
  const starter = createConsultationPlan({ ...home, scopeLevel: 'room' })
  const selected = createConsultationPlan({ ...home, scopeLevel: 'rooms' })
  const whole = createConsultationPlan({ ...home, scopeLevel: 'whole' })
  assert.equal(starter.zones, 1)
  assert.ok(starter.lighting.max < selected.lighting.max)
  assert.ok(selected.zones < whole.zones)
  assert.match(starter.scopeLabel, /Một phòng/)
  assert.ok(starter.questions.some(text => text.includes('mở rộng sau này')))
  assert.match(consultationText(starter), /Phạm vi muốn bắt đầu: Một phòng/)
  assert.throws(() => createConsultationPlan({ ...home, scopeLevel: 'unknown' }), RangeError)
})

test('Consultation: renovation starts with existing wiring and a trial area', () => {
  const newBuild = createConsultationPlan(base)
  const renovation = createConsultationPlan({ ...base, installation: 'renovation', priorities: ['family'] })
  assert.match(newBuild.steps[1].title, /trước hoàn thiện/)
  assert.match(renovation.steps[0].title, /nhà đang sử dụng/)
  assert.match(renovation.steps[1].title, /Thử trước/)
  assert.equal(renovation.steps.length, 4)
  assert.equal(renovation.scope[0].id, 'family')
  assert.ok(renovation.scenarios.some(text => text.includes('Ban đêm')))
})

test('Consultation: rejects invalid home data rather than generating a misleading brief', () => {
  for (const bad of [null, [], 'home']) assert.throws(() => createConsultationPlan(bad), TypeError)
  for (const area of [0, 24, 2001, 'not a number', NaN, Infinity]) assert.throws(() => createConsultationPlan({ ...base, area }), RangeError)
  for (const patch of [{ homeType: '__proto__' }, { installation: 'other' }, { priorities: [] }, { priorities: ['missing'] }, { homeType: 'villa', floors: 0 }, { homeType: 'townhouse', floors: 2.5 }]) assert.throws(() => createConsultationPlan({ ...base, ...patch }), RangeError)
  assert.equal(createConsultationPlan({ ...base, area: '25' }).values.area, 25)
  assert.equal(createConsultationPlan({ ...base, area: 2000 }).zones, 32)
})

test('Consultation: optional Vietnamese contact accepts common formatting and rejects invalid content', () => {
  assert.deepEqual(validateConsultationContact().errors, {})
  assert.deepEqual(validateConsultationContact({ name: '  Nguyễn   Thị Ánh  ', phone: '+84 912 345 678' }), { contact: { name: 'Nguyễn Thị Ánh', phone: '+84 912 345 678' }, errors: {} })
  assert.deepEqual(validateConsultationContact({ phone: '0912.345.678' }).errors, {})
  assert.ok(validateConsultationContact({ name: '<script>' }).errors.name)
  assert.ok(validateConsultationContact({ name: 'A'.repeat(81) }).errors.name)
  for (const phone of ['12345', '091234567890', 'hello0912345678', '+1 912 345 678']) assert.ok(validateConsultationContact({ phone }).errors.phone)
})

test('Consultation: downloadable brief includes actual selections and honest next steps', () => {
  const plan = createConsultationPlan({ ...base, homeType: 'townhouse', floors: 3, area: 210, priorities: ['security', 'comfort'], installation: 'renovation', contactName: 'Never persist me', phone: '0912345678' })
  assert.equal(Object.hasOwn(plan.values, 'contactName'), false)
  assert.equal(Object.hasOwn(plan.values, 'phone'), false)
  assert.equal(consultationText(plan).includes('Số điện thoại:'), false)
  const text = consultationText(plan, { name: 'Trần Minh', phone: '0912 345 678' })
  for (const value of ['Trần Minh', '0912 345 678', 'Nhà phố', '210 m² · 3 tầng', 'Nhà đang ở / cải tạo', 'An tâm khi vắng nhà', 'Ánh sáng theo nhịp sinh hoạt', 'Thử trước một khu vực']) assert.ok(text.includes(value), value)
  assert.match(text, /Chưa phải thiết kế/)
  assert.match(text, /Chưa được gửi đến bất kỳ đơn vị tư vấn nào/)
  assert.throws(() => consultationText(plan, { phone: 'invalid' }), RangeError)
})
