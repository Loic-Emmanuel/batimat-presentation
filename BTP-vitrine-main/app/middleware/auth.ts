export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith('/admin')) {
    return
  }

  const { isAuthenticated, loadUser } = useAuth()
  await loadUser()

  if (to.path === '/admin/login' && isAuthenticated.value) {
    return navigateTo('/admin')
  }

  if (to.path !== '/admin/login' && !isAuthenticated.value) {
    return navigateTo('/admin/login')
  }
})
