<template>
  <div v-if="showInstallPrompt" class="install-prompt">
    <div class="prompt-content">
      <p>📱 Cài đặt ứng dụng để sử dụng ngoại tuyến</p>
      <div class="prompt-actions">
        <button @click="installApp" class="install-btn">Cài đặt</button>
        <button @click="dismissPrompt" class="dismiss-btn">Bỏ qua</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const showInstallPrompt = ref(false)
let deferredPrompt: any = null

onMounted(() => {
  // Check if already installed
  if (window.matchMedia('(display-mode: standalone)').matches) {
    return
  }

  // Listen for beforeinstallprompt event
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e
    // Show prompt after a delay
    setTimeout(() => {
      const dismissed = localStorage.getItem('pwa-install-dismissed')
      if (!dismissed) {
        showInstallPrompt.value = true
      }
    }, 3000)
  })
})

const installApp = async () => {
  if (!deferredPrompt) return

  deferredPrompt.prompt()
  const { outcome } = await deferredPrompt.userChoice
  
  if (outcome === 'accepted') {
    console.log('User accepted the install prompt')
  }
  
  deferredPrompt = null
  showInstallPrompt.value = false
}

const dismissPrompt = () => {
  showInstallPrompt.value = false
  localStorage.setItem('pwa-install-dismissed', 'true')
}
</script>

<style scoped>
.install-prompt {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  max-width: 400px;
  width: calc(100% - 2rem);
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateX(-50%) translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateX(-50%) translateY(0);
    opacity: 1;
  }
}

.prompt-content {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  color: #333;
}

.prompt-content p {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  text-align: center;
}

.prompt-actions {
  display: flex;
  gap: 0.5rem;
}

.install-btn,
.dismiss-btn {
  flex: 1;
  padding: 0.8rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.install-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.install-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.dismiss-btn {
  background: rgba(0, 0, 0, 0.1);
  color: #333;
}

.dismiss-btn:hover {
  background: rgba(0, 0, 0, 0.2);
}
</style>

