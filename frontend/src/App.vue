<template>
  <div class="app-shell">
    <header class="topbar">
      <router-link to="/" class="brand">MedBridge <span>醫橋</span></router-link>
      <nav>
        <router-link to="/patient">病人 App</router-link>
        <router-link to="/doctor">醫師 EHR 模擬器</router-link>
      </nav>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1.5rem;
  background: #0a3a38;
  color: #fcfefd;
}
.brand {
  font-weight: 700;
  font-size: 1.1rem;
  color: #fcfefd;
  text-decoration: none;
}
.brand span {
  color: #7fbeb6;
  font-weight: 400;
  margin-left: 0.4rem;
}
nav {
  display: flex;
  gap: 1.2rem;
}
nav a {
  color: #cfe9e5;
  text-decoration: none;
  font-size: 0.92rem;
  padding: 0.35rem 0.7rem;
  border-radius: 6px;
}
nav a.router-link-active {
  background: #5fe0d0;
  color: #0a3a38;
  font-weight: 600;
}
main {
  flex: 1;
  background: #f5f7f6;
}
</style>
