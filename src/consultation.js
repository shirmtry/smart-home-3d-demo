const STORAGE_KEY = 'nha-minh-consultation-v1'
const homeTypes = { apartment: 'Căn hộ', townhouse: 'Nhà phố', villa: 'Biệt thự' }
const installationTypes = { new: 'Đang xây / hoàn thiện', renovation: 'Nhà đang ở / cải tạo' }
const priorityLabels = { comfort: 'Tiện nghi mỗi ngày', security: 'An tâm khi vắng nhà', energy: 'Quản lý điện năng', family: 'Dễ dùng cho cả nhà' }
const scopeLabels = { room: 'Một phòng / khu vực trước', rooms: 'Một số phòng ưu tiên', whole: 'Đồng bộ toàn nhà' }
let instanceCount = 0

const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])
const range = (min, max) => `${min}–${max}`
const bulletList = items => `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`

/** A starting brief for discussion, not a surveyed equipment schedule or a quotation. */
export function createConsultationPlan(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Cần thông tin về căn nhà.')
  if (!Object.hasOwn(homeTypes, input.homeType)) throw new RangeError('Chọn loại nhà phù hợp.')
  if (!Object.hasOwn(installationTypes, input.installation)) throw new RangeError('Chọn tình trạng lắp đặt.')
  const area = Number(input.area)
  if (!Number.isFinite(area) || area < 25 || area > 2000) throw new RangeError('Diện tích cần nằm trong khoảng 25–2.000 m².')
  const floors = input.homeType === 'apartment' ? 1 : Number(input.floors ?? 2)
  if (!Number.isInteger(floors) || floors < 1 || floors > 8) throw new RangeError('Số tầng cần nằm trong khoảng 1–8.')
  const scopeLevel = input.scopeLevel ?? 'whole'
  if (!Object.hasOwn(scopeLabels, scopeLevel)) throw new RangeError('Chọn phạm vi muốn bắt đầu.')
  const priorities = Array.isArray(input.priorities) ? Object.keys(priorityLabels).filter(key => input.priorities.includes(key)) : []
  if (!priorities.length) throw new RangeError('Chọn ít nhất một điều bạn ưu tiên.')
  const values = { homeType: input.homeType, area, floors, installation: input.installation, priorities, scopeLevel }
  const wholeHouseZones = Math.min(32, Math.max(3, Math.ceil(area / 40), floors * 2))
  const zones = scopeLevel === 'room' ? 1 : scopeLevel === 'rooms' ? Math.min(4, wholeHouseZones) : wholeHouseZones
  const selectedFloors = scopeLevel === 'whole' ? floors : 1
  const lighting = { min: zones + selectedFloors, max: zones * 2 + selectedFloors }
  const scope = []
  const scenarios = ['Ra khỏi nhà: kiểm tra trạng thái các khu vực đã chọn.']

  if (priorities.includes('comfort')) {
    scope.push({ id: 'comfort', title: 'Ánh sáng theo nhịp sinh hoạt', description: 'Bắt đầu ở phòng khách, phòng ngủ và lối đi thường dùng.', items: ['Chia nhóm đèn theo sinh hoạt; giữ công tắc thao tác trực tiếp.', 'Khảo sát rèm và điều hòa hiện có trước khi chọn bộ điều khiển.'] })
    scenarios.push('Về nhà: bật nhóm đèn đón và đặt trạng thái rèm theo ý bạn.', 'Đi ngủ: tắt đèn sinh hoạt, giữ ánh sáng lối đi cần thiết.')
  }
  if (priorities.includes('security')) {
    scope.push({ id: 'security', title: 'Theo dõi lối vào và sự cố', description: 'Ưu tiên cửa chính, cửa ra ngoài và khu vực có nguy cơ rò nước.', items: ['Khảo sát cảm biến cửa và chuyển động tại lối vào.', 'Xác định vị trí cảnh báo khói, rò nước và người nhận thông báo.'] })
    scenarios.push('Vắng nhà: nhận cảnh báo từ các cảm biến đã thống nhất.')
  }
  if (priorities.includes('energy')) {
    scope.push({ id: 'energy', title: 'Dùng điện theo nhu cầu thực', description: 'Tập trung vào đèn và điều hòa ở những khu vực dùng thường xuyên.', items: ['Khảo sát cảm biến hiện diện và ánh sáng cho khu vực chung.', 'Kiểm tra khả năng đo điện theo thiết bị hoặc nhánh điện; thống nhất quy tắc tắt.'] })
    scenarios.push('Phòng trống: tắt nhóm đèn được chọn sau thời gian chờ phù hợp.')
  }
  if (priorities.includes('family')) {
    scope.push({ id: 'family', title: 'Ai trong nhà cũng dùng được', description: 'Thống nhất thao tác cùng trẻ nhỏ, người lớn tuổi và người giúp việc.', items: ['Giữ công tắc tại chỗ, đặt tên phòng và nút điều khiển dễ hiểu.', 'Khảo sát đèn dẫn lối ban đêm; thống nhất quyền điều khiển cho từng người.'] })
    scenarios.push('Ban đêm: bật đèn dẫn lối với mức sáng được gia đình lựa chọn.')
  }
  const steps = input.installation === 'renovation'
    ? [
        { title: 'Khảo sát nhà đang sử dụng', text: 'Kiểm tra tủ điện, công tắc, đường truyền và thiết bị hiện có; ghi nhận những vị trí cần giữ nguyên.' },
        { title: 'Thử trước một khu vực', text: 'Chọn một phòng để kiểm tra cách dùng và khả năng tương thích trước khi chốt phạm vi toàn nhà.' },
        { title: 'Lắp theo từng khu vực', text: 'Thống nhất thời gian làm việc và các phần cần can thiệp để gia đình chủ động sinh hoạt.' },
        { title: 'Chạy thử cùng gia đình', text: 'Kiểm tra công tắc, các tình huống đã chọn và cách xử lý khi mất mạng; bàn giao hướng dẫn và hỗ trợ.' },
      ]
    : [
        { title: 'Đọc mặt bằng và nhu cầu', text: 'Đánh dấu vị trí đèn, rèm, điều hòa, lối vào và những thói quen cần tự động hóa.' },
        { title: 'Chốt thiết kế trước hoàn thiện', text: 'Phối hợp vị trí công tắc, đường dây, tủ điện và mạng cùng đơn vị điện và nội thất.' },
        { title: 'Duyệt thiết bị và tình huống', text: 'Thử thao tác mẫu, chốt danh mục, phạm vi thi công và báo giá sau khảo sát.' },
        { title: 'Lắp đặt và nghiệm thu', text: 'Kiểm tra từng khu vực, các tình huống đã chọn và cách xử lý khi mất mạng; hướng dẫn cả gia đình sử dụng.' },
      ]
  const questions = [
    input.homeType === 'apartment' ? 'Quy định thi công của tòa nhà và những vị trí được phép can thiệp.' : `Mặt bằng ${floors} tầng và vị trí tủ điện, đường truyền giữa các tầng.`,
    'Số phòng, số cửa ra ngoài, nhóm đèn và thiết bị muốn giữ lại.',
    'Ngân sách dự kiến, thời điểm triển khai và yêu cầu bảo hành, hỗ trợ.',
  ]
  if (scopeLevel !== 'whole') questions.unshift('Xác định những phòng triển khai trước và khả năng mở rộng sau này.')
  if (area >= 250) questions.push('Có cần chia giai đoạn theo tầng hoặc khu vực để chủ động ngân sách không?')
  return { version: 1, values, homeLabel: homeTypes[input.homeType], installationLabel: installationTypes[input.installation], scopeLabel: scopeLabels[scopeLevel], priorityLabels: priorities.map(key => priorityLabels[key]), zones, lighting, scope, scenarios, steps, questions }
}

