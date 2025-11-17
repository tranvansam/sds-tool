<template>
  <div class="checkin-container" :class="{ 'mobile': isMobile }">
    <transition name="notification-slide">
      <div v-if="showNotification" class="notification-banner">
        {{ notificationMessage }}
      </div>
    </transition>
    <!-- PC Layout -->
    <div v-if="!isMobile" class="pc-layout">
      <!-- Header -->
      <div class="pc-header">
        <div class="header-left">
          <div class="calendar-icon">📅</div>
          <h1>Check-in Giờ Làm Việc</h1>
        </div>
        <div class="header-right">
          <div class="user-icon">👤</div>
        </div>
      </div>

      <!-- Main Content Card -->
      <div class="main-card">
        <!-- Tabs -->
        <div class="tabs">
          <button 
            :class="['tab-btn', { active: activeTab === 'checkin' }]"
            @click="activeTab = 'checkin'"
          >
            Check-in
          </button>
          <button 
            :class="['tab-btn', { active: activeTab === 'history' }]"
            @click="activeTab = 'history'"
          >
            Lịch sử
          </button>
        </div>

        <!-- Check-in Tab Content -->
        <div v-if="activeTab === 'checkin'" class="tab-content">
          <!-- Current Time -->
          <div class="current-time-section">
            <p class="time-label">lúc {{ currentTime }} {{ currentDate }}</p>
          </div>

          <!-- Check-in Info Display -->
          <div v-if="lastCheckIn" class="checkin-display">
            <div class="checkin-time-box" @click="openEditTimeModal">
              <span class="checkin-label">Check-in:</span>
              <span class="checkin-time">{{ lastCheckIn.time }}</span>
            </div>
            <div v-if="lastCheckIn.expectedCheckoutTime" class="checkout-time-box">
              <span class="checkout-label">Giờ về:</span>
              <span class="checkout-time">{{ lastCheckIn.expectedCheckoutTime }}</span>
            </div>
          </div>
          <div v-else class="empty-checkin">
            <p>Chưa có check-in hôm nay</p>
          </div>

          <!-- Action Buttons -->
          <div class="action-buttons">
            <button 
              @click="handleCheckIn" 
              class="action-btn checkin-action"
              :disabled="isProcessing"
            >
              Check-in
            </button>
            <button 
              @click="openManualEntryModal" 
              class="action-btn manual-action"
            >
              Nhập tay
            </button>
          </div>
        </div>

        <!-- History Tab Content -->
        <div v-if="activeTab === 'history'" class="tab-content">
          <div class="history-header">
            <h2>Lịch sử Check-in</h2>
            <button 
              v-if="checkIns.length > 0" 
              @click="confirmClear" 
              class="clear-btn"
            >
              Xóa tất cả
            </button>
          </div>

          <div v-if="checkIns.length === 0" class="empty-history">
            <p>Chưa có lịch sử check-in nào</p>
          </div>

          <div v-else class="table-container">
            <table class="history-table">
              <thead>
                <tr>
                  <th>STT</th>
                  <th>Ngày</th>
                  <th>Giờ check-in</th>
                  <th>Giờ về dự kiến</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="(record, index) in sortedCheckIns" 
                  :key="record.id"
                >
                  <td class="stt-cell">{{ index + 1 }}</td>
                  <td class="date-cell">{{ record.date }}</td>
                  <td class="time-cell">{{ record.time }}</td>
                  <td class="checkout-cell">
                    <span v-if="record.expectedCheckoutTime" class="checkout-time">
                      {{ record.expectedCheckoutTime }}
                    </span>
                    <span v-else class="no-time">-</span>
                  </td>
                  <td class="action-cell">
                    <button 
                      @click="confirmDelete(record.id, record.date, record.time)"
                      class="delete-btn"
                      title="Xóa"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Layout -->
    <div v-else class="mobile-layout">
      <div class="header">
        <h1>Check-in Công ty</h1>
        <p class="current-time">{{ currentTime }}</p>
        <p class="current-date">{{ currentDate }}</p>
      </div>

      <div class="checkin-section">
        <button 
          @click="handleCheckIn" 
          class="checkin-btn checkin-btn-primary mobile-btn"
          :disabled="isProcessing"
        >
          <span class="btn-icon">✓</span>
          <span class="btn-text">Check-in</span>
        </button>
        <button 
          @click="openManualEntryModal" 
          class="checkin-btn mobile-manual-btn"
        >
          <span class="btn-icon">⌚</span>
          <span class="btn-text">Nhập tay</span>
        </button>
      </div>

      <div v-if="lastCheckIn" class="checkin-info-mobile">
        <div class="info-row editable" @click="openEditTimeModal">
          <span class="info-label">Check-in:</span>
          <span class="info-value">{{ lastCheckIn.time }}</span>
        </div>
        <div v-if="lastCheckIn.expectedCheckoutTime" class="info-row highlight">
          <span class="info-label">Giờ về:</span>
          <span class="info-value expected-time">{{ lastCheckIn.expectedCheckoutTime }}</span>
        </div>
      </div>

      <div class="today-stats-mobile">
        <h2>Hôm nay</h2>
        <div class="stat-card-mobile">
          <div class="stat-value">{{ todayCheckIns.length }}</div>
          <div class="stat-label">Lần check-in</div>
        </div>
      </div>

      <div class="quick-actions">
        <router-link to="/history" class="link-btn">
          Xem lịch sử →
        </router-link>
      </div>
    </div>

    <!-- Edit Time Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click="closeEditModal">
      <div class="modal-content" @click.stop>
        <h3>Chỉnh sửa giờ check-in</h3>
        <div class="time-input-group">
          <label>Giờ:</label>
          <input 
            type="time" 
            v-model="editTimeValue"
            class="time-input"
          />
        </div>
        <div class="modal-actions">
          <button @click="saveEditTime" class="modal-btn save-btn">Lưu</button>
          <button @click="closeEditModal" class="modal-btn cancel-btn">Hủy</button>
        </div>
      </div>
    </div>

    <!-- Manual Entry Modal -->
    <div v-if="showManualModal" class="modal-overlay" @click="closeManualModal">
      <div class="modal-content" @click.stop>
        <h3>Nhập tay giờ check-in</h3>
        <div class="time-input-group">
          <label>Ngày:</label>
          <input 
            type="date" 
            v-model="manualDateValue"
            class="date-input"
          />
        </div>
        <div class="time-input-group">
          <label>Giờ:</label>
          <input 
            type="time" 
            v-model="manualTimeValue"
            class="time-input"
          />
        </div>
        <div class="modal-actions">
          <button @click="saveManualEntry" class="modal-btn save-btn">Lưu</button>
          <button @click="closeManualModal" class="modal-btn cancel-btn">Hủy</button>
        </div>
      </div>
    </div>

    <!-- Confirm Modal -->
    <div v-if="showConfirmModal" class="confirm-modal-overlay" @click="cancelConfirm">
      <div class="confirm-modal-content" @click.stop>
        <div class="confirm-icon">⚠️</div>
        <h3 class="confirm-title">Xác nhận</h3>
        <p class="confirm-message">{{ confirmMessage }}</p>
        <div class="confirm-actions">
          <button @click="executeConfirm" class="confirm-btn confirm-btn-primary">
            Xác nhận
          </button>
          <button @click="cancelConfirm" class="confirm-btn confirm-btn-cancel">
            Hủy
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useCheckInStore } from '@/stores/checkin'
import type { CheckInRecord } from '@/stores/checkin'

