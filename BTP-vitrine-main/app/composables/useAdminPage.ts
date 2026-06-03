export const useAdminPage = (title: string) => {
  const adminTitle = useState('admin-title', () => 'Dashboard')

  // Mettre à jour le titre au montage de la page
  onMounted(() => {
    adminTitle.value = title
  })

  onUnmounted(() => {
    adminTitle.value = 'Dashboard'
  })
}