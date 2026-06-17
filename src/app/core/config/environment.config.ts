/**
 * Configuration centralisée de l'environnement
 * Tous les services doivent importer cette configuration au lieu de hardcoder les URLs
 */

export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000/api',
  apiBase: 'http://localhost:5000',
  stripePublicKey: 'pk_test_51TZHgnGpxupUnsBmBD1UM1rZxDLXHkp6sAWJGD4SrhDY6x5AFwD5xRMfnpJGiYFRKJIrXHEARhIk0VRCLACGIEBZ004xTJPIzP'
};

export const API_CONFIG = {
  endpoints: {
    // Endpoints publics
    public: environment.apiUrl,

    // Endpoints admin (avec préfixe /admin)
    admin: `${environment.apiUrl}/admin`,

    // Endpoints auth
    auth: `${environment.apiUrl}/auth`
  }
};

// Pour la production, utiliser:
// export const environment = {
//   production: true,
//   apiUrl: 'https://api.bobelsbeauty.com/api'
// };
