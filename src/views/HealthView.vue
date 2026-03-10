<template>
  <div class="health-view">
    <div class="toolbar">
      <h2>服务状态</h2>
      <button @click="load" :disabled="loading">刷新</button>
    </div>

    <div v-if="loading" class="loading">检查中...</div>
    <div v-else-if="error" class="error-banner">{{ error }}</div>
    <div v-else-if="info" class="cards">
      <div class="card">
        <div class="label">服务状态</div>
        <div :class="['value', info.status === 'ok' ? 'ok' : 'err']">
          {{ info.status === 'ok' ? '正常' : info.status }}
        </div>
      </div>
      <div class="card">
        <div class="label">向量数据库</div>
        <div :class="['value', info.chroma === 'connected' ? 'ok' : 'err']">
          {{ info.chroma === 'connected' ? '已连接' : info.chroma }}
        </div>
      </div>
      <div class="card">
        <div class="label">LLM 模型</div>
        <div class="value neutral">{{ info.llm_model }}</div>
      </div>
      <div class="card">
        <div class="label">文档片段总数</div>
        <div class="value neutral">{{ info.collection_chunks }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api/index.js'

const info = ref(null)
const loading = ref(false)
const error = ref(null)

async function load() {
  loading.value = true
  error.value = null
  try {
    info.value = await api.health()
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.health-view {
  padding: 24px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.toolbar h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.toolbar button {
  padding: 8px 16px;
  background: #f0f2f5;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.toolbar button:hover:not(:disabled) { background: #e0e2e8; }
.toolbar button:disabled { opacity: 0.5; cursor: not-allowed; }

.loading {
  text-align: center;
  color: #888;
  padding: 60px 0;
  font-size: 14px;
}

.error-banner {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.card {
  background: #f8f9fa;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 20px 24px;
}

.label {
  font-size: 13px;
  color: #888;
  margin-bottom: 8px;
}

.value {
  font-size: 20px;
  font-weight: 600;
}

.value.ok { color: #16a34a; }
.value.err { color: #dc2626; }
.value.neutral { color: #1a1a1a; }
</style>
