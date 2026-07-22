import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { definePreset } from '@primeng/themes';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authInterceptor, errorInterceptor])
    ),
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: definePreset(Aura, {
          semantic: {
            // ── Couleur primaire : vert signature ──────────────────
            primary: {
              50:  '#f0fdf4',
              100: '#dcfce7',
              200: '#bbf7d0',
              300: '#86efac',
              400: '#4ade80',
              500: '#22C55E',
              600: '#16A34A',
              700: '#15803D',
              800: '#166534',
              900: '#14532D',
              950: '#052E16',
            },
            colorScheme: {
              dark: {
                // ── Surfaces (fond de page → cartes → éléments) ──────
                surface: {
                  0:   '#0B0F1A',
                  50:  '#0F1422',
                  100: '#131929',
                  200: '#1a2035',
                  300: '#242c44',
                  400: '#2e3854',
                  500: '#384464',
                  600: '#4a5574',
                  700: '#6b7999',
                  800: '#94a3ba',
                  900: '#c4cedd',
                  950: '#e6ecf5',
                },
                // ── Primaire en dark ──────────────────────────────────
                primary: {
                  color:         '#22C55E',
                  contrastColor: '#ffffff',
                  hoverColor:    '#16A34A',
                  activeColor:   '#15803D',
                },
                // ── Champs de formulaire ──────────────────────────────
                formField: {
                  background:             '#131929',
                  disabledBackground:     '#0F1422',
                  filledBackground:       '#131929',
                  filledHoverBackground:  '#1a2035',
                  filledFocusBackground:  '#131929',
                  borderColor:            'rgba(255,255,255,0.10)',
                  hoverBorderColor:       '#22C55E',
                  focusBorderColor:       '#22C55E',
                  color:                  '#ffffff',
                  disabledColor:          '#6B7280',
                  placeholderColor:       '#6B7280',
                  floatLabelColor:        '#A0A0A0',
                  floatLabelFocusColor:   '#22C55E',
                  floatLabelActiveColor:  '#22C55E',
                  iconColor:              '#A0A0A0',
                  shadow:                 'none',
                },
                // ── Contenu (panneaux, cards) ─────────────────────────
                content: {
                  background:      '#0B0F1A',
                  hoverBackground: 'rgba(255,255,255,0.05)',
                  borderColor:     'rgba(255,255,255,0.10)',
                  color:           '#ffffff',
                  hoverColor:      '#ffffff',
                },
                // ── Overlays (dialogs, dropdowns, popover) ────────────
                overlay: {
                  select: {
                    background:  '#131929',
                    borderColor: 'rgba(255,255,255,0.12)',
                    color:       '#ffffff',
                  },
                  popover: {
                    background:  '#131929',
                    borderColor: 'rgba(255,255,255,0.12)',
                    color:       '#ffffff',
                  },
                  modal: {
                    background:  '#131929',
                    borderColor: 'rgba(255,255,255,0.12)',
                    color:       '#ffffff',
                  },
                },
                // ── Options de listes (select, multiselect) ───────────
                list: {
                  option: {
                    focusBackground:        'rgba(34, 197, 94,0.15)',
                    selectedBackground:     'rgba(34, 197, 94,0.25)',
                    selectedFocusBackground:'rgba(34, 197, 94,0.35)',
                    color:                  '#ffffff',
                    focusColor:             '#ffffff',
                    selectedColor:          '#ffffff',
                    selectedFocusColor:     '#ffffff',
                    icon:      { color: '#A0A0A0', focusColor: '#ffffff' },
                  },
                  optionGroup: {
                    background: '#0F1422',
                    color:      '#A0A0A0',
                  },
                },
                // ── Navigation (sidebar, menu) ────────────────────────
                navigation: {
                  item: {
                    focusBackground:  'rgba(34, 197, 94,0.15)',
                    activeBackground: 'rgba(34, 197, 94,0.20)',
                    color:            '#A0A0A0',
                    focusColor:       '#ffffff',
                    activeColor:      '#22C55E',
                    icon: {
                      color:       '#6B7280',
                      focusColor:  '#ffffff',
                      activeColor: '#22C55E',
                    },
                  },
                  submenuLabel: { background: 'transparent', color: '#6B7280' },
                },
              }
            }
          }
        }),
        options: {
          darkModeSelector: ':root',   // force le dark mode en permanence
          cssLayer: { name: 'primeng', order: 'tailwind-base, primeng, tailwind-utilities' }
        }
      },
      ripple: true
    })
  ]
};
