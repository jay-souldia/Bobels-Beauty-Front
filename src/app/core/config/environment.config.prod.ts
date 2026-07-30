/**
 * Configuration de PRODUCTION.
 * Substituée à environment.config.ts au build via le `fileReplacements`
 * de la configuration `production` dans angular.json.
 *
 * Ce fichier doit exporter exactement les mêmes symboles que
 * environment.config.ts, sinon le build casse.
 *
 * Aucune valeur secrète ici : ce fichier est compilé dans le bundle envoyé au
 * navigateur. La clé Stripe *publishable* (pk_...) est publique par nature ;
 * la clé secrète (sk_...) reste côté API uniquement.
 */

export const environment = {
  production: true,

  // URLs relatives : le front et l'API sont servis sur la même origine par le
  // reverse proxy. Aucun préflight CORS, et le domaine n'est pas figé dans le
  // bundle (la même image fonctionne sur la préprod et la prod).
  apiUrl: '/api',
  apiBase: '',

  // TODO: remplacer par la clé publishable live du compte Stripe avant la mise
  // en production. Tant qu'elle vaut ce placeholder, les paiements échoueront.
  stripePublicKey: 'pk_live_A_REMPLACER'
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
