import { Component, Input, Output, EventEmitter } from '@angular/core';

export type ActionType =
  | 'view' | 'edit' | 'delete' | 'password'
  | 'activate' | 'deactivate' | 'calendar' | 'report'
  | 'download-pdf' | 'download-photos' | 'download-cert'
  | 'evaluate' | 'availability';

@Component({
  selector: 'app-table-action-btn',
  standalone: true,
  imports: [],
  templateUrl: './table-action-btn.component.html',
})
export class TableActionBtnComponent {
  @Input() type: ActionType = 'view';
  @Input() title = '';
  @Input() disabled = false;
  @Input() loading = false;
  @Output() clicked = new EventEmitter<void>();

  private readonly COLOR_MAP: Record<string, string> = {
    'view':            'btn-primary',
    'edit':            'btn-warning',
    'delete':          'btn-error',
    'password':        'btn-info',
    'activate':        'btn-success',
    'deactivate':      'btn-error',
    'calendar':        'btn-primary',
    'report':          'btn-success',
    'download-pdf':    'btn-error',
    'download-photos': 'btn-accent',
    'download-cert':   'btn-info',
    'evaluate':        'btn-warning',
    'availability':    'btn-warning',
  };

  private readonly SPINNER_MAP: Record<string, string> = {
    'download-pdf':    'border-red-300 border-t-red-600',
    'download-photos': 'border-violet-300 border-t-violet-600',
  };

  readonly PATHS: Record<string, string[]> = {
    'view': [
      'M15 12a3 3 0 11-6 0 3 3 0 016 0z',
      'M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
    ],
    'edit': [
      'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
    ],
    'delete': [
      'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
    ],
    'password': [
      'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z',
    ],
    'activate': [
      'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    ],
    'deactivate': [
      'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636',
    ],
    'calendar': [
      'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    ],
    'report': [
      'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    ],
    'download-pdf': [
      'M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    ],
    'download-photos': [
      'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z',
    ],
    'download-cert': [
      'M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    ],
    'evaluate': [
      'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
    ],
    'availability': [
      'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
    ],
  };

  get buttonClass(): string {
    const color = this.COLOR_MAP[this.type] ?? 'btn-primary';
    return `btn btn-circle btn-text btn-sm disabled:opacity-40 disabled:cursor-not-allowed ${color}`;
  }

  get spinnerClass(): string {
    return this.SPINNER_MAP[this.type] ?? 'border-gray-300 border-t-gray-600';
  }

  get paths(): string[] {
    return this.PATHS[this.type] ?? [];
  }
}
