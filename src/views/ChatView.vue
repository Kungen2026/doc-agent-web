<template>
  <div class="chat-view">
    <div class="messages" ref="messagesEl">
      <div v-if="messages.length === 0" class="empty-hint">
        发送消息开始对话，AI 将基于已上传的文档回答问题。
      </div>
      <div
        v-for="(msg, i) in messages"
        :key="i"
        :class="['message', msg.role]"
      >
        <div class="bubble" v-html="renderMarkdown(msg.content)"></div>
        <div v-if="msg.sources && msg.sources.length" class="sources">
          <span>来源：</span>
          <span v-for="s in msg.sources" :key="s" class="source-tag">{{ s }}</span>
        </div>
      </div>
      <div v-if="loading" class="message assistant">
        <div class="bubble typing">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>

    <form class="input-bar" @submit.prevent="send">
      <input
        v-model="input"
        placeholder="输入问题..."
        :disabled="loading"
        autocomplete="off"
      />
      <button type="submit" :disabled="loading || !input.trim()">发送</button>
      <button type="button" class="clear-btn" @click="clearSession" title="清空对话">↺</button>
    </form>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { marked } from 'marked'
import { api } from '../api/index.js'

const SESSION_KEY = 'doc-agent-session'

function getSessionId() {
  let id = sessionStorage.getItem(SESSION_KEY)
  if (!id) {
    id = 'session-' + Date.now() + '-' + Math.random().toString(36).slice(2)
    sessionStorage.setItem(SESSION_KEY, id)
  }
  return id
}

const messages = ref([])
const input = ref('')
const loading = ref(false)
const messagesEl = ref(null)

function renderMarkdown(text) {
  return marked.parse(text || '')
}

async function scrollBottom() {
  await nextTick()
  if (messagesEl.value) {
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight
  }
}

async function send() {
  const text = input.value.trim()
  if (!text || loading.value) return

  messages.value.push({ role: 'user', content: text })
  input.value = ''
  loading.value = true
  await scrollBottom()

  try {
    const res = await api.chat(getSessionId(), text)
    messages.value.push({ role: 'assistant', content: res.answer, sources: res.sources })
  } catch (e) {
    messages.value.push({ role: 'assistant', content: `错误：${e.message}` })
  } finally {
    loading.value = false
    await scrollBottom()
  }
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY)
  messages.value = []
}
</script>

<style scoped>
.chat-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-hint {
  text-align: center;
  color: #888;
  margin-top: 60px;
  font-size: 14px;
}

.message {
  display: flex;
  flex-direction: column;
  max-width: 75%;
}

.message.user {
  align-self: flex-end;
  align-items: flex-end;
}

.message.assistant {
  align-self: flex-start;
  align-items: flex-start;
}

.bubble {
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.message.user .bubble {
  background: #4f6ef7;
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message.assistant .bubble {
  background: #f0f2f5;
  color: #1a1a1a;
  border-bottom-left-radius: 4px;
}

.bubble :deep(p) { margin: 0 0 8px; }
.bubble :deep(p:last-child) { margin-bottom: 0; }
.bubble :deep(pre) { background: #1e1e1e; color: #d4d4d4; padding: 12px; border-radius: 6px; overflow-x: auto; font-size: 13px; }
.bubble :deep(code) { font-family: monospace; }
.bubble :deep(ul), .bubble :deep(ol) { padding-left: 20px; margin: 4px 0; }

.sources {
  margin-top: 6px;
  font-size: 12px;
  color: #888;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
}

.source-tag {
  background: #e8eaf6;
  color: #4f6ef7;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
}

.typing {
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 14px 18px;
}

.typing span {
  width: 7px;
  height: 7px;
  background: #aaa;
  border-radius: 50%;
  animation: bounce 1.2s infinite;
}

.typing span:nth-child(2) { animation-delay: 0.2s; }
.typing span:nth-child(3) { animation-delay: 0.4s; }

@keyframes bounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-6px); }
}

.input-bar {
  display: flex;
  gap: 8px;
  padding: 16px 24px;
  border-top: 1px solid #e8e8e8;
  background: #fff;
}

.input-bar input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.input-bar input:focus { border-color: #4f6ef7; }

.input-bar button {
  padding: 10px 20px;
  background: #4f6ef7;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.input-bar button:hover:not(:disabled) { background: #3a5be0; }
.input-bar button:disabled { opacity: 0.5; cursor: not-allowed; }

.clear-btn {
  background: #f0f2f5 !important;
  color: #555 !important;
  font-size: 18px !important;
  padding: 10px 14px !important;
}

.clear-btn:hover:not(:disabled) { background: #e0e2e8 !important; }
</style>
