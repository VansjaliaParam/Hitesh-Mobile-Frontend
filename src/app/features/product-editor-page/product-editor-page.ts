import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  signal,
} from '@angular/core';

type WarrantyUnit = 'days' | 'months' | 'years';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminProductService } from '../../core/services/admin-product.service';
import { ProductService } from '../../core/services/product.service';
import type { ProductCategory, ProductCondition } from '../../core/models/product';

const MIN_FILE_SIZE_BYTES = 100 * 1024;        // 100 KB
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;  // 10 MB

@Component({
  selector: 'app-product-editor-page',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-editor-page.html',
  styleUrl: './product-editor-page.scss',
})
export class ProductEditorPage implements OnInit, OnDestroy {
  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;

  editId: string | null = null;
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly isOthers = signal(false);
  readonly warrantyUnit = signal<WarrantyUnit>('days');

  readonly selectedImageFile = signal<File | null>(null);
  readonly imagePreviewUrl = signal<string | null>(null);
  readonly existingImageUrl = signal<string | null>(null);
  readonly imageError = signal('');

  private objectUrl: string | null = null;

  readonly warrantyUnits: { value: WarrantyUnit; label: string }[] = [
    { value: 'days',   label: 'Days'   },
    { value: 'months', label: 'Months' },
    { value: 'years',  label: 'Years'  },
  ];

  private readonly warrantyMultipliers: Record<WarrantyUnit, number> = {
    days: 1, months: 30, years: 365,
  };

  readonly categories: { value: ProductCategory; label: string }[] = [
    { value: 'mobiles', label: 'Mobiles' },
    { value: 'smartwatches', label: 'Smart Watches' },
    { value: 'earphones', label: 'Earphones' },
    { value: 'others', label: 'Others' },
  ];

  readonly conditions: { value: ProductCondition; label: string }[] = [
    { value: 'NEW', label: 'New' },
    { value: 'LIKE_NEW', label: 'Like New' },
    { value: 'GOOD', label: 'Good' },
    { value: 'FAIR', label: 'Fair' },
  ];

  readonly form = new FormGroup({
    name:           new FormControl('', { nonNullable: true, validators: Validators.required }),
    brand:          new FormControl('', { nonNullable: true, validators: Validators.required }),
    model:          new FormControl('', { nonNullable: true, validators: Validators.required }),
    category:       new FormControl<ProductCategory>('mobiles', { nonNullable: true, validators: Validators.required }),
    price:          new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
    original_price: new FormControl<number | null>(null),
    condition:      new FormControl<ProductCondition>('GOOD', { nonNullable: true, validators: Validators.required }),
    battery_health: new FormControl<number>(0, { nonNullable: true, validators: [Validators.min(0), Validators.max(100)] }),
    warranty_value: new FormControl<number | null>(null),
    description:    new FormControl('', { nonNullable: true, validators: Validators.required }),
    is_featured:    new FormControl(false, { nonNullable: true }),
    product_type:   new FormControl('', { nonNullable: true }),
    storage:        new FormControl('', { nonNullable: true }),
    ram:            new FormControl('', { nonNullable: true }),
    processor:      new FormControl('', { nonNullable: true }),
    display:        new FormControl('', { nonNullable: true }),
    camera:         new FormControl('', { nonNullable: true }),
    color:          new FormControl('', { nonNullable: true }),
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly adminProductService: AdminProductService,
    private readonly productService: ProductService,
  ) {}

  ngOnInit(): void {
    this.editId = this.route.snapshot.paramMap.get('id');

    this.form.controls.category.valueChanges.subscribe(cat => {
      this.isOthers.set(cat === 'others');
      if (cat !== 'others') {
        this.form.controls.product_type.setValue('');
      }
    });

    if (!this.editId) {
      const catParam = this.route.snapshot.queryParamMap.get('category') as ProductCategory | null;
      if (catParam && this.categories.some(c => c.value === catParam)) {
        this.form.patchValue({ category: catParam });
      }
      this.isOthers.set(this.form.controls.category.value === 'others');
      return;
    }

    this.loading.set(true);
    this.productService.getProduct(this.editId).subscribe({
      next: p => {
        this.form.patchValue({
          name: p.name,
          brand: p.brand,
          model: p.model,
          category: p.category,
          price: p.price,
          original_price: p.original_price,
          condition: p.condition,
          battery_health: p.battery_health,
          warranty_value: this.detectWarrantyValue(p.warranty_days),
          description: p.description,
          is_featured: p.is_featured,
          product_type: p.product_type ?? '',
          storage: p.specs?.storage ?? '',
          ram: p.specs?.ram ?? '',
          processor: p.specs?.processor ?? '',
          display: p.specs?.display ?? '',
          camera: p.specs?.camera ?? '',
          color: p.specs?.color ?? '',
        });
        this.existingImageUrl.set(p.images[0] ?? null);
        this.isOthers.set(p.category === 'others');
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load product.');
        this.loading.set(false);
      },
    });
  }

  ngOnDestroy(): void {
    this.revokeObjectUrl();
  }

  /** Handles the native file-input change event. Validates type and size before previewing. */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.imageError.set('Only image files are allowed (JPEG, PNG, WebP, etc.).');
      input.value = '';
      return;
    }

