import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import type { ProductCategory, ProductCondition, ProductDetail, ProductListResponse } from '../models/product';

export interface AdminProductPayload {
  name: string;
  brand: string;
  model: string;
  category: ProductCategory;
  price: number;
  original_price?: number | null;
  condition: ProductCondition;
  battery_health: number;
  warranty_days?: number | null;
  description: string;
  images?: string[];
  is_featured?: boolean;
  product_type?: string;
  storage?: string;
  ram?: string;
  processor?: string;
  display?: string;
  camera?: string;
  color?: string;
}

@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private readonly base = `${environment.apiBaseUrl}/admin/products`;

  constructor(private readonly http: HttpClient) {}

  listAll(): Observable<ProductListResponse> {
    return this.http.get<ProductListResponse>(this.base);
  }

  create(payload: AdminProductPayload): Observable<ProductDetail> {
    return this.http.post<ProductDetail>(this.base, payload);
  }

  update(id: string, payload: Partial<AdminProductPayload>): Observable<ProductDetail> {
    return this.http.patch<ProductDetail>(`${this.base}/${id}`, payload);
  }

  /**
   * Creates a product by sending all fields plus the image file as multipart/form-data.
   * The backend uploads the image to Cloudinary and stores the resulting URL.
   */
  createWithImage(
    fields: Omit<AdminProductPayload, 'images'>,
    imageFile: File,
  ): Observable<ProductDetail> {
    return this.http.post<ProductDetail>(this.base, this.buildFormData(fields, imageFile));
  }

  /**
   * Updates a product. Always sends multipart/form-data so NestJS's
   * FileInterceptor can parse the body correctly. When imageFile is provided
   * the old Cloudinary image is replaced; when omitted only text fields are
   * patched.
   */
  updateWithImage(
    id: string,
    fields: Partial<Omit<AdminProductPayload, 'images'>>,
    imageFile?: File,
  ): Observable<ProductDetail> {
    return this.http.patch<ProductDetail>(
      `${this.base}/${id}`,
      this.buildFormData(fields, imageFile),
    );
  }

  markSold(id: string): Observable<{ status: string }> {
    return this.http.patch<{ status: string }>(`${this.base}/${id}/sold`, {});
  }

  hide(id: string): Observable<void> {
    return this.http.patch<void>(`${this.base}/${id}/hide`, {});
  }

  restore(id: string): Observable<void> {
    return this.http.patch<void>(`${this.base}/${id}/restore`, {});
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  /**
   * Converts a plain fields object plus an image file into a FormData instance
   * that NestJS's FileInterceptor can parse. undefined/null values are omitted.
   * Booleans are serialised as "true"/"false" strings so the backend @Transform
   * decorator can coerce them back to boolean after multipart parsing.
   */
  private buildFormData(
    fields: Record<string, unknown>,
    imageFile?: File,
  ): FormData {
    const formData = new FormData();
    if (imageFile) {
      formData.append('image', imageFile);
    }

    for (const [key, value] of Object.entries(fields)) {
      if (value === undefined || value === null) continue;

      if (Array.isArray(value)) {
        value.forEach(item => formData.append(key, String(item)));
      } else if (typeof value === 'boolean') {
        formData.append(key, value ? 'true' : 'false');
      } else {
        formData.append(key, String(value));
      }
    }

    return formData;
  }
}