const checkInStore = useCheckInStore()
const currentTime = ref('')
const currentDate = ref('')
const isProcessing = ref(false)
const isMobile = ref(window.innerWidth <= 768)
const activeTab = ref('checkin')
const showEditModal = ref(false)
const showManualModal = ref(false)
const showConfirmModal = ref(false)
const editTimeValue = ref('')
const manualDateValue = ref('')
const manualTimeValue = ref('')
const editingCheckInId = ref<string | null>(null)
const confirmMessage = ref('')
const confirmCallback = ref<(() => void) | null>(null)
const showNotification = ref(false)
const notificationMessage = ref('')
let notificationTimeout: number | null = null
let checkoutReminderTimeout: number | null = null
let scheduledReminderId: string | null = null

const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('vi-VN')
  currentDate.value = now.toLocaleDateString('vi-VN', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  })
}

const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

let timeInterval: number | null = null

onMounted(() => {
  updateTime()
  timeInterval = window.setInterval(updateTime, 1000)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval)
  }
  window.removeEventListener('resize', handleResize)
  if (notificationTimeout) {
    clearTimeout(notificationTimeout)
    notificationTimeout = null
  }
  if (checkoutReminderTimeout) {
    clearTimeout(checkoutReminderTimeout)
    checkoutReminderTimeout = null
  }
})

const lastCheckIn = computed(() => {
  return checkInStore.sortedCheckIns.find(c => c.type === 'checkin') || null
})

