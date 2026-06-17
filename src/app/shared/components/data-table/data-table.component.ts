import { Component, ViewChild, inject, input, output } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe, DecimalPipe } from '@angular/common';
import { Table, TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService } from 'primeng/api';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

// ─── Public interfaces ────────────────────────────────────────────────────────

export interface TableColumn<T = any> {
  label: string;
  key: keyof T | string;
  sortable?: boolean;
  minWidth?: string;
  /**
   * text    – valeur brute ou via valueGetter
   * date    – formatée dd/MM/yyyy
   * time    – HH:mm (5 premiers caractères)
   * currency– EUR avec 2 décimales
   * number  – entier formaté
   * badge   – StatusBadgeComponent (rendez-vous, etc.)
   * image   – <img> rectangle, src via col.src()
   * avatar  – <img> cercle avec fallback initiales
   * tag     – <p-tag> avec severity
   * icon    – <i class="pi …">
   * html    – [innerHTML] brut (admin uniquement)
   */
  type?: 'text' | 'date' | 'time' | 'currency' | 'number' | 'badge'
       | 'image' | 'avatar' | 'tag' | 'icon' | 'html'
       | 'custom'; // rétro-compatibilité

  // type: 'text' — valeur calculée
  valueGetter?: (row: T) => string;

  // type: 'image' | 'avatar'
  src?: (row: T) => string | null | undefined;
  alt?: (row: T) => string;
  imgSize?: string;        // défaut: '56px' (image) / '44px' (avatar)
  initials?: (row: T) => string; // fallback avatar

  // type: 'tag'
  tagLabel?: (row: T) => string;
  severity?: (row: T) => string;

  // type: 'icon'
  iconClass?: (row: T) => string;

  // type: 'html' — utilisation admin uniquement
  html?: (row: T) => string;

  // type: 'custom' — rétro-compatibilité (rendu HTML via innerHTML)
  customRenderer?: (row: T) => string;
}

export interface TableAction<T = any> {
  label: string;
  icon: string;                // suffixe PrimeNG, ex: 'pencil', 'trash', 'check'
  handler: (row: T) => void;
  condition?: (row: T) => boolean;
  severity?: string;           // 'secondary' | 'danger' | 'success' | 'warn' | …
  color?: 'primary' | 'accent' | 'warn'; // rétro-compatibilité
  /** Si défini, affiche un p-confirmdialog avant d'appeler handler */
  confirmMessage?: string | ((row: T) => string);
}

export interface TablePaginationConfig {
  pageSize: number;
  pageSizeOptions: number[];
}

export interface ToolbarConfig {
  newLabel: string;           // ex: 'Nouvelle Prestation'
  showExport?: boolean;       // défaut false
}

// ─── Component ───────────────────────────────────────────────────────────────

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule,
    TableModule, ButtonModule, TagModule, ToolbarModule,
    ConfirmDialogModule, IconFieldModule, InputIconModule, InputTextModule,
    TooltipModule,
    StatusBadgeComponent,
    DatePipe, CurrencyPipe, DecimalPipe
  ],
  providers: [ConfirmationService],
  templateUrl: './data-table.component.html'
})
export class DataTableComponent<T = any> {
  @ViewChild('dt') dt?: Table;
  private confirmationService = inject(ConfirmationService);

  // ── Inputs ──────────────────────────────────────────────────────────────────
  columns        = input<TableColumn<T>[]>([]);
  data           = input<T[]>([]);
  actions        = input<TableAction<T>[]>();
  loading        = input<boolean>(false);
  pagination     = input<TablePaginationConfig>();
  statusType     = input<'appointment' | 'order' | 'review' | 'training'>();
  toolbar        = input<ToolbarConfig>();
  globalFilterFields = input<string[]>([]);
  formVisible    = input<boolean>(false);

  // ── Outputs ─────────────────────────────────────────────────────────────────
  newClicked       = output<void>();
  deleteConfirmed  = output<T[]>();
  rowAction        = output<{ action: string; row: T }>();

  // ── State ───────────────────────────────────────────────────────────────────
  selectedRows: T[] | null = null;

  get totalCols(): number {
    return this.columns().length
      + (this.actions()?.length ? 1 : 0)
      + (this.toolbar() ? 1 : 0);
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────
  getKey(col: TableColumn<T>): string { return String(col.key); }

  getValue(obj: any, path: string | keyof T): any {
    return String(path).split('.').reduce((v, k) => v?.[k], obj);
  }

  formatTime(t: string): string { return t ? t.substring(0, 5) : ''; }

  getVisibleActions(row: T): TableAction<T>[] {
    return this.actions()?.filter(a => !a.condition || a.condition(row)) ?? [];
  }

  getActionSeverity(action: TableAction<T>): string | undefined {
    if (action.severity) return action.severity;
    if (action.color === 'warn') return 'danger';
    if (action.color === 'accent') return 'success';
    return undefined; // primary par défaut
  }

  // ── Toolbar handlers ────────────────────────────────────────────────────────
  onNewClicked(): void { this.newClicked.emit(); }

  onDeleteSelected(): void {
    const items = [...(this.selectedRows || [])];
    if (!items.length) return;
    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer les ${items.length} élément(s) sélectionné(s) ?`,
      header: 'Confirmer la suppression',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: { label: 'Non', severity: 'secondary', variant: 'text' },
      acceptButtonProps: { severity: 'danger', label: 'Oui, supprimer' },
      accept: () => {
        this.selectedRows = null;
        this.deleteConfirmed.emit(items);
      }
    });
  }

  // ── Row action handler ──────────────────────────────────────────────────────
  onAction(action: TableAction<T>, row: T): void {
    if (action.confirmMessage) {
      const msg = typeof action.confirmMessage === 'function'
        ? action.confirmMessage(row)
        : action.confirmMessage;
      this.confirmationService.confirm({
        message: msg,
        header: 'Confirmation',
        icon: 'pi pi-exclamation-triangle',
        rejectButtonProps: { label: 'Non', severity: 'secondary', variant: 'text' },
        acceptButtonProps: { severity: 'danger', label: 'Oui' },
        accept: () => {
          action.handler(row);
          this.rowAction.emit({ action: action.label, row });
        }
      });
    } else {
      action.handler(row);
      this.rowAction.emit({ action: action.label, row });
    }
  }
}
