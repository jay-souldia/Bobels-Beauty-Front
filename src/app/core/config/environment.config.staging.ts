/**
 * Configuration de PRÉPRODUCTION (staging.bobelsbeauty.fr).
 * Substituée à environment.config.ts au build via le `fileReplacements`
 * de la configuration `staging` dans angular.json.
 *
 * Identique à la production sur tout, SAUF la clé Stripe : elle est en mode
 * test, pour qu'un parcours de recette ne débite jamais une vraie carte.
 * C'est la seule raison pour laquelle la préprod a besoin de sa propre image.
 *
 * Ce fichier doit exporter exactement les mêmes symboles que
 * environment.config.ts, sinon le build casse.
 */

export const environment = {
  // `true` : on veut exactement les mêmes optimisations qu'en production,
  // sinon la recette ne teste pas le code qui sera réellement livré.
  production: true,

  // URLs relatives : le front et l'API sont servis sur la même origine par le
  // reverse proxy, quel que soit le domaine.
  apiUrl: '/api',
  apiBase: '',

  // TODO: renseigner la clé publishable de TEST du compte Stripe.
  // Doit correspondre à STRIPE_PUBLIC_KEY du .env de la stack staging.
  stripePublicKey: 'pk_test_A_REMPLACER'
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
