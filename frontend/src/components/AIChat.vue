<template>
  <div class="chat">
    <div class="messages" ref="messagesEl">
      <div v-for="(m, i) in messages" :key="i" class="msg" :class="m.role">
        <p>{{ m.text }}</p>
      </div>
      <div v-if="loading" class="msg assistant loading">思考中…</div>
    </div>
    <form class="composer" @submit.prevent="send">
      <input v-model="draft" type="text" placeholder="問問你的健康資料，例如：我的血壓正常嗎？" :disabled="loading" />
      <button type="submit" :disabled="loading || !draft.trim()">送出</button>
    </form>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, nextTick } from "vue";
import { askAi } from "../api/client";

const props = defineProps({ patientId: { type: String, required: true } });

const messages = ref([
  { role: "assistant", text: "您好，我是 MedBridge AI 助理。您可以用一般的口語問我任何跟您健康紀錄相關的問題。" },
]);
const draft = ref("");
const loading = ref(false);
const error = ref("");
const messagesEl = ref(null);

async function send() {
  const question = draft.value.trim();
  if (!question) return;
  messages.value.push({ role: "user", text: question });
  draft.value = "";
  loading.value = true;
  error.value = "";
  await nextTick();
  scrollToBottom();
  try {
    const answer = await askAi(props.patientId, question);
    messages.value.push({ role: "assistant", text: answer });
  } catch (err) {
    error.value = err.response?.data?.detail || "AI 助理暫時無法回應，請稍後再試。";
  } finally {
    loading.value = false;
    await nextTick();
    scrollToBottom();
  }
}

function scrollToBottom() {
  if (messagesEl.value) messagesEl.value.scrollTop = messagesEl.value.scrollHeight;
}
</script>

<style scoped>
.chat {
  display: flex;
  flex-direction: column;
  height: 420px;
}
.messages {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding-right: 0.3rem;
}
.msg p {
  margin: 0;
  padding: 0.55rem 0.8rem;
  border-radius: 10px;
  max-width: 85%;
  font-size: 0.9rem;
  line-height: 1.5;
  white-space: pre-wrap;
}
.msg.user {
  align-self: flex-end;
}
.msg.user p {
  background: #0a3a38;
  color: #fff;
}
.msg.assistant p {
  background: #eef4f3;
  color: #17322f;
}
.msg.loading {
  color: #6b8582;
  font-size: 0.85rem;
  font-style: italic;
}
.composer {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.8rem;
}
.composer input {
  flex: 1;
}
.error {
  color: #a11d1d;
  font-size: 0.82rem;
  margin: 0.4rem 0 0;
}
</style>
