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

function voiceFixture(t, configure = () => {}, result = () => {}) {
  const recognizers = [], statuses = [], errors = []
  class Recognition {
    constructor() { recognizers.push(this); configure(this) }
    start() { this.onstart() }
    stop() { this.stopped = true }
    hear(transcript = 'bật đèn', isFinal = true) {
      this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript }], { isFinal })] })
    }
  }
  globalThis.window = { isSecureContext: true, SpeechRecognition: Recognition }
  t.after(() => { delete globalThis.window })
  const mic = setupVoice({ status: (...args) => statuses.push(args), error: text => errors.push(text), result })
  return { mic, recognizers, statuses, errors }
}

test('Cancelling listening clears the microphone without a missing-command error', t => {
  const commands = []
  const { mic, recognizers, statuses, errors } = voiceFixture(t, undefined, text => commands.push(text))
  mic()
  const first = recognizers[0]
  mic()
  assert.equal(first.stopped, true)
  assert.equal(statuses.at(-1)[0], false)
  first.hear()
  first.onerror({ error: 'aborted' })
  first.onend()
  assert.deepEqual(commands, [])
  assert.deepEqual(errors, [])
  mic()
  assert.equal(recognizers.length, 2)
  first.onstart()
  first.onend()
  assert.equal(statuses.at(-1)[0], true)
  mic()
})

test('Synchronous recognition end during start leaves the microphone ready to retry', t => {
  const { mic, recognizers, statuses, errors } = voiceFixture(t, recognition => {
    recognition.start = function () { this.onstart(); this.onend() }
  })
  mic()
  assert.equal(statuses.at(-1)[0], false)
  assert.equal(errors.length, 1)
  mic()
  assert.equal(recognizers.length, 2)
  assert.equal(statuses.at(-1)[0], false)
  assert.equal(errors.length, 2)
})

test('Recognition errors release the microphone before an end event arrives', t => {
  const { mic, recognizers, statuses, errors } = voiceFixture(t)
  mic()
  recognizers[0].onerror({ error: 'audio-capture' })
  assert.equal(statuses.at(-1)[0], false)
  assert.equal(errors.length, 1)
  mic()
  assert.equal(recognizers.length, 2)
  recognizers[0].onend()
  assert.equal(statuses.at(-1)[0], true)
  assert.equal(errors.length, 1)
  mic()
})

test('A rejected recognition start ignores late callbacks and can retry', t => {
  const { mic, recognizers, statuses, errors } = voiceFixture(t, recognition => {
    recognition.start = () => { throw new Error('Microphone busy') }
  })
  mic()
  assert.equal(statuses.at(-1)[0], false)
  recognizers[0].onstart()
  recognizers[0].onend()
  assert.equal(statuses.at(-1)[0], false)
  assert.equal(errors.length, 1)
  mic()
  assert.equal(recognizers.length, 2)
})

test('A failed command callback still releases the microphone', t => {
  const { mic, recognizers, statuses } = voiceFixture(t, undefined, () => { throw new Error('Command failed') })
  mic()
  assert.throws(() => recognizers[0].hear(), /Command failed/)
  assert.equal(recognizers[0].stopped, true)
  assert.equal(statuses.at(-1)[0], false)
  mic()
  assert.equal(recognizers.length, 2)
  mic()
})
