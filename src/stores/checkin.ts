import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export interface CheckInRecord {
  id: string
  date: string
  time: string
  timestamp: number
  type: 'checkin' | 'checkout'
  expectedCheckoutTime?: string // Giờ về dự kiến (check-in + 9h48 phút)
  expectedCheckoutTimestamp?: number
}

export const useCheckInStore = defineStore('checkin', () => {
  const checkIns = ref<CheckInRecord[]>([])

  // Load from localStorage on init
  const loadFromStorage = () => {
    const stored = localStorage.getItem('checkin-history')
    if (stored) {
      try {
        checkIns.value = JSON.parse(stored)
      } catch (e) {
        console.error('Error loading check-in history:', e)
      }
    }
  }

  // Save to localStorage
  const saveToStorage = () => {
    localStorage.setItem('checkin-history', JSON.stringify(checkIns.value))
  }

  // Initialize
  loadFromStorage()

  // Calculate expected checkout time from check-in time
  const calculateExpectedCheckout = (checkInTime: Date): { time: string, timestamp: number } => {
    const checkoutDate = new Date(checkInTime.getTime() + (9 * 60 + 48) * 60 * 1000)
    return {
      time: checkoutDate.toLocaleTimeString('vi-VN'),
      timestamp: checkoutDate.getTime(),
    }
  }

  // Add check-in
  const addCheckIn = (type: 'checkin' | 'checkout' = 'checkin', customTime?: Date) => {
    const now = customTime || new Date()
    
    // Tính giờ về dự kiến (check-in + 9h48 phút)
    let expectedCheckoutTime: string | undefined
    let expectedCheckoutTimestamp: number | undefined
    if (type === 'checkin') {
      const result = calculateExpectedCheckout(now)
      expectedCheckoutTime = result.time
      expectedCheckoutTimestamp = result.timestamp
    }
    
    const record: CheckInRecord = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: now.toLocaleDateString('vi-VN'),
      time: now.toLocaleTimeString('vi-VN'),
      timestamp: now.getTime(),
      type,
      expectedCheckoutTime,
      expectedCheckoutTimestamp,
    }
    checkIns.value.unshift(record)
    saveToStorage()
    return record
  }

  // Update check-in time
  const updateCheckInTime = (id: string, newTime: Date) => {
    const record = checkIns.value.find(r => r.id === id)
    if (record && record.type === 'checkin') {
      record.time = newTime.toLocaleTimeString('vi-VN')
      record.date = newTime.toLocaleDateString('vi-VN')
      record.timestamp = newTime.getTime()
      const result = calculateExpectedCheckout(newTime)
      record.expectedCheckoutTime = result.time
      record.expectedCheckoutTimestamp = result.timestamp
      saveToStorage()
      return record
    }
    return null
  }

  // Get today's check-ins
  const todayCheckIns = computed(() => {
    const today = new Date().toLocaleDateString('vi-VN')
    return checkIns.value.filter(record => record.date === today)
  })

  // Get sorted check-ins (newest first)
  const sortedCheckIns = computed(() => {
    return [...checkIns.value].sort((a, b) => b.timestamp - a.timestamp)
  })

  // Delete a single check-in record
  const deleteCheckIn = (id: string) => {
    const index = checkIns.value.findIndex(r => r.id === id)
    if (index !== -1) {
      checkIns.value.splice(index, 1)
      saveToStorage()
      return true
    }
    return false
  }

  // Clear all history
  const clearHistory = () => {
    checkIns.value = []
    saveToStorage()
  }

  return {
    checkIns,
    todayCheckIns,
    sortedCheckIns,
    addCheckIn,
    updateCheckInTime,
    deleteCheckIn,
    clearHistory,
    loadFromStorage
  }
})

