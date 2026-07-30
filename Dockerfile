# syntax=docker/dockerfile:1

# ============================================================
#  Étape 1 : build Angular
# ============================================================
# Angular 21 exige Node >= 20.19 / >= 22.12.
FROM node:22-alpine AS build
WORKDIR /app

# npm ci sur le seul package-lock : le layer reste en cache tant que les
# dépendances ne bougent pas.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# `production` ou `staging` : la configuration choisie applique le
# fileReplacements défini dans angular.json (environment.config.ts ->
# environment.config.prod.ts ou .staging.ts).
#
# Contrairement à l'API, le front ne peut pas être « construit une fois puis
# déployé partout » : sa configuration — dont la clé Stripe publishable — est
# compilée dans le bundle. D'où deux images distinctes.
ARG BUILD_CONFIGURATION=production
RUN npm run build -- --configuration ${BUILD_CONFIGURATION}

# ============================================================
#  Étape 2 : service des fichiers statiques
# ============================================================
FROM nginx:1.27-alpine AS final

COPY nginx.conf /etc/nginx/conf.d/default.conf

# Le builder @angular/build:application émet dans dist/<projet>/browser.
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --quiet --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
