import type {
  Article,
  Categorie,
  Contact,
  Partenaire,
  Projet,
  ProjetImage,
  Service,
  TypeTravaux,
  User,
} from '~/types'

export const useApi = () => {
  type AuthUser = Pick<User, 'nom' | 'prenom' | 'role'>
  type LoginPayload = {
    email: string
    password: string
    remember_me: boolean
  }
  type ContactPayload = {
    nom: string
    email: string
    telephone?: string | null
    sujet: Contact['sujet']
    message: string
  }
  type ContactUpdatePayload = {
    nom?: string
    email?: string
    telephone?: string | null
    sujet?: Contact['sujet']
    message?: string
    lu?: boolean
  }
  type ContactReplyPayload = {
    to: string
    toName?: string
    subject: string
    message: string
    ccMe?: boolean
    attachments?: string[]
    originalMessage?: {
      sujet: string
      message: string
      date: string
    }
  }
  type ProjetListItem = Omit<Projet, 'images'>
  type ProjetDetail = Omit<Projet, 'type_travaux'> & {
    type_travaux_id?: number | null
    images?: ProjetImage[]
  }
  type ProjetImagePayload = {
    id?: number
    url: string
    alt?: string | null
    ordre?: number
  }
  type ProjetPayload = Pick<Projet, 'titre' | 'slug' | 'description' | 'image_principale' | 'localisation' | 'date_realisation'> & {
    type_travaux_id?: number | null
    publie?: boolean
    images?: ProjetImagePayload[]
    imagesToDelete?: number[]
  }
  type ServicePayload = Pick<Service, 'titre' | 'description' | 'icone' | 'ordre'>
  type PartenairePayload = Pick<Partenaire, 'nom' | 'description' | 'logo' | 'site_web' | 'type_collaboration' | 'localisation' | 'ordre' | 'mise_en_avant' | 'actif'>
  type CategoriePayload = Pick<Categorie, 'nom'>
  type TypeTravauxPayload = Pick<TypeTravaux, 'nom'>
  type ArticlePayload = Pick<Article, 'titre' | 'slug' | 'extrait' | 'contenu' | 'image'> & {
    categorie_id?: number | null
    auteur_id?: number | null
    publie?: boolean
    publie_le?: string | null
  }

  const jsonHeaders = {
    'content-type': 'application/json',
  }

  // Authentification
  const getCurrentUser = () => $fetch<{ user: AuthUser }>('/api/auth/me', {
    method: 'GET',
    credentials: 'include',
  })
  const login = (payload: LoginPayload) => $fetch<{ success: boolean; message: string; user: AuthUser }>('/api/auth/login', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
    credentials: 'include',
  })
  const logout = () => $fetch<{ success: boolean; message: string }>('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  })

  // Articles
  const getArticles = () => useFetch<{ data: Article[] }>('/api/articles')
  const fetchArticles = () => $fetch<{ data: Article[] }>('/api/articles')
  const getArticle = (slug: string) => useFetch<{ data: Article }>(`/api/articles/slug/${encodeURIComponent(slug)}`)
  const getArticleById = (id: string | number) => $fetch<Article>(`/api/articles/${id}`)
  const createArticle = (payload: ArticlePayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/articles', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updateArticle = (id: string | number, payload: Partial<ArticlePayload>) => $fetch<{ success: boolean; message: string }>(`/api/articles/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deleteArticle = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/articles/${id}`, {
    method: 'DELETE',
  })

  // Projets
  const getProjets = () => useFetch<{ data: ProjetListItem[] }>('/api/projets')
  const fetchProjets = () => $fetch<{ data: ProjetListItem[] }>('/api/projets')
  const getProjet = (slug: string) => useFetch<{ data: Projet }>(`/api/projets/slug/${encodeURIComponent(slug)}`)
  const getProjetById = (id: string | number) => $fetch<ProjetDetail>(`/api/projets/${id}`)
  const createProjet = (payload: ProjetPayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/projets', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updateProjet = (id: string | number, payload: Partial<ProjetPayload>) => $fetch<{ success: boolean; message: string }>(`/api/projets/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deleteProjet = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/projets/${id}`, {
    method: 'DELETE',
  })

  // Services
  const getServices = () => useFetch<{ data: Service[] }>('/api/services')
  const fetchServices = () => $fetch<{ data: Service[] }>('/api/services')
  const getService = (id: string | number) => $fetch<Service>(`/api/services/${id}`)
  const createService = (payload: ServicePayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/services', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updateService = (id: string | number, payload: ServicePayload) => $fetch<{ success: boolean; message: string }>(`/api/services/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deleteService = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/services/${id}`, {
    method: 'DELETE',
  })

  // Partenaires
  const getPartenaires = () => useFetch<{ data: Partenaire[] }>('/api/partenaires')
  const fetchPartenaires = () => $fetch<{ data: Partenaire[] }>('/api/partenaires')
  const getPartenaireById = (id: string | number) => $fetch<Partenaire>(`/api/partenaires/${id}`)
  const createPartenaire = (payload: PartenairePayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/partenaires', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updatePartenaire = (id: string | number, payload: PartenairePayload) => $fetch<{ success: boolean; message: string }>(`/api/partenaires/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deletePartenaire = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/partenaires/${id}`, {
    method: 'DELETE',
  })

  // Categories
  const getCategories = () => useFetch<{ data: Categorie[] }>('/api/categories')
  const fetchCategories = () => $fetch<{ data: Categorie[] }>('/api/categories')
  const getCategorie = (id: string | number) => $fetch<Categorie>(`/api/categories/${id}`)
  const createCategorie = (payload: CategoriePayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/categories', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updateCategorie = (id: string | number, payload: CategoriePayload) => $fetch<{ success: boolean; message: string }>(`/api/categories/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deleteCategorie = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/categories/${id}`, {
    method: 'DELETE',
  })

  // Types de travaux
  const getTypeTravaux = () => useFetch<{ data: TypeTravaux[] }>('/api/type-travaux')
  const fetchTypeTravaux = () => $fetch<{ data: TypeTravaux[] }>('/api/type-travaux')
  const createTypeTravaux = (payload: TypeTravauxPayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/type-travaux', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updateTypeTravaux = (id: string | number, payload: TypeTravauxPayload) => $fetch<{ success: boolean; message: string }>(`/api/type-travaux/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deleteTypeTravaux = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/type-travaux/${id}`, {
    method: 'DELETE',
  })

  // Contacts
  const getContacts = () => useFetch<{ data: Contact[] }>('/api/contact')
  const fetchContacts = () => $fetch<{ data: Contact[] }>('/api/contact')
  const getContactById = (id: string | number) => $fetch<Contact>(`/api/contact/${id}`)
  const createContact = (payload: ContactPayload) => $fetch<{ success: boolean; id: number; message: string }>('/api/contact', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const updateContact = (id: string | number, payload: ContactUpdatePayload) => $fetch<{ success: boolean; message: string }>(`/api/contact/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })
  const deleteContact = (id: string | number) => $fetch<{ success: boolean; message: string }>(`/api/contact/${id}`, {
    method: 'DELETE',
  })
  const sendContactReply = (payload: ContactReplyPayload) => $fetch<{ success: boolean; message: string; messageId: string }>('/api/contact/reply', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(payload),
  })

  // Medias
  const uploadMedia = (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    return $fetch<{ success: boolean; url: string; message: string }>('/api/medias/upload', {
      method: 'POST',
      body: formData,
    })
  }

  return {
    // Auth
    getCurrentUser,
    login,
    logout,

    // Articles
    getArticles,
    fetchArticles,
    getArticle,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle,

    // Projets
    getProjets,
    fetchProjets,
    getProjet,
    getProjetById,
    createProjet,
    updateProjet,
    deleteProjet,

    // Services
    getServices,
    fetchServices,
    getService,
    createService,
    updateService,
    deleteService,

    // Partenaires
    getPartenaires,
    fetchPartenaires,
    getPartenaireById,
    createPartenaire,
    updatePartenaire,
    deletePartenaire,

    // Categories
    getCategories,
    fetchCategories,
    getCategorie,
    createCategorie,
    updateCategorie,
    deleteCategorie,

    // Types de travaux
    getTypeTravaux,
    fetchTypeTravaux,
    createTypeTravaux,
    updateTypeTravaux,
    deleteTypeTravaux,

    // Contacts
    getContacts,
    fetchContacts,
    getContactById,
    createContact,
    updateContact,
    deleteContact,
    sendContactReply,

    // Medias
    uploadMedia,
  }
}
