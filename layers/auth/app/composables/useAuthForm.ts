import { FetchError } from 'ofetch'

export function useAuthForm() {
  const { fetch: refreshSession } = useUserSession()
  const { allowRegistration } = useRuntimeConfig().public
  const email = ref('')
  const password = ref('')
  const passwordConfirmation = ref('')
  const isRegistering = ref(false)
  const isSubmitting = ref(false)
  const errorMessage = ref('')

  async function submit() {
    errorMessage.value = ''

    if (isRegistering.value && password.value !== passwordConfirmation.value) {
      errorMessage.value = 'Les deux mots de passe ne correspondent pas.'
      return
    }

    isSubmitting.value = true
    try {
      await $fetch(isRegistering.value ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        body: { email: email.value, password: password.value },
      })
      await refreshSession()
      await navigateTo('/')
    } catch (error) {
      console.error('Échec de l’authentification.', error)
      errorMessage.value = error instanceof FetchError && error.data?.message
        ? error.data.message
        : 'Une erreur est survenue lors de la connexion.'
    } finally {
      isSubmitting.value = false
    }
  }

  function toggleRegistration() {
    isRegistering.value = !isRegistering.value
    passwordConfirmation.value = ''
    errorMessage.value = ''
  }

  return {
    email,
    password,
    passwordConfirmation,
    allowRegistration,
    isRegistering,
    isSubmitting,
    errorMessage,
    submit,
    toggleRegistration,
  }
}
