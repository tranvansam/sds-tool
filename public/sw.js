const CACHE_NAME = 'checkin-app-v1'
const urlsToCache = [
  '/',
  '/index.html'
]

const reminderTimers = new Map()

const scheduleReminder = ({ id, timestamp, title, body }) => {
  if (!id || !timestamp) return
  cancelReminder(id)
  const delay = timestamp - Date.now()
  const show = () => {
    self.registration.showNotification(title || 'Đến giờ về', {
      body: body || 'Đã đến giờ kết thúc ca làm việc.',
      icon: '/favicon.ico',
      vibrate: [200, 100, 200],
      tag: `checkout-${id}`,
    })
  }
  if (delay <= 0) {
    show()
    return
  }
  const timeoutId = setTimeout(() => {
    show()
    reminderTimers.delete(id)
  }, delay)
  reminderTimers.set(id, timeoutId)
}

const cancelReminder = (id) => {
  if (!id) return
  const timeoutId = reminderTimers.get(id)
  if (timeoutId) {
    clearTimeout(timeoutId)
    reminderTimers.delete(id)
  }
}

const cancelAllReminders = () => {
  reminderTimers.forEach((timeoutId, id) => {
    clearTimeout(timeoutId)
    reminderTimers.delete(id)
  })
}

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache')
        return cache.addAll(urlsToCache)
      })
  )
})

self.addEventListener('message', (event) => {
  const { type, payload } = event.data || {}
  switch (type) {
    case 'schedule-checkout-reminder':
      scheduleReminder(payload || {})
      break
    case 'cancel-checkout-reminder':
      cancelReminder(payload?.id)
      break
    case 'cancel-all-reminders':
      cancelAllReminders()
      break
    default:
      break
  }
})

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response
        }
        return fetch(event.request).then(
          (response) => {
            // Check if valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response
            }
            // Clone the response
            const responseToCache = response.clone()
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache)
              })
            return response
          }
        )
      })
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
})