export function validateConsultationContact({ name = '', phone = '' } = {}) {
  const contact = { name: String(name).trim().replace(/\s+/g, ' '), phone: String(phone).trim() }
  const errors = {}
  if (contact.name && !/^[\p{L}\p{M}][\p{L}\p{M} .'-]{0,79}$/u.test(contact.name)) errors.name = 'Nhập tên bằng chữ, tối đa 80 ký tự.'
  const compactPhone = contact.phone.replace(/[\s().-]/g, '')
  if (contact.phone && !/^(?:0\d{9}|\+84\d{9})$/.test(compactPhone)) errors.phone = 'Nhập số điện thoại dạng 0xxxxxxxxx hoặc +84xxxxxxxxx.'
  return { contact, errors }
}

export function consultationText(plan, contact = {}) {
  const details = validateConsultationContact(contact)
  if (Object.keys(details.errors).length) throw new RangeError(Object.values(details.errors)[0])
  const { values } = plan
  return [
    'NHÀ MÌNH — YÊU CẦU TƯ VẤN NHÀ THÔNG MINH',
    'Bản chuẩn bị trao đổi. Chưa phải thiết kế, khối lượng lắp đặt hay báo giá.',
    '',
    ...(details.contact.name ? [`Người trao đổi: ${details.contact.name}`] : []),
    ...(details.contact.phone ? [`Số điện thoại: ${details.contact.phone}`] : []),
    `Loại nhà: ${plan.homeLabel}`,
    `Tổng diện tích sử dụng: ${values.area} m² · ${values.floors} tầng`,
    `Hiện trạng: ${plan.installationLabel}`,
    `Phạm vi muốn bắt đầu: ${plan.scopeLabel}`,
    `Ưu tiên: ${plan.priorityLabels.join('; ')}`,
    '',
    'PHẠM VI KHỞI ĐẦU ĐỂ KHẢO SÁT',
    `${plan.zones} vùng sinh hoạt gợi ý; khảo sát ${range(plan.lighting.min, plan.lighting.max)} nhóm đèn.`,
    'Ước tính từ diện tích, số tầng và phạm vi đã chọn. Số lượng, vị trí và khả năng tương thích cần xác nhận tại nhà.',
    ...plan.scope.flatMap(item => ['', item.title, item.description, ...item.items.map(text => `- ${text}`)]),
    '', 'TÌNH HUỐNG MUỐN TRẢI NGHIỆM', ...plan.scenarios.map(text => `- ${text}`),
    '', 'LỘ TRÌNH TRIỂN KHAI', ...plan.steps.map((step, index) => `${index + 1}. ${step.title}: ${step.text}`),
    '', 'CẦN TRAO ĐỔI THÊM', ...plan.questions.map(text => `- ${text}`),
    '', 'Bản này được tạo trên thiết bị của bạn. Chưa được gửi đến bất kỳ đơn vị tư vấn nào.',
    'Bạn có thể chủ động gửi tệp cùng mặt bằng và ảnh hiện trạng cho đơn vị mình lựa chọn.', '',
  ].join('\n')
}

function resultMarkup(plan) {
  return `<div class="consultation-result-top"><span class="consultation-eyebrow">Bản yêu cầu khởi đầu</span><span class="consultation-result-badge" data-result-badge>Đã sẵn sàng</span></div>
    <h3 tabindex="-1" data-result-heading>${escapeHtml(plan.homeLabel)} của bạn, theo cách bạn sống.</h3>
    <p class="consultation-result-meta">${plan.values.area} m² toàn nhà · ${plan.values.floors} tầng · ${escapeHtml(plan.installationLabel)}<br>${escapeHtml(plan.scopeLabel)}</p>
    <div class="consultation-metrics"><div><strong>${plan.zones}</strong><span>vùng sinh hoạt gợi ý</span></div><div><strong>${range(plan.lighting.min, plan.lighting.max)}</strong><span>nhóm đèn để khảo sát</span></div><div><strong>${plan.scenarios.length}</strong><span>tình huống để trao đổi</span></div></div>
    <p class="consultation-assumption">Ước tính theo diện tích, số tầng và phạm vi đã chọn. Cần mặt bằng và khảo sát để chốt số lượng, vị trí và thiết bị phù hợp.</p>
    <div class="consultation-scope">${plan.scope.map(item => `<article><h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.description)}</p>${bulletList(item.items)}</article>`).join('')}</div>
    <details class="consultation-plan-details consultation-scenarios"><summary>Những tình huống nên thử <span aria-hidden="true">+</span></summary>${bulletList(plan.scenarios)}</details>
    <details class="consultation-plan-details"><summary>Lộ trình phù hợp với hiện trạng nhà bạn <span aria-hidden="true">+</span></summary><ol>${plan.steps.map(step => `<li><h4>${escapeHtml(step.title)}</h4><p>${escapeHtml(step.text)}</p></li>`).join('')}</ol></details>
    <div class="consultation-result-next"><h4>Chuẩn bị cho buổi tư vấn</h4><p>Tải bản yêu cầu này, bổ sung mặt bằng và ảnh hiện trạng để trao đổi với đơn vị bạn lựa chọn.</p><div class="consultation-actions"><button class="consultation-button" type="button" data-download="text"><span aria-hidden="true">↓</span> Tải yêu cầu tư vấn</button><button class="consultation-json" type="button" data-download="json">Tệp JSON</button></div><p class="consultation-local-note">Tệp được tạo ngay trên thiết bị. Chưa có yêu cầu nào được gửi đi.</p></div>`
}

