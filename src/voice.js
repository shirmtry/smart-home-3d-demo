export function setupVoice({ status, result, error }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  let active = null
  function finish(session) {
    if (session.ended) return
    session.ended = true
    if (active === session) {
      active = null
      status(false)
    }
  }
  return function toggle() {
    if (active) {
      const session = active
      session.handled = true
      finish(session)
      try {
        if (session.recognition.abort) session.recognition.abort()
        else session.recognition.stop()
      } catch { /* Cancellation has already cleared the microphone state. */ }
      return
    }
    if (!window.isSecureContext) return error('Hãy mở bằng HTTPS hoặc localhost để dùng micro.')
    if (!Recognition) return error('Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Hãy thử Chrome hoặc nhập lệnh bên dưới.')
    let session
    try {
      const recognition = new Recognition()
      recognition.lang = 'vi-VN'
      recognition.continuous = false
      recognition.interimResults = true
      session = { recognition, handled: false, ended: false }
      recognition.onstart = () => {
        if (!session.ended && active === session) status(true, 'Đang nghe…')
      }
      recognition.onresult = (event) => {
        if (session.handled || session.ended || active !== session) return
        const part = event.results[event.resultIndex]
        const text = part[0].transcript.trim()
        if (part.isFinal && text) {
          session.handled = true
          status(true, 'Đang xử lý…')
          try { result(text) } finally {
            finish(session)
            try { recognition.stop() } catch { /* The session may have ended already. */ }
          }
        } else status(true, text || 'Đang nghe…')
      }
      recognition.onerror = (event) => {
        if (session.handled || session.ended || active !== session) return
        session.handled = true
        finish(session)
        const messages = {
          'not-allowed': 'Hãy cho phép truy cập micro trong cài đặt trang rồi thử lại.',
          'service-not-allowed': 'Trình duyệt đang chặn dịch vụ nhận dạng giọng nói.',
          'audio-capture': 'Không tìm thấy micro đang hoạt động. Hãy kiểm tra thiết bị đầu vào.',
          'no-speech': 'Mình chưa nghe rõ. Bạn nhấn micro rồi nói lại nhé.',
          network: 'Không kết nối được dịch vụ giọng nói. Hãy kiểm tra mạng hoặc dùng ô nhập lệnh.',
          'language-not-supported': 'Trình duyệt chưa hỗ trợ nhận dạng tiếng Việt.',
        }
        if (event.error !== 'aborted') error(messages[event.error] || 'Không thể nhận dạng giọng nói. Hãy thử lại.')
      }
      recognition.onend = () => {
        if (session.ended) return
        finish(session)
        if (!session.handled) error('Chưa nghe được lệnh. Bạn thử nói lại nhé.')
      }
      active = session
      status(true, 'Đang kết nối…')
      recognition.start()
    } catch {
      if (session) finish(session)
      else status(false)
      error('Không khởi động được micro. Bạn có thể nhập lệnh bên dưới.')
    }
  }
}