const todayCheckIns = computed(() => checkInStore.todayCheckIns.filter(c => c.type === 'checkin'))

const checkIns = computed(() => 
  checkInStore.checkIns.filter(c => c.type === 'checkin')
)

const sortedCheckIns = computed(() => 
  [...checkIns.value].sort((a, b) => b.timestamp - a.timestamp)
)

const postReminderMessage = (type: string, payload?: Record<string, unknown>) => {
  if (!('serviceWorker' in navigator)) return
  navigator.serviceWorker.ready.then((registration) => {
    registration.active?.postMessage({ type, payload })
  })
}

const cancelCheckoutReminder = (id?: string) => {
  if (checkoutReminderTimeout) {
    clearTimeout(checkoutReminderTimeout)
    checkoutReminderTimeout = null
  }
  const targetId = id || scheduledReminderId
  if (targetId) {
    postReminderMessage('cancel-checkout-reminder', { id: targetId })
  }
  if (!id) {
    scheduledReminderId = null
  }
}

const scheduleCheckoutReminder = (record: CheckInRecord) => {
  cancelCheckoutReminder()
  if (!record.expectedCheckoutTimestamp) return
  const delay = record.expectedCheckoutTimestamp - Date.now()
  if (delay <= 0) {
    showCheckoutReminderNotification(record)
    return
  }

  scheduledReminderId = record.id

  const scheduleLocal = () => {
    if (checkoutReminderTimeout) {
      clearTimeout(checkoutReminderTimeout)
      checkoutReminderTimeout = null
    }
    checkoutReminderTimeout = window.setTimeout(() => {
      showCheckoutReminderNotification(record)
      checkoutReminderTimeout = null
    }, delay)
  }

  const ensurePermission = () => {
    if (!('Notification' in window)) {
      scheduleLocal()
      return Promise.resolve()
    }
    if (Notification.permission === 'granted') {
      scheduleLocal()
      return Promise.resolve()
    }
    if (Notification.permission !== 'denied') {
      return Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          scheduleLocal()
        }
      })
    }
    scheduleLocal()
    return Promise.resolve()
  }

  ensurePermission().then(() => {
    postReminderMessage('schedule-checkout-reminder', {
      id: record.id,
      timestamp: record.expectedCheckoutTimestamp,
      title: 'Đến giờ về',
      body: `Đã đến giờ về (${record.expectedCheckoutTime}).`,
    })
  })
}

watch(lastCheckIn, (record) => {
  if (record) {
    scheduleCheckoutReminder(record)
  } else {
    cancelCheckoutReminder()
  }
}, { immediate: true })

const triggerNotification = (message: string) => {
  notificationMessage.value = message
  showNotification.value = true
  if (notificationTimeout) {
    clearTimeout(notificationTimeout)
  }
  notificationTimeout = window.setTimeout(() => {
    showNotification.value = false
    notificationTimeout = null
  }, 3000)
}

const showCheckoutReminderNotification = (record: CheckInRecord) => {
  const message = `Đến giờ về (${record.expectedCheckoutTime}) rồi!`
  if ('Notification' in window && Notification.permission === 'granted') {
    const notificationOptions: NotificationOptions = {
      body: 'Đã đến giờ kết thúc ca làm, nhớ hoàn tất công việc nhé!',
      icon: '/favicon.ico',
    }
    new Notification('Đến giờ về', notificationOptions)
  }
  triggerNotification(message)
  if (navigator.vibrate) {
    navigator.vibrate([200, 100, 200])
  }
}

const openConfirmModal = (message: string, callback: () => void) => {
  confirmMessage.value = message
  confirmCallback.value = callback
  showConfirmModal.value = true
}

const executeConfirm = () => {
  if (confirmCallback.value) {
    confirmCallback.value()
  }
  closeConfirmModal()
}

const cancelConfirm = () => {
  closeConfirmModal()
}

const closeConfirmModal = () => {
  showConfirmModal.value = false
  confirmMessage.value = ''
  confirmCallback.value = null
}

const confirmClear = () => {
  openConfirmModal(
    'Bạn có chắc chắn muốn xóa tất cả lịch sử check-in?',
    () => {
      checkInStore.clearHistory()
      postReminderMessage('cancel-all-reminders')
    }
  )
}

const confirmDelete = (id: string, date: string, time: string) => {
  openConfirmModal(
    `Bạn có chắc chắn muốn xóa check-in ngày ${date} lúc ${time}?`,
    () => {
      checkInStore.deleteCheckIn(id)
      postReminderMessage('cancel-checkout-reminder', { id })
      if (scheduledReminderId === id) {
        scheduledReminderId = null
        cancelCheckoutReminder(id)
      }
    }
  )
}

