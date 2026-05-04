import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import type { ProductStatus } from '../../../core/models/product';

interface StatusConfig {
  label: string;
  dot: string;
  cls: string;
  bg: string;
}

const STATUS_MAP: Record<string, StatusConfig> = {
  AVAILABLE:    { label: 'Available', dot: 'bg-emerald-400', cls: 'text-emerald-700 border border-emerald-400/40', bg: 'rgba(16,185,129,0.12)' },
  SOLD_VISIBLE: { label: 'Sold',      dot: 'bg-red-400',     cls: 'text-red-700 border border-red-400/40',         bg: 'rgba(239,68,68,0.12)' },
  HIDDEN:       { label: 'Hidden',    dot: 'bg-amber-400',   cls: 'text-amber-700 border border-amber-400/40',     bg: 'rgba(245,158,11,0.12)' },
};

@Component({
  selector: 'app-status-badge',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: ProductStatus;

  get cfg(): StatusConfig {
    return STATUS_MAP[this.status] ?? STATUS_MAP['AVAILABLE'];
  }
}
