/**
 * Fichier d'export centralisé pour les utilitaires partagés
 * Usage: import { DateFormatPipe, markFormGroupTouched } from '@shared';
 */

// Composants
export * from './components/data-table/data-table.component';
export * from './components/loading-spinner/loading-spinner.component';
export * from './components/error-message/error-message.component';
export * from './components/stats-grid/stats-grid.component';
export * from './components/stats-card/stats-card.component';
export * from './components/status-badge/status-badge.component';

// Pipes
export * from './pipes/date-format.pipe';
export * from './pipes/time-format.pipe';
export * from './pipes/status-label.pipe';
export * from './pipes/currency-format.pipe';

// Directives
export * from './directives/auto-focus.directive';
export * from './directives/debounce-click.directive';
export * from './directives/loading-state.directive';

// Utils
export * from './utils/form.utils';
export * from './utils/date.utils';
export * from './utils/validation.utils';
