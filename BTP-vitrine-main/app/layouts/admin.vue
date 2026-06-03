<script setup lang="ts">
import { LogOut, Menu, X, ChevronRight } from 'lucide-vue-next'
import AdminNavItem from '../components/admin/NavItem.vue'

const { user, logout } = useAuth()
const adminTitle = useState('admin-title', () => 'Dashboard')

const showLogoutModal = ref(false)
const isLoggingOut = ref(false)
const showMobileMenu = ref(false)
const sidebarCollapsed = ref(false)
const isDesktop = ref(false)

const navCollapsed = computed(() => isDesktop.value && sidebarCollapsed.value)

let desktopQuery: MediaQueryList | null = null

const syncViewport = () => {
  if (!desktopQuery) return

  isDesktop.value = desktopQuery.matches
  if (isDesktop.value) {
    showMobileMenu.value = false
    sidebarCollapsed.value = window.innerWidth < 1280
  }
}

const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

const closeMobileMenu = () => {
  showMobileMenu.value = false
}

const toggleSidebar = () => {
  if (!isDesktop.value) return
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const syncBodyScroll = () => {
  if (!import.meta.client) return
  document.body.style.overflow = showMobileMenu.value && !isDesktop.value ? 'hidden' : ''
}

onMounted(() => {
  if (!user.value) {
    navigateTo('/admin/login')
  }

  desktopQuery = window.matchMedia('(min-width: 1024px)')
  syncViewport()
  syncBodyScroll()
  desktopQuery.addEventListener('change', syncViewport)
})

onBeforeUnmount(() => {
  desktopQuery?.removeEventListener('change', syncViewport)
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})

watch([showMobileMenu, isDesktop], syncBodyScroll)

const openLogoutModal = () => {
  showLogoutModal.value = true
  closeMobileMenu()
}

const confirmLogout = async () => {
  isLoggingOut.value = true
  try {
    await logout()
  } finally {
    isLoggingOut.value = false
    showLogoutModal.value = false
  }
}

const route = useRoute()
watch(() => route.path, () => {
  closeMobileMenu()
})

const userInitials = computed(() => {
  const p = user.value?.prenom?.charAt(0) || ''
  const n = user.value?.nom?.charAt(0) || ''
  return (p + n).toUpperCase()
})
</script>

<template>
  <div class="admin-root">

    <!-- Mobile overlay -->
    <Transition name="fade">
      <div
        v-if="showMobileMenu"
        class="mobile-overlay"
        @click="closeMobileMenu"
      />
    </Transition>

    <!-- ═══ SIDEBAR ═══ -->
    <aside
      class="sidebar"
      :class="{
        'sidebar--open': showMobileMenu,
        'sidebar--collapsed': navCollapsed
      }"
      id="admin-sidebar"
    >
      <!-- Brand -->
      <div class="sidebar__brand">
        <div class="sidebar__logo">
          <span class="sidebar__logo-icon">A</span>
          <Transition name="label">
            <span v-if="!navCollapsed" class="sidebar__logo-text">App Management</span>
          </Transition>
        </div>

        <!-- Toggle collapse (desktop) -->
        <button
          class="sidebar__collapse-btn"
          type="button"
          @click="toggleSidebar"
          :aria-label="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        >
          <ChevronRight
            :size="14"
            class="collapse-icon"
            :class="{ 'collapse-icon--rotated': !sidebarCollapsed }"
          />
        </button>

        <!-- Close (mobile) -->
        <button class="sidebar__close-btn" type="button" aria-label="Fermer le menu" @click="closeMobileMenu">
          <X :size="18" />
        </button>
      </div>

      <!-- Navigation -->
      <nav class="sidebar__nav">
        <AdminNavItem
          to="/admin"
          icon="LayoutDashboard"
          label="Dashboard"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/services"
          icon="Wrench"
          label="Services"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/partenaires"
          icon="Handshake"
          label="Partenaires"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/categories"
          icon="Tag"
          label="Catégories"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/articles"
          icon="FileText"
          label="Articles"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/type-travaux"
          icon="Layers"
          label="Types travaux"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/projets"
          icon="HardHat"
          label="Projets"
          :collapsed="navCollapsed"
        />
        <AdminNavItem
          to="/admin/contacts"
          icon="Mail"
          label="Contacts"
          :collapsed="navCollapsed"
        />
      </nav>

      <!-- User footer -->
      <div class="sidebar__footer">
        <div class="sidebar__user" :class="{ 'sidebar__user--collapsed': navCollapsed }">
          <div class="sidebar__avatar">{{ userInitials }}</div>
          <Transition name="label">
            <div v-if="!navCollapsed" class="sidebar__user-info">
              <p class="sidebar__user-name">{{ user?.prenom }} {{ user?.nom }}</p>
              <p class="sidebar__user-role">{{ user?.role }}</p>
            </div>
          </Transition>
        </div>

        <button
          class="sidebar__logout"
          :class="{ 'sidebar__logout--icon-only': navCollapsed }"
          type="button"
          @click="openLogoutModal"
          :title="navCollapsed ? 'Déconnexion' : undefined"
        >
          <LogOut :size="15" class="shrink-0" />
          <Transition name="label">
            <span v-if="!navCollapsed">Déconnexion</span>
          </Transition>
        </button>
      </div>
    </aside>

    <!-- ═══ MAIN CONTENT ═══ -->
    <div class="main">

      <!-- Header -->
      <header class="topbar">
        <!-- Hamburger (mobile) -->
        <button
          class="topbar__hamburger"
          type="button"
          aria-controls="admin-sidebar"
          :aria-expanded="showMobileMenu"
          aria-label="Ouvrir le menu"
          @click="toggleMobileMenu"
        >
          <Menu :size="20" />
        </button>

        <h1 class="topbar__title">{{ adminTitle }}</h1>

        <!-- Portal for injected actions -->
        <div id="admin-actions-portal" class="topbar__actions" />
      </header>

      <!-- Content -->
      <main class="content">
        <slot />
      </main>
    </div>

    <!-- Logout modal -->
    <AppModal
      :open="showLogoutModal"
      :busy="isLoggingOut"
      title="Déconnexion"
      description="Êtes-vous sûr de vouloir vous déconnecter ?"
      confirm-label="Déconnecter"
      cancel-label="Annuler"
      confirm-variant="danger"
      @close="showLogoutModal = false"
      @confirm="confirmLogout"
    />
  </div>