export function mountConsultation(container, { openDemo } = {}) {
  if (!container) throw new TypeError('Cần phần tử chứa mục tư vấn.')
  const prefix = `consultation-${++instanceCount}`
  let plan = null
  let contact = {}
  let storage
  let storageAvailable = true
  let restored = false
  const listeners = []
  const on = (node, event, callback) => { node.addEventListener(event, callback); listeners.push(() => node.removeEventListener(event, callback)) }
  container.innerHTML = `<section class="consultation wrap" id="tu-van" aria-labelledby="${prefix}-title"><div class="consultation-heading"><div><p class="consultation-eyebrow">Bắt đầu từ ngôi nhà của bạn</p><h2 id="${prefix}-title">Một ngôi nhà thông minh.<br><em>Đúng với điều bạn cần.</em></h2></div><p>Vài lựa chọn để phác thảo phạm vi phù hợp. Bạn sẽ có một bản yêu cầu rõ ràng để bắt đầu buổi tư vấn.</p></div>
    <div class="consultation-layout"><form class="consultation-form" data-consultation-form><div class="consultation-form-intro"><span class="consultation-step">01 — Nhu cầu của bạn</span><span>Không cần để lại liên hệ</span></div>
      <div class="consultation-field-row"><div class="consultation-field"><label for="${prefix}-home">Loại nhà</label><select id="${prefix}-home" name="homeType">${Object.entries(homeTypes).map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select></div><div class="consultation-field"><label for="${prefix}-area">Tổng diện tích sử dụng</label><div class="consultation-input-unit"><input id="${prefix}-area" name="area" type="number" min="25" max="2000" step="1" value="100" required inputmode="numeric" aria-describedby="${prefix}-area-hint"><span aria-hidden="true">m²</span></div></div></div>
      <p class="consultation-hint" id="${prefix}-area-hint">Diện tích cộng dồn của các tầng bạn muốn triển khai, từ 25 đến 2.000 m².</p>
      <div class="consultation-field" data-floors-field hidden><label for="${prefix}-floors">Số tầng muốn triển khai</label><select id="${prefix}-floors" name="floors" disabled>${Array.from({ length: 8 }, (_, i) => `<option value="${i + 1}"${i === 1 ? ' selected' : ''}>${i + 1} tầng</option>`).join('')}</select></div>
      <div class="consultation-field consultation-scope-field"><label for="${prefix}-scope">Phạm vi muốn bắt đầu</label><select id="${prefix}-scope" name="scopeLevel">${Object.entries(scopeLabels).map(([value, label]) => `<option value="${value}"${value === 'whole' ? ' selected' : ''}>${label}</option>`).join('')}</select></div>
      <fieldset class="consultation-priorities"><legend>Bạn muốn ngôi nhà giúp điều gì?</legend><p class="consultation-hint" id="${prefix}-priority-hint">Chọn ít nhất một nhu cầu. Có thể chọn nhiều.</p><div class="consultation-choice-grid">${Object.entries(priorityLabels).map(([value, label], index) => `<label class="consultation-choice"><input type="checkbox" name="priorities" value="${value}"${index === 0 ? ' checked' : ''} aria-describedby="${prefix}-priority-hint"><span class="consultation-choice-mark" aria-hidden="true"></span><span>${label}</span></label>`).join('')}</div></fieldset>
      <fieldset class="consultation-installation"><legend>Nhà bạn đang ở giai đoạn nào?</legend><div class="consultation-radio-grid">${Object.entries(installationTypes).map(([value, label], index) => `<label><input type="radio" name="installation" value="${value}"${index === 0 ? ' checked' : ''} required><span>${label}</span></label>`).join('')}</div></fieldset>
      <details class="consultation-contact"><summary>Thêm tên và số điện thoại vào tệp tải về <span>Không bắt buộc</span></summary><div class="consultation-field-row"><div class="consultation-field"><label for="${prefix}-name">Tên của bạn</label><input id="${prefix}-name" name="contactName" autocomplete="name" maxlength="80" aria-describedby="${prefix}-contact-hint"></div><div class="consultation-field"><label for="${prefix}-phone">Số điện thoại</label><input id="${prefix}-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="24" placeholder="0912 345 678" aria-describedby="${prefix}-contact-hint"></div></div><p class="consultation-hint" id="${prefix}-contact-hint">Chỉ điền vào tệp tải về. Tên và số điện thoại không được lưu trên trình duyệt hoặc gửi đi.</p></details>
      <button class="consultation-button consultation-submit" type="submit">Tạo đề xuất cho nhà tôi <span aria-hidden="true">↗</span></button><p class="consultation-privacy">Khi tạo đề xuất, chỉ lựa chọn về căn nhà được lưu trên trình duyệt này để bạn tiếp tục lần sau.</p><div class="consultation-storage"><p role="status" data-consultation-status></p><button type="button" data-clear-saved hidden>Xóa lựa chọn đã lưu</button></div>
    </form><div class="consultation-preview"><div class="consultation-result" data-consultation-result aria-live="polite"><div class="consultation-empty"><span class="consultation-step">02 — Phác thảo dành cho bạn</span><div class="consultation-paper" aria-hidden="true"><div></div><i></i><i></i><span></span><i></i><i></i></div><h3>Từ ý tưởng đến<br>một phạm vi rõ ràng.</h3><p>Chọn nhu cầu bên cạnh để nhận gợi ý cho chính ngôi nhà của bạn.</p><ol><li><span>01</span> Khu vực và hạng mục ưu tiên</li><li><span>02</span> Lộ trình theo hiện trạng nhà</li><li><span>03</span> Bản yêu cầu để tải về, trao đổi</li></ol></div></div><a class="consultation-demo-link" href="./demo.html" data-consultation-demo><span>Muốn hình dung trước?</span> Trải nghiệm ngôi nhà 3D <span aria-hidden="true">↗</span></a></div></div></section>`

  const form = container.querySelector('[data-consultation-form]')
  const result = container.querySelector('[data-consultation-result]')
  const status = container.querySelector('[data-consultation-status]')
  const clearButton = container.querySelector('[data-clear-saved]')
  const homeField = form.elements.homeType
  const floorField = form.elements.floors
  const nameField = form.elements.contactName
  const phoneField = form.elements.phone
  const priorities = [...form.querySelectorAll('[name="priorities"]')]
  const syncFloors = () => { const apartment = homeField.value === 'apartment'; floorField.disabled = apartment; container.querySelector('[data-floors-field]').hidden = apartment }
  const getValues = () => ({ homeType: homeField.value, area: form.elements.area.value, floors: floorField.value, scopeLevel: form.elements.scopeLevel.value, priorities: priorities.filter(field => field.checked).map(field => field.value), installation: form.elements.installation.value })
  const clearValidity = () => { priorities[0].setCustomValidity(''); nameField.setCustomValidity(''); phoneField.setCustomValidity('') }
  const handleEdit = () => {
    clearValidity()
    if (!plan || result.dataset.stale) return
    result.dataset.stale = 'true'
    result.querySelector('[data-result-badge]').textContent = 'Cần cập nhật'
    result.querySelectorAll('[data-download]').forEach(button => { button.disabled = true })
    status.textContent = 'Bạn đã thay đổi lựa chọn. Tạo lại đề xuất để cập nhật bản tải về.'
  }
  try {
    storage = globalThis.localStorage
    const saved = storage?.getItem(STORAGE_KEY)
    if (saved) {
      let values
      try { values = createConsultationPlan(JSON.parse(saved)).values } catch { storage?.removeItem(STORAGE_KEY) }
      if (values) {
        homeField.value = values.homeType
        form.elements.area.value = values.area
        floorField.value = values.floors
        form.elements.scopeLevel.value = values.scopeLevel
        form.elements.installation.value = values.installation
        priorities.forEach(field => { field.checked = values.priorities.includes(field.value) })
        restored = true
        status.textContent = 'Đã khôi phục lựa chọn về căn nhà. Bạn có thể thay đổi rồi tạo đề xuất mới.'
        clearButton.hidden = false
      }
    }
    if (!storage) storageAvailable = false
  } catch { storageAvailable = false }
  if (!storageAvailable) status.textContent = 'Trình duyệt không cho phép lưu. Bạn vẫn có thể tạo và tải bản yêu cầu.'
  syncFloors()
  on(homeField, 'change', syncFloors)
  on(form, 'input', handleEdit)
  on(form, 'change', handleEdit)
  const showContact = () => { container.querySelector('.consultation-contact').open = true }
  on(nameField, 'invalid', showContact)
  on(phoneField, 'invalid', showContact)
  on(clearButton, 'click', () => {
    try { storage.removeItem(STORAGE_KEY); status.textContent = 'Đã xóa lựa chọn đã lưu trên trình duyệt này.'; clearButton.hidden = true; restored = false }
    catch { status.textContent = 'Chưa thể xóa dữ liệu đã lưu. Bạn có thể xóa trong cài đặt dữ liệu trang web của trình duyệt.' }
  })
  on(form, 'submit', event => {
    event.preventDefault()
    clearValidity()
    if (!priorities.some(field => field.checked)) priorities[0].setCustomValidity('Chọn ít nhất một điều bạn ưu tiên.')
    const checkedContact = validateConsultationContact({ name: nameField.value, phone: phoneField.value })
    if (checkedContact.errors.name) nameField.setCustomValidity(checkedContact.errors.name)
    if (checkedContact.errors.phone) phoneField.setCustomValidity(checkedContact.errors.phone)
    if (checkedContact.errors.name || checkedContact.errors.phone) showContact()
    if (!form.reportValidity()) return
    plan = createConsultationPlan(getValues())
    contact = checkedContact.contact
    result.innerHTML = resultMarkup(plan)
    result.classList.add('has-plan')
    delete result.dataset.stale
    try {
      if (!storageAvailable) throw new Error('Storage unavailable')
      storage.setItem(STORAGE_KEY, JSON.stringify(plan.values))
      status.textContent = 'Đã lưu lựa chọn về căn nhà trên trình duyệt này. Tên và số điện thoại không được lưu. Chưa gửi yêu cầu.'
      clearButton.hidden = false
    } catch { status.textContent = 'Đã tạo đề xuất. Không thể lưu trên trình duyệt; bạn vẫn có thể tải bản yêu cầu.' }
    result.querySelector('[data-result-heading]').focus({ preventScroll: true })
    if (globalThis.matchMedia?.('(max-width: 760px)').matches) result.scrollIntoView({ behavior: globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
  })
  on(result, 'click', event => {
    const button = event.target.closest('[data-download]')
    if (!button || !plan) return
    const isJson = button.dataset.download === 'json'
    const content = isJson ? JSON.stringify({ ...plan, contact, notice: 'Bản chuẩn bị trao đổi, chưa được gửi đến đơn vị tư vấn.' }, null, 2) : '\ufeff' + consultationText(plan, contact)
    const url = URL.createObjectURL(new Blob([content], { type: isJson ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `nha-minh-yeu-cau-tu-van.${isJson ? 'json' : 'txt'}`
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    status.textContent = 'Đã tạo tệp yêu cầu tư vấn để tải về. Bạn chủ động chia sẻ tệp với đơn vị mình lựa chọn; chưa có dữ liệu nào được gửi.'
  })
  const demoLink = container.querySelector('[data-consultation-demo]')
  if (typeof openDemo === 'function') on(demoLink, 'click', event => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return; event.preventDefault(); openDemo(plan) })
  const selectPackage = key => {
    const presets = { starter: { scope: 'room', priorities: ['comfort'], label: 'Khởi đầu thông minh' }, comfort: { scope: 'rooms', priorities: ['comfort', 'energy'], label: 'Sống tiện nghi' }, whole: { scope: 'whole', priorities: ['comfort', 'security', 'energy', 'family'], label: 'Đồng bộ cả nhà' } }
    const preset = Object.hasOwn(presets, key) ? presets[key] : null
    if (!preset) return false
    form.elements.scopeLevel.value = preset.scope
    priorities.forEach(field => { field.checked = preset.priorities.includes(field.value) })
    handleEdit()
    status.textContent = `Đã chọn hướng “${preset.label}”. Cập nhật thông tin căn nhà rồi tạo đề xuất để xem phạm vi phù hợp.`
    return true
  }
  return { getPlan: () => plan, selectPackage, restored, destroy() { listeners.forEach(remove => remove()); container.innerHTML = ''; plan = null; contact = {} } }
}
