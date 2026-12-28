import test from 'node:test'
import assert from 'node:assert/strict'
import { setupVoice } from '../src/voice.js'
import { parseCommand, createHome } from '../src/home.js'

test('Web Speech API chỉ thực thi kết quả cuối một lần', () => {
  let recognizer
  class Recognition {
    start() { recognizer = this; this.onstart() }
    stop() { this.onend() }
    hear(transcript, isFinal) {
      this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript }], { isFinal })] })
    }
  }
  globalThis.window = { isSecureContext: true, webkitSpeechRecognition: Recognition }
  const transcript = []
  const home = createHome(() => {})
  let listening = false
  const mic = setupVoice({
    status: active => { listening = active },
    error: assert.fail,
    result(text) {
      transcript.push(text)
      const { id, value } = parseCommand(text)
      home.set(id, value, 'Giọng nói')
    },
  })
  mic()
  assert.equal(recognizer.lang, 'vi-VN')
  assert.equal(listening, true)
  recognizer.hear('bật', false)
  assert.equal(home.state.light, false)
  recognizer.hear('bật đèn', true)
  recognizer.hear('bật đèn', true)
  assert.deepEqual(transcript, ['bật đèn'])
  assert.equal(home.state.light, true)
  assert.equal(listening, false)
  delete globalThis.window
})

test('Thông báo khi không có HTTPS hoặc thiếu Web Speech API', () => {
  const errors = []
  for (const isSecureContext of [false, true]) {
    globalThis.window = { isSecureContext }
    setupVoice({ error: message => errors.push(message) })()
  }
  assert.match(errors[0], /HTTPS/)
  assert.match(errors[1], /chưa hỗ trợ/)
  delete globalThis.window
})