    if (file.size < MIN_FILE_SIZE_BYTES) {
      this.imageError.set(
        `File is too small (${(file.size / 1024).toFixed(0)} KB) — minimum size is 100 KB.`,
      );
      input.value = '';
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      this.imageError.set(
        `File size is ${(file.size / 1024 / 1024).toFixed(1)} MB — maximum allowed is 10 MB.`,
      );
      input.value = '';
      return;
    }

    this.imageError.set('');
    this.selectedImageFile.set(file);
    this.revokeObjectUrl();
    this.objectUrl = URL.createObjectURL(file);
    this.imagePreviewUrl.set(this.objectUrl);
  }

  /** Discards the selected file and reverts the preview to the existing image (edit) or empty (create). */
  clearSelectedImage(): void {
    this.revokeObjectUrl();
    this.selectedImageFile.set(null);
    this.imagePreviewUrl.set(null);
    this.imageError.set('');
    if (this.fileInputRef?.nativeElement) {
      this.fileInputRef.nativeElement.value = '';
    }
  }

  onBatteryHealthInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const val = Number(el.value);
    if (el.value === '' || isNaN(val)) return;
    const clamped = Math.min(Math.max(val, 0), 100);
    if (clamped !== val) {
      el.value = String(clamped);
      this.form.controls.battery_health.setValue(clamped, { emitEvent: false });
    }
  }

  onBrandInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const raw = el.value;
    if (!raw) return;
    const cursor = el.selectionStart ?? raw.length;
    const lettersOnly = raw.replace(/[^a-zA-Z\s]/g, '');
    const transformed = lettersOnly.charAt(0).toUpperCase() + lettersOnly.slice(1).toLowerCase();
    if (transformed === raw) return;
    this.form.controls.brand.setValue(transformed, { emitEvent: false });
    // Adjust cursor back by however many chars were stripped before its original position
    const stripped = raw.slice(0, cursor).replace(/[^a-zA-Z\s]/g, '').length;
    requestAnimationFrame(() => el.setSelectionRange(stripped, stripped));
  }

  save(): void {
    if (this.form.invalid || this.saving()) return;

    // Require an image when creating a new product
    if (!this.editId && !this.selectedImageFile()) {
      this.imageError.set('Please select an image before saving.');
      return;
    }

    this.error.set('');
    this.saving.set(true);

    const r = this.form.getRawValue();
    const fields = {
      name: r.name,
      brand: r.brand,
      model: r.model,
      category: r.category,
      price: r.price!,
      original_price: r.original_price ?? undefined,
      condition: r.condition,
      battery_health: r.battery_health,
      warranty_days: r.warranty_value != null
        ? r.warranty_value * this.warrantyMultipliers[this.warrantyUnit()]
        : undefined,
      description: r.description,
      is_featured: r.is_featured,
      product_type: r.product_type || undefined,
      storage: r.storage || undefined,
      ram: r.ram || undefined,
      processor: r.processor || undefined,
      display: r.display || undefined,
      camera: r.camera || undefined,
      color: r.color || undefined,
    };

    const file = this.selectedImageFile();

    const op$ = this.editId
      ? this.adminProductService.updateWithImage(this.editId, fields, file ?? undefined)
      : this.adminProductService.createWithImage(fields, file!);

    op$.subscribe({
      next: () => void this.router.navigate(['/dashboard']),
      error: () => {
        this.error.set('Failed to save. Check all required fields and try again.');
        this.saving.set(false);
      },
    });
  }

  triggerFileInput(): void {
    this.fileInputRef.nativeElement.click();
  }

  setWarrantyUnit(unit: WarrantyUnit): void {
    this.warrantyUnit.set(unit);
  }

  private detectWarrantyValue(days: number | null): number | null {
    if (!days) return null;
    if (days % 365 === 0) { this.warrantyUnit.set('years');  return days / 365; }
    if (days % 30  === 0) { this.warrantyUnit.set('months'); return days / 30;  }
    this.warrantyUnit.set('days');
    return days;
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }
}
