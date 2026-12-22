export default defineNuxtConfig({
  extends: ['./layers/cellar', './layers/auth'],
  modules: ['@nuxt/ui', 'nuxt-auth-utils'],
  css: ['~/assets/css/main.css'],
  devtools: { enabled: true },
  compatibilityDate: '2026-12-01',
  runtimeConfig: {
    public: {
      allowRegistration: false,
    },
  },
  nitro: {
    preset: 'cloudflare_module',
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
    },
  },
  // Embarque les icônes dans le Worker au lieu de les charger depuis l’API Iconify.
  icon: {
    serverBundle: 'local',
  },
  colorMode: {
    preference: 'light',
    fallback: 'light',
    storageKey: 'ma-cave-a-vin-color-mode',
  },
})