const handleCheckIn = async () => {
  isProcessing.value = true
  try {
    const record = checkInStore.addCheckIn('checkin')
    triggerNotification(
      record.expectedCheckoutTime
        ? `Check-in thành công lúc ${record.time}. Giờ về: ${record.expectedCheckoutTime}`
        : `Check-in thành công lúc ${record.time}.`
    )
    if (navigator.vibrate) {
      navigator.vibrate(100)
    }
  } finally {
    setTimeout(() => {
      isProcessing.value = false
    }, 300)
  }
}

const openEditTimeModal = () => {
  if (!lastCheckIn.value) return
  editingCheckInId.value = lastCheckIn.value.id
  // Convert time string to HH:mm format for input
  const timeParts = lastCheckIn.value.time.split(':')
  editTimeValue.value = `${timeParts[0]}:${timeParts[1]}`
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
  editingCheckInId.value = null
  editTimeValue.value = ''
}

const saveEditTime = () => {
  if (!editingCheckInId.value || !editTimeValue.value) return
  
  const timeParts = editTimeValue.value.split(':')
  if (timeParts.length !== 2 || !timeParts[0] || !timeParts[1]) return
  
  const hours = parseInt(timeParts[0])
  const minutes = parseInt(timeParts[1])
  if (isNaN(hours) || isNaN(minutes)) return
  
  const now = new Date()
  const newTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0)
  
  checkInStore.updateCheckInTime(editingCheckInId.value, newTime)
  closeEditModal()
}

const openManualEntryModal = () => {
  const now = new Date()
  const dateStr = now.toISOString().split('T')
  if (dateStr[0]) {
    manualDateValue.value = dateStr[0]
  }
  manualTimeValue.value = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  showManualModal.value = true
}

const closeManualModal = () => {
  showManualModal.value = false
  manualDateValue.value = ''
  manualTimeValue.value = ''
}

const saveManualEntry = () => {
  if (!manualDateValue.value || !manualTimeValue.value) return
  
  const dateParts = manualDateValue.value.split('-')
  const timeParts = manualTimeValue.value.split(':')
  
  if (dateParts.length !== 3 || timeParts.length !== 2) return
  if (!dateParts[0] || !dateParts[1] || !dateParts[2] || !timeParts[0] || !timeParts[1]) return
  
  const year = parseInt(dateParts[0])
  const month = parseInt(dateParts[1])
  const day = parseInt(dateParts[2])
  const hours = parseInt(timeParts[0])
  const minutes = parseInt(timeParts[1])
  
  if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(hours) || isNaN(minutes)) return
  
  const customTime = new Date(year, month - 1, day, hours, minutes, 0)
  
  const record = checkInStore.addCheckIn('checkin', customTime)
  triggerNotification(
    record.expectedCheckoutTime
      ? `Check-in thành công lúc ${record.time}. Giờ về: ${record.expectedCheckoutTime}`
      : `Check-in thành công lúc ${record.time}.`
  )
  closeManualModal()
}
</script>

<style scoped>
.notification-banner {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translate(-50%, 0);
  background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
  color: white;
  padding: 1rem 2rem;
  border-radius: 999px;
  box-shadow: 0 10px 25px rgba(76, 175, 80, 0.3);
  font-weight: 600;
  z-index: 3000;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.notification-slide-enter-active,
.notification-slide-leave-active {
  transition: all 0.3s ease;
}

.notification-slide-enter-from,
.notification-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px);
}

.checkin-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* ========== PC LAYOUT ========== */
.pc-layout {
  width: 100vw;
  padding: 2rem 4rem;
}

.pc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.calendar-icon {
  font-size: 2.5rem;
  background: white;
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.pc-header h1 {
  font-size: 2rem;
  font-weight: 700;
  margin: 0;
  color: white;
}

.user-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}

.main-card {
  background: white;
  border-radius: 24px;
  padding: 2.5rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  color: #333;
}

.tabs {
  display: flex;
  gap: 1rem;
  border-bottom: 2px solid #e0e0e0;
  margin-bottom: 2rem;
}

.tab-btn {
  padding: 1rem 2rem;
  background: none;
  border: none;
  font-size: 1.1rem;
  font-weight: 600;
  color: #999;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
}

.tab-btn.active {
  color: #667eea;
  border-bottom-color: #667eea;
}

