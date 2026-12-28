export function setupVoice({ status, result, error }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  let active
  return function toggle() {
    if (active) {
      active.stop()
      return
    }
    if (!window.isSecureContext) return error('Hãy mở bằng HTTPS hoặc localhost để dùng micro.')
    if (!Recognition) return error('Trình duyệt này chưa hỗ trợ nhận dạng giọng nói. Hãy thử Chrome hoặc nhập lệnh bên dưới.')
    try {
      const recognition = new Recognition()
      recognition.lang = 'vi-VN'
      recognition.continuous = false
      recognition.interimResults = true
      let handled = false
      recognition.onstart = () => status(true, 'Đang nghe…')
      recognition.onresult = (event) => {
        if (handled) return
        const part = event.results[event.resultIndex]
        const text = part[0].transcript.trim()
        if (part.isFinal && text) {
          handled = true
          status(true, 'Đang xử lý…')
          result(text)
          recognition.stop()
        } else status(true, text || 'Đang nghe…')
      }
      recognition.onerror = (event) => {
        if (handled) return
        handled = true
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
        active = null
        status(false)
        if (!handled) error('Chưa nghe được lệnh. Bạn thử nói lại nhé.')
      }
      recognition.start()
      active = recognition
      status(true, 'Đang kết nối…')
    } catch {
      active = null
      status(false)
      error('Không khởi động được micro. Bạn có thể nhập lệnh bên dưới.')
    }
  }
}
