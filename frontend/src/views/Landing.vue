<template>
  <div class="page landing">
    <h1>MedBridge 醫橋</h1>
    <p class="subtitle">以 HL7 FHIR R4 為核心的臨床資料整合平台，結合 Google Gemini 提供病患衛教與臨床決策支援（CDS）。</p>
    <div class="grid grid-2">
      <router-link to="/patient" class="card choice">
        <h2>病人 App</h2>
        <p>查看自己的健康紀錄、生命徵象趨勢，並用白話文問 AI 助理任何問題。</p>
        <span class="cta">進入病人 App →</span>
      </router-link>
      <router-link to="/doctor" class="card choice">
        <h2>醫師 EHR 模擬器</h2>
        <p>查閱病患跨院資料、取得 AI 病歷摘要，並在開立處方時即時收到 CDS Hooks 安全提示。</p>
        <span class="cta">進入 EHR 模擬器 →</span>
      </router-link>
    </div>

    <div class="card arch">
      <h3>系統架構</h3>
      <ul>
        <li><strong>前端 Client</strong>：Vue.js — 病人 App + 醫師 EHR 模擬器</li>
        <li><strong>後端 Server</strong>：Node.js / Express — FHIR API 閘道、AI 邏輯、CDS Hooks 服務</li>
        <li><strong>外部服務</strong>：Google Gemini（AI 大腦）、HAPI FHIR（資料庫）</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.landing .subtitle {
  color: #4a615e;
  max-width: 640px;
}
.choice {
  text-decoration: none;
  color: inherit;
  display: block;
  transition: box-shadow 0.15s, transform 0.15s;
}
.choice:hover {
  box-shadow: 0 6px 18px rgba(10, 58, 56, 0.14);
  transform: translateY(-2px);
}
.cta {
  color: #0a3a38;
  font-weight: 600;
  font-size: 0.9rem;
}
.arch {
  margin-top: 1.4rem;
}
.arch ul {
  margin: 0;
  padding-left: 1.2rem;
  line-height: 1.9;
}
</style>
