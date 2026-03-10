<template>
  <div class="docs-view">
    <div class="toolbar">
      <h2>文档管理</h2>
      <div class="actions">
        <label class="upload-btn">
          <input type="file" multiple accept=".md,.txt,.pdf,.json" @change="onFileChange" ref="fileInput" />
          上传文件
        </label>
        <button @click="ingestDir" :disabled="ingesting">从目录导入</button>
      </div>
    </div>

    <div v-if="uploadResult" class="result-banner">
      导入完成：{{ uploadResult.ingested_files }} 个文件，{{ uploadResult.total_chunks }} 个片段
    </div>

    <div v-if="error" class="error-banner">{{ error }}</div>

    <div v-if="loading" class="loading">加载中...</div>

    <table v-else-if="documents.length" class="doc-table">
      <thead>
        <tr>
          <th>文件名</th>
          <th>片段数</th>
          <th>路径</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="doc in documents" :key="doc.source">
          <td class="source-name">{{ doc.source }}</td>
          <td>{{ doc.chunks }}</td>
          <td class="path">{{ doc.path }}</td>
          <td>
            <button class="del-btn" @click="deleteDoc(doc.source)" :disabled="deleting === doc.source">
              {{ deleting === doc.source ? '删除中...' : '删除' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else class="empty">暂无文档，请上传文件或从目录导入。</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api/index.js'

const documents = ref([])
const loading = ref(false)
const ingesting = ref(false)
const deleting = ref(null)
const uploadResult = ref(null)
const error = ref(null)
const fileInput = ref(null)

async function loadDocs() {
  loading.value = true
  error.value = null
  try {
    const res = await api.listDocuments()
    documents.value = res.documents
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function onFileChange(e) {
  const files = Array.from(e.target.files)
  if (!files.length) return
  ingesting.value = true
  uploadResult.value = null
  error.value = null
  try {
    uploadResult.value = await api.uploadFiles(files)
    await loadDocs()
  } catch (e) {
    error.value = e.message
  } finally {
    ingesting.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function ingestDir() {
  ingesting.value = true
  uploadResult.value = null
  error.value = null
  try {
    uploadResult.value = await api.ingest()
    await loadDocs()
  } catch (e) {
    error.value = e.message
  } finally {
    ingesting.value = false
  }
}

async function deleteDoc(source) {
  deleting.value = source
  error.value = null
  try {
    await api.deleteDocument(source)
    documents.value = documents.value.filter(d => d.source !== source)
  } catch (e) {
    error.value = e.message
  } finally {
    deleting.value = null
  }
}

onMounted(loadDocs)
</script>

<style scoped>
.docs-view {
  padding: 24px;
  height: 100%;
  overflow-y: auto;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.toolbar h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 10px;
}

.upload-btn {
  display: inline-block;
  padding: 8px 16px;
  background: #4f6ef7;
  color: #fff;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.upload-btn:hover { background: #3a5be0; }
.upload-btn input { display: none; }

.actions button {
  padding: 8px 16px;
  background: #f0f2f5;
  color: #333;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.actions button:hover:not(:disabled) { background: #e0e2e8; }
.actions button:disabled { opacity: 0.5; cursor: not-allowed; }

.result-banner {
  background: #f0fdf4;
  border: 1px solid #86efac;
  color: #166534;
  padding: 10px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}

.error-banner {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  padding: 10px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}

.loading, .empty {
  text-align: center;
  color: #888;
  padding: 60px 0;
  font-size: 14px;
}

.doc-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.doc-table th {
  text-align: left;
  padding: 10px 12px;
  background: #f8f9fa;
  border-bottom: 2px solid #e8e8e8;
  font-weight: 600;
  color: #555;
}

.doc-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: middle;
}

.doc-table tr:hover td { background: #fafafa; }

.source-name { font-weight: 500; color: #1a1a1a; }

.path {
  color: #888;
  font-size: 12px;
  font-family: monospace;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.del-btn {
  padding: 4px 12px;
  background: #fff;
  color: #e53e3e;
  border: 1px solid #e53e3e;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.del-btn:hover:not(:disabled) { background: #e53e3e; color: #fff; }
.del-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
