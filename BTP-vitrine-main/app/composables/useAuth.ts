export const useAuth = () => {
  const {
    getCurrentUser,
    login: loginRequest,
    logout: logoutRequest,
  } = useApi()

  const user = useState<{
    nom: string;
    prenom: string;
    role: "admin" | "editeur";
  } | null>("auth_user", () => null);

  const loaded = useState<boolean>("auth_user_loaded", () => false);

  const isAuthenticated = computed(() => !!user.value);
  const isAdmin = computed(() => user.value?.role === "admin");

  const loadUser = async () => {
    if (loaded.value) return;

    try {
      const data = await getCurrentUser();
      user.value = data.user;
    } catch {
      user.value = null;
    } finally {
      loaded.value = true;
    }
  };

  const login = async (credentials: {
    email: string;
    password: string;
    remember_me: boolean;
  }) => {
    const data = await loginRequest(credentials);

    user.value = data.user;
    loaded.value = true;
    return data;
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } catch (error) {
      console.error("[Auth Logout] Erreur:", error);
    } finally {
      user.value = null;
      loaded.value = true;
      await navigateTo("/admin/login", { replace: true });
    }
  };

  return {
    user,
    loaded,
    isAuthenticated,
    isAdmin,
    loadUser,
    login,
    logout,
  };
};
