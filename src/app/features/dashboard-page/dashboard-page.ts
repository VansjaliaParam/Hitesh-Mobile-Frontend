import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { AdminProductService } from '../../core/services/admin-product.service';
import type { ProductCategory, ProductListItem } from '../../core/models/product';

interface DashState {
  loading: boolean;
  products: ProductListItem[];
}

interface ConfirmState {
  id: string;
  action: 'sold' | 'delete';
  name: string;
}

type CategoryFilter = ProductCategory | 'all';

interface CategoryTab {
  label: string;
  value: CategoryFilter;
  icon: string;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage implements OnInit {
  private readonly refresh$ = new BehaviorSubject<void>(undefined);
  state$!: Observable<DashState>;
  readonly actionId = signal<string | null>(null);
  readonly selectedCategory = signal<CategoryFilter>('all');
  readonly confirmState = signal<ConfirmState | null>(null);

  readonly categoryTabs: CategoryTab[] = [
    { label: 'All', value: 'all', icon: 'layout-grid' },
    { label: 'Mobiles', value: 'mobiles', icon: 'smartphone' },
    { label: 'Smart Watches', value: 'smartwatches', icon: 'watch' },
    { label: 'Earphones', value: 'earphones', icon: 'headphones' },
    { label: 'Others', value: 'others', icon: 'more-horizontal' },
  ];

  constructor(private readonly adminProductService: AdminProductService) {}

  ngOnInit(): void {
    this.state$ = this.refresh$.pipe(
      switchMap(() =>
        this.adminProductService.listAll().pipe(
          map(res => ({ loading: false, products: res.products })),
          catchError(() => of({ loading: false, products: [] })),
          startWith<DashState>({ loading: true, products: [] }),
        ),
      ),
    );
  }

  count(products: ProductListItem[], status: string): number {
    return products.filter(p => p.status === status).length;
  }

  categoryCount(products: ProductListItem[], cat: CategoryFilter): number {
    if (cat === 'all') return products.length;
    return products.filter(p => p.category === cat).length;
  }

  filteredProducts(products: ProductListItem[]): ProductListItem[] {
    const cat = this.selectedCategory();
    if (cat === 'all') return products;
    return products.filter(p => p.category === cat);
  }

  selectCategory(cat: CategoryFilter): void {
    this.selectedCategory.set(cat);
  }

  requestSold(product: ProductListItem): void {
    this.confirmState.set({ id: product.id, action: 'sold', name: product.name });
  }

  requestDelete(product: ProductListItem): void {
    this.confirmState.set({ id: product.id, action: 'delete', name: product.name });
  }

  onCancelConfirm(): void {
    this.confirmState.set(null);
  }

  onConfirm(): void {
    const state = this.confirmState();
    if (!state) return;
    this.confirmState.set(null);
    if (state.action === 'sold') {
      this.executeSold(state.id);
    } else {
      this.executeDelete(state.id);
    }
  }

  private executeSold(id: string): void {
    this.actionId.set(id);
    this.adminProductService.markSold(id).subscribe({
      next: () => { this.actionId.set(null); this.refresh$.next(); },
      error: () => this.actionId.set(null),
    });
  }

  private executeDelete(id: string): void {
    this.actionId.set(id);
    this.adminProductService.remove(id).subscribe({
      next: () => { this.actionId.set(null); this.refresh$.next(); },
      error: () => this.actionId.set(null),
    });
  }

  restore(id: string): void {
    this.actionId.set(id);
    this.adminProductService.restore(id).subscribe({
      next: () => { this.actionId.set(null); this.refresh$.next(); },
      error: () => this.actionId.set(null),
    });
  }
}
