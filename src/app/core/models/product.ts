export type ProductStatus = 'AVAILABLE' | 'SOLD_VISIBLE' | 'HIDDEN';
export type ProductCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';
export type ProductCategory = 'mobiles' | 'smartwatches' | 'earphones' | 'others';

export interface ProductListItem {
  id: string;
  name: string;
  brand: string;
  model: string;
  category: ProductCategory;
  price: number;
  original_price: number | null;
  status: ProductStatus;
  condition: ProductCondition;
  battery_health: number;
  image: string;
  is_featured: boolean;
  product_type: string | null;
}

export interface ProductDetail extends ProductListItem {
  images: string[];
  description: string;
  warranty_days: number | null;
  specs: {
    storage?: string;
    ram?: string;
    processor?: string;
    display?: string;
    camera?: string;
    color?: string;
  };
  created_at: string;
}

export interface ProductListResponse {
  products: ProductListItem[];
  total: number;
  page: number;
  pageSize: number;
}