</template>

<style scoped>
/* ─── Variables ─────────────────────────────────────────────── */
.admin-root {
  --sidebar-w: 220px;
  --sidebar-w-collapsed: 60px;
  --topbar-h: 56px;
  --radius: 10px;
  --accent: #f97316;
  --accent-light: #fff7ed;
  --border: #e5e7eb;
  --text: #111827;
  --muted: #6b7280;
  --surface: #ffffff;
  --bg: #f9fafb;
  --danger: #ef4444;
  --danger-light: #fef2f2;
  --transition: 280ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* ─── Root layout ───────────────────────────────────────────── */
.admin-root {
  display: flex;
  min-height: 100dvh;
  background: var(--bg);
  font-family: 'DM Sans', system-ui, sans-serif;
  min-width: 0;
}

/* ─── Mobile overlay ────────────────────────────────────────── */
.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 40;
  backdrop-filter: blur(2px);
}

@media (min-width: 1024px) {
  .mobile-overlay {
    display: none;
  }
}

/* ─── Sidebar ───────────────────────────────────────────────── */
.sidebar {
  position: fixed;
  inset-block: 0;
  left: 0;
  z-index: 50;
  width: min(86vw, 280px);
  max-width: 320px;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: width var(--transition), transform var(--transition);
  overflow: hidden;
  box-shadow: 18px 0 42px rgba(15, 23, 42, 0.18);
  /* Mobile: hidden off-screen */
  transform: translateX(-100%);
}

/* Desktop: always visible */
@media (min-width: 1024px) {
  .sidebar {
    position: sticky;
    top: 0;
    height: 100dvh;
    width: var(--sidebar-w);
    max-width: none;
    transform: translateX(0) !important;
    flex-shrink: 0;
    box-shadow: none;
  }

  .sidebar--collapsed {
    width: var(--sidebar-w-collapsed);
  }
}

/* Mobile open state */
.sidebar--open {
  transform: translateX(0);
}

/* Brand bar */
.sidebar__brand {
  height: var(--topbar-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  gap: 8px;
  overflow: hidden;
}

@media (max-width: 1023px) {
  .sidebar__brand {
    padding-inline: 14px 10px;
  }
}

.sidebar__logo {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
}

.sidebar__logo-icon {
  width: 30px;
  height: 30px;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 14px;
  flex-shrink: 0;
}

.sidebar__logo-text {
  font-weight: 700;
  font-size: 13px;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
}

/* Collapse button (desktop only) */
.sidebar__collapse-btn {
  display: none;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg);
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background var(--transition), border-color var(--transition);
}

.sidebar__collapse-btn:hover {
  background: var(--accent-light);
  border-color: var(--accent);
}

@media (min-width: 1024px) {
  .sidebar__collapse-btn { display: flex; }
  .sidebar__close-btn { display: none; }
}

