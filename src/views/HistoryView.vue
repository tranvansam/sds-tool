<template>
  <div class="history-container" :class="{ 'mobile': isMobile }">
    <!-- PC Layout -->
    <div v-if="!isMobile" class="pc-layout">
      <div class="pc-header">
        <h1>Lịch sử Check-in</h1>
        <button v-if="checkIns.length > 0" @click="confirmClear" class="clear-btn">
          Xóa tất cả
        </button>
      </div>

      <div v-if="checkIns.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <p>Chưa có lịch sử check-in nào</p>
        <router-link to="/" class="link-btn">Quay lại check-in</router-link>
      </div>

      <div v-else class="history-list-pc">
        <div 
          v-for="record in sortedCheckIns" 
          :key="record.id"
          class="history-item-pc"
        >
          <div class="item-icon-pc">
            ✓
          </div>
          <div class="item-content-pc">
            <div class="item-header">
              <div class="item-date-pc">{{ record.date }}</div>
              <div class="item-time-pc">{{ record.time }}</div>
            </div>
            <div v-if="record.expectedCheckoutTime" class="item-checkout-pc">
              <span class="checkout-label">Giờ về dự kiến:</span>
              <span class="checkout-time">{{ record.expectedCheckoutTime }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-actions">
        <router-link to="/" class="back-btn">
          ← Quay lại
        </router-link>
      </div>
    </div>

    <!-- Mobile Layout -->
    <div v-else class="mobile-layout">
      <div class="header">
        <h1>Lịch sử Check-in</h1>
        <button v-if="checkIns.length > 0" @click="confirmClear" class="clear-btn">
          Xóa tất cả
        </button>
      </div>

      <div v-if="checkIns.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <p>Chưa có lịch sử check-in nào</p>
        <router-link to="/" class="link-btn">Quay lại check-in</router-link>
      </div>

      <div v-else class="history-list">
        <div 
          v-for="record in sortedCheckIns" 
          :key="record.id"
          class="history-item"
        >
          <div class="item-icon">
            ✓
          </div>
          <div class="item-content">
            <div class="item-type">Check-in</div>
            <div class="item-date">{{ record.date }}</div>
            <div class="item-time">{{ record.time }}</div>
            <div v-if="record.expectedCheckoutTime" class="item-checkout">
              <span class="checkout-label">Giờ về:</span>
              <span class="checkout-time">{{ record.expectedCheckoutTime }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-actions">
        <router-link to="/" class="back-btn">
          ← Quay lại
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useCheckInStore } from '@/stores/checkin'

const checkInStore = useCheckInStore()
const isMobile = ref(window.innerWidth <= 768)

const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})

const checkIns = computed(() => 
  checkInStore.checkIns.filter(c => c.type === 'checkin')
)

const sortedCheckIns = computed(() => 
  [...checkIns.value].sort((a, b) => b.timestamp - a.timestamp)
)

const confirmClear = () => {
  if (confirm('Bạn có chắc chắn muốn xóa tất cả lịch sử check-in?')) {
    checkInStore.clearHistory()
  }
}
</script>

<style scoped>
.history-container {
  min-height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* ========== PC LAYOUT ========== */
.pc-layout {
  width: 100vw;
  margin: 0 auto;
  padding: 3rem 2rem;
}

.pc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 3rem;
}

.pc-header h1 {
  font-size: 2.5rem;
  margin: 0;
  font-weight: 700;
}

.clear-btn {
  padding: 0.8rem 1.5rem;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: none;
  border-radius: 12px;
  color: white;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.clear-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.empty-state {
  text-align: center;
  padding: 6rem 2rem;
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 1.5rem;
}

.empty-state p {
  font-size: 1.5rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.link-btn {
  display: inline-block;
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  text-decoration: none;
  border-radius: 12px;
  transition: all 0.3s ease;
  font-weight: 600;
  font-size: 1.1rem;
}

.link-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.history-list-pc {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.history-item-pc {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 2rem;
  border-radius: 20px;
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  transition: all 0.3s ease;
}

.history-item-pc:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.item-icon-pc {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: bold;
  flex-shrink: 0;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.item-content-pc {
  flex: 1;
}

.item-header {
  margin-bottom: 1rem;
}

.item-date-pc {
  font-size: 1rem;
  opacity: 0.8;
  margin-bottom: 0.5rem;
}

.item-time-pc {
  font-size: 1.5rem;
  font-weight: 600;
  font-family: 'Courier New', monospace;
}

.item-checkout-pc {
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkout-label {
  font-size: 0.9rem;
  opacity: 0.8;
}

.checkout-time {
  font-size: 1.3rem;
  font-weight: 600;
  font-family: 'Courier New', monospace;
  color: #ffd700;
}

.footer-actions {
  text-align: center;
  margin-top: 3rem;
}

.back-btn {
  display: inline-block;
  padding: 1rem 2.5rem;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  text-decoration: none;
  border-radius: 12px;
  transition: all 0.3s ease;
  font-weight: 600;
  font-size: 1.1rem;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

/* ========== MOBILE LAYOUT ========== */
.mobile-layout {
  max-width: 600px;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.mobile-layout .header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.mobile-layout .header h1 {
  font-size: 1.8rem;
  margin: 0;
  font-weight: 700;
}

.mobile-layout .clear-btn {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.mobile-layout .empty-state {
  padding: 4rem 2rem;
}

.mobile-layout .empty-icon {
  font-size: 4rem;
}

.mobile-layout .empty-state p {
  font-size: 1.2rem;
}

.mobile-layout .link-btn {
  padding: 0.8rem 2rem;
  font-size: 1rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.history-item {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 16px;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  transition: all 0.3s ease;
}

.history-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(5px);
}

.item-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  flex-shrink: 0;
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.item-content {
  flex: 1;
}

.item-type {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.3rem;
}

.item-date {
  font-size: 0.9rem;
  opacity: 0.8;
  margin-bottom: 0.2rem;
}

.item-time {
  font-size: 1rem;
  font-weight: 500;
  font-family: 'Courier New', monospace;
  margin-bottom: 0.5rem;
}

.item-checkout {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.item-checkout .checkout-label {
  font-size: 0.85rem;
  opacity: 0.8;
}

.item-checkout .checkout-time {
  font-size: 1rem;
  font-weight: 600;
  font-family: 'Courier New', monospace;
  color: #ffd700;
}

.mobile-layout .footer-actions {
  margin-top: 2rem;
}

.mobile-layout .back-btn {
  padding: 0.8rem 2rem;
  font-size: 1rem;
}

/* ========== RESPONSIVE ========== */
@media (max-width: 768px) {
  .pc-layout {
    display: none;
  }
  
  .mobile-layout {
    display: block;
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
  
  .mobile-layout .header h1 {
    font-size: 1.5rem;
  }
  
  .history-item {
    padding: 1rem;
  }
}
</style>
