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
            // ── Couleur primaire : violet signature ──────────────────
            primary: {
              50:  '#f5f3ff',
              100: '#ede9fe',
              200: '#ddd6fe',
              300: '#c4b5fd',
              400: '#a78bfa',
              500: '#7F5AF0',
              600: '#6944D6',
              700: '#5533BB',
              800: '#4422A0',
              900: '#341185',
              950: '#240A6A',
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
                  color:         '#7F5AF0',
                  contrastColor: '#ffffff',
                  hoverColor:    '#6944D6',
                  activeColor:   '#5533BB',
                },
                // ── Champs de formulaire ──────────────────────────────
                formField: {
                  background:             '#131929',
                  disabledBackground:     '#0F1422',
                  filledBackground:       '#131929',
                  filledHoverBackground:  '#1a2035',
                  filledFocusBackground:  '#131929',
                  borderColor:            'rgba(255,255,255,0.10)',
                  hoverBorderColor:       '#7F5AF0',
                  focusBorderColor:       '#7F5AF0',
                  color:                  '#ffffff',
                  disabledColor:          '#6B7280',
                  placeholderColor:       '#6B7280',
                  floatLabelColor:        '#A0A0A0',
                  floatLabelFocusColor:   '#7F5AF0',
                  floatLabelActiveColor:  '#7F5AF0',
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
                    focusBackground:        'rgba(127,90,240,0.15)',
                    selectedBackground:     'rgba(127,90,240,0.25)',
                    selectedFocusBackground:'rgba(127,90,240,0.35)',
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
                    focusBackground:  'rgba(127,90,240,0.15)',
                    activeBackground: 'rgba(127,90,240,0.20)',
                    color:            '#A0A0A0',
                    focusColor:       '#ffffff',
                    activeColor:      '#7F5AF0',
                    icon: {
                      color:       '#6B7280',
                      focusColor:  '#ffffff',
                      activeColor: '#7F5AF0',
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