/* Close button (mobile only) */
.sidebar__close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--muted);
  transition: background var(--transition);
  flex-shrink: 0;
}

.sidebar__close-btn:hover {
  background: var(--bg);
}

/* Collapse icon animation */
.collapse-icon {
  transition: transform var(--transition);
}
.collapse-icon--rotated {
  transform: rotate(180deg);
}

/* Nav */
.sidebar__nav {
  flex: 1;
  padding: 10px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  overflow-x: hidden;
}

/* Footer */
.sidebar__footer {
  padding: 10px 8px;
  padding-bottom: max(10px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}

.sidebar__user {
  display: flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  padding: 4px;
}

.sidebar__user--collapsed {
  justify-content: center;
}

.sidebar__avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sidebar__user-info {
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.sidebar__user-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar__user-role {
  font-size: 11px;
  color: var(--muted);
  text-transform: capitalize;
  white-space: nowrap;
}

.sidebar__logout {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius);
  font-size: 12px;
  font-weight: 500;
  color: var(--danger);
  cursor: pointer;
  transition: background var(--transition);
  width: 100%;
  overflow: hidden;
  white-space: nowrap;
}

.sidebar__logout:hover {
  background: var(--danger-light);
}

.sidebar__logout--icon-only {
  justify-content: center;
  padding: 7px;
}

/* ─── Main area ─────────────────────────────────────────────── */
.main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  min-width: 0;
  width: 100%;
  /* On mobile, no left offset (sidebar is overlay) */
}

/* On desktop: shift right by sidebar width */
@media (min-width: 1024px) {
  .main {
    /* width is handled by flex, sidebar is sticky in flow */
  }
}

/* ─── Topbar ────────────────────────────────────────────────── */
.topbar {
  height: var(--topbar-h);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  position: sticky;
  top: 0;
  z-index: 20;
  flex-shrink: 0;
  min-width: 0;
}

@media (min-width: 640px) {
  .topbar { padding: 0 24px; }
}

.topbar__hamburger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  color: var(--text);
  cursor: pointer;
  transition: background var(--transition);
  flex-shrink: 0;
}

.topbar__hamburger:hover {
  background: var(--bg);
}

/* Hide hamburger on desktop */
@media (min-width: 1024px) {
  .topbar__hamburger { display: none; }
}

.topbar__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

@media (min-width: 640px) {
  .topbar__title { font-size: 16px; }
}

.topbar__actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  min-width: 0;
  max-width: 55vw;
  overflow-x: auto;
  scrollbar-width: none;
}

.topbar__actions::-webkit-scrollbar {
  display: none;
}

@media (min-width: 640px) {
  .topbar__actions {
    max-width: none;
    overflow-x: visible;
  }
}

/* ─── Content ───────────────────────────────────────────────── */
.content {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  min-width: 0;
  width: 100%;
}

.content :deep(*) {
  min-width: 0;
}

.content :deep(img),
.content :deep(video) {
  max-width: 100%;
}

.content :deep(input),
.content :deep(select),
.content :deep(textarea) {
  max-width: 100%;
  font-size: 16px;
}

.content :deep(table) {
  width: 100%;
}

.content :deep(.overflow-hidden:has(table)) {
  overflow-x: auto;
}

@media (min-width: 640px) {
  .content { padding: 20px 24px; }
}

@media (min-width: 1024px) {
  .content { padding: 24px 32px; }
}

@media (max-width: 639px) {
  .content {
    padding: 12px;
  }

  .content :deep(h1),
  .content :deep(.text-3xl) {
    font-size: 1.5rem;
    line-height: 2rem;
  }

  .content :deep(h2),
  .content :deep(.text-xl) {
    font-size: 1.125rem;
    line-height: 1.75rem;
  }

  .content :deep(.p-8),
  .content :deep(.p-6),
  .content :deep(.p-5) {
    padding: 1rem;
  }

  .content :deep(.px-6),
  .content :deep(.px-5) {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  .content :deep(.py-6),
  .content :deep(.py-5) {
    padding-top: 1rem;
    padding-bottom: 1rem;
  }

  .content :deep(.gap-6) {
    gap: 1rem;
  }

  .content :deep(.grid-cols-5) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .content :deep(.grid-cols-3) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content :deep(.flex.justify-between) {
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .content :deep(.space-y-6 > :not([hidden]) ~ :not([hidden])) {
    margin-top: 1rem;
  }

  .content :deep(table) {
    min-width: 560px;
  }

  .content :deep(th),
  .content :deep(td) {
    padding: 0.75rem 1rem;
  }
}

/* ─── Transitions ───────────────────────────────────────────── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.label-enter-active,
.label-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.label-enter-from,
.label-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}
</style>