.tab-btn:hover {
  color: #667eea;
}

.current-time-section {
  margin-bottom: 2rem;
}

.time-label {
  font-size: 1rem;
  color: #666;
  margin: 0;
}

.checkin-display {
  background: #f5f5f5;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.checkin-time-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: background 0.3s ease;
}

.checkin-time-box:hover {
  background: rgba(102, 126, 234, 0.1);
}

.checkin-label {
  font-size: 1rem;
  color: #666;
}

.checkin-time {
  font-size: 1.2rem;
  font-weight: 600;
  color: #667eea;
  font-family: 'Courier New', monospace;
}

.checkout-time-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: #e8f5e9;
  padding: 1rem;
  border-radius: 8px;
}

.checkout-label {
  font-size: 1rem;
  color: #666;
}

.checkout-time {
  font-size: 1.2rem;
  font-weight: 600;
  color: #4caf50;
  font-family: 'Courier New', monospace;
}

.empty-checkin {
  text-align: center;
  padding: 2rem;
  color: #999;
  margin-bottom: 2rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
}

.action-btn {
  flex: 1;
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.checkin-action {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.checkin-action:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.manual-action {
  background: #e0e0e0;
  color: #666;
}

.manual-action:hover {
  background: #d0d0d0;
}

.action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Tab Content */
.tab-content {
  min-height: 400px;
}

/* History Tab Styles */
.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.history-header h2 {
  margin: 0;
  font-size: 1.8rem;
  color: #333;
}

.clear-btn {
  padding: 0.6rem 1.2rem;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  color: #666;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.clear-btn:hover {
  background: #e0e0e0;
  color: #333;
}

.empty-history {
  text-align: center;
  padding: 4rem 2rem;
  color: #999;
}

.empty-history p {
  font-size: 1.2rem;
  margin: 0;
}

.table-container {
  overflow-x: auto;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
}

.history-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.history-table thead {
  background: #f5f5f5;
}

.history-table th {
  padding: 1rem 1.5rem;
  text-align: left;
  font-weight: 600;
  font-size: 1rem;
  color: #333;
  border-bottom: 2px solid #e0e0e0;
}

.history-table th:first-child {
  width: 80px;
  text-align: center;
}

.history-table tbody tr {
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s ease;
}

.history-table tbody tr:hover {
  background: #f9f9f9;
}

.history-table tbody tr:last-child {
  border-bottom: none;
}

.history-table td {
  padding: 1rem 1.5rem;
  font-size: 0.95rem;
  color: #666;
}

.stt-cell {
  text-align: center;
  font-weight: 600;
  color: #999;
}

.date-cell {
  font-weight: 500;
  color: #333;
}

.time-cell {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  font-size: 1rem;
  color: #667eea;
}

.checkout-cell {
  font-family: 'Courier New', monospace;
}

.checkout-cell .checkout-time {
  color: #4caf50;
  font-weight: 600;
  font-size: 1rem;
}

.checkout-cell .no-time {
  color: #ccc;
  font-style: italic;
}

.action-cell {
  text-align: center;
}

.delete-btn {
  background: #ffebee;
  border: 1px solid #ffcdd2;
  border-radius: 8px;
  padding: 0.5rem 0.8rem;
  cursor: pointer;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.delete-btn:hover {
  background: #ffcdd2;
  transform: scale(1.1);
}

.delete-btn:active {
  transform: scale(0.95);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  min-width: 400px;
  color: #333;
}

.modal-content h3 {
  margin: 0 0 1.5rem 0;
  font-size: 1.5rem;
  color: #333;
}

.time-input-group {
  margin-bottom: 1.5rem;
}

.time-input-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #666;
}

.time-input,
.date-input {
  width: 100%;
  padding: 0.8rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.time-input:focus,
.date-input:focus {
  outline: none;
  border-color: #667eea;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.modal-btn {
  padding: 0.8rem 2rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.save-btn {
  background: #667eea;
  color: white;
}

.save-btn:hover {
  background: #5568d3;
}

.cancel-btn {
  background: #e0e0e0;
  color: #666;
}

.cancel-btn:hover {
  background: #d0d0d0;
}

/* Confirm Modal Styles */
.confirm-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.confirm-modal-content {
  background: white;
  border-radius: 20px;
  padding: 2.5rem;
  min-width: 400px;
  max-width: 500px;
  color: #333;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
  text-align: center;
}

@keyframes slideUp {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.confirm-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: pulse 0.5s ease;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

.confirm-title {
  margin: 0 0 1rem 0;
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
}

.confirm-message {
  margin: 0 0 2rem 0;
  font-size: 1.1rem;
  color: #666;
  line-height: 1.6;
}

.confirm-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.confirm-btn {
  padding: 0.9rem 2.5rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 120px;
}

.confirm-btn-primary {
  background: linear-gradient(135deg, #f44336 0%, #e91e63 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(244, 67, 54, 0.3);
}

.confirm-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(244, 67, 54, 0.4);
}

.confirm-btn-primary:active {
  transform: translateY(0);
}

.confirm-btn-cancel {
  background: #f5f5f5;
  color: #666;
  border: 2px solid #e0e0e0;
}

.confirm-btn-cancel:hover {
  background: #e0e0e0;
  border-color: #d0d0d0;
  transform: translateY(-2px);
}

.confirm-btn-cancel:active {
  transform: translateY(0);
}

@media (max-width: 480px) {
  .confirm-modal-content {
    min-width: 90%;
    margin: 1rem;
    padding: 2rem 1.5rem;
  }
  
  .confirm-icon {
    font-size: 3rem;
  }
  
  .confirm-title {
    font-size: 1.5rem;
  }
  
  .confirm-message {
    font-size: 1rem;
  }
  
  .confirm-actions {
    flex-direction: column;
  }
  
  .confirm-btn {
    width: 100%;
  }
}

/* ========== MOBILE LAYOUT ========== */
.mobile-layout {
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.mobile-layout .header {
  text-align: center;
}

.mobile-layout .header h1 {
  font-size: 1.8rem;
  margin-bottom: 1rem;
}

.mobile-layout .current-time {
  font-size: 3rem;
}

.mobile-layout .current-date {
  font-size: 1rem;
}

.checkin-info-mobile {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  gap: 1rem;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row.highlight {
  background: rgba(255, 255, 255, 0.1);
  padding: 1rem;
  border-radius: 12px;
  border: none;
}

.info-row .info-label {
  font-size: 1rem;
  opacity: 0.8;
}

.info-row .info-value {
  font-size: 1.2rem;
  font-weight: 600;
  font-family: 'Courier New', monospace;
}

.info-row .expected-time {
  color: #ffd700;
  font-size: 1.4rem !important;
}

.info-row.editable {
  cursor: pointer;
  position: relative;
}

.info-row.editable::after {
  content: 'Chạm để chỉnh';
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.7);
}

.info-row.editable:hover {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 1rem;
}

.today-stats-mobile {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  text-align: center;
}

.today-stats-mobile h2 {
  margin: 0 0 1rem 0;
  font-size: 1.3rem;
}

.stat-card-mobile {
  background: rgba(255, 255, 255, 0.2);
  padding: 2rem;
  border-radius: 12px;
}

.stat-card-mobile .stat-value {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-card-mobile .stat-label {
  font-size: 1rem;
  opacity: 0.9;
}

.quick-actions {
  text-align: center;
}

.link-btn {
  display: inline-block;
  padding: 0.8rem 2rem;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  text-decoration: none;
  border-radius: 12px;
  transition: all 0.3s ease;
  font-weight: 600;
}

.link-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.checkin-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.checkin-btn {
  border: none;
  border-radius: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.mobile-btn {
  padding: 2rem;
  font-size: 1.3rem;
  width: 100%;
  border-radius: 16px;
}

.mobile-manual-btn {
  padding: 1.5rem;
  font-size: 1.1rem;
  width: 100%;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  box-shadow: none;
}
.mobile-manual-btn:hover {
  background: rgba(255, 255, 255, 0.3);
}

.checkin-btn-primary {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
}

.checkin-btn-primary:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
}

.checkin-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-icon {
  font-size: 3rem;
}

.btn-text {
  font-size: 1.2rem;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 768px) {
  .pc-layout {
    display: none;
  }
  
  .mobile-layout {
    display: flex;
  }

  .modal-content {
    min-width: 90%;
    margin: 1rem;
  }
}

@media (min-width: 769px) {
  .mobile-layout {
    display: none;
  }
  
  .pc-layout {
    display: block;
  }
}

@media (max-width: 480px) {
  .mobile-layout {
    padding: 1.5rem 1rem;
  }
  
  .mobile-layout .current-time {
    font-size: 2.5rem;
  }
  
  .mobile-btn {
    padding: 1.5rem;
    font-size: 1.2rem;
  }
  
  .btn-icon {
    font-size: 2.5rem;
  }
}
</style>
