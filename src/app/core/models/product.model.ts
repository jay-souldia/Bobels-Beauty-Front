export interface Product {
  id: string;
  name: string;
  description?: string;
  usageInstructions?: string;
  composition?: string;
  usagePrecautions?: string;
  productCategoryId: string;
  productCategoryName?: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
  category?: string;
  isActive: boolean;
  sku?: string;
  weight?: number;
  dimensions?: string;
  averageRating?: number;
  reviewCount?: number;
}

export interface CreateProductDto {
  name: string;
  description?: string;
  usageInstructions?: string;
  composition?: string;
  usagePrecautions?: string;
  productCategoryId: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
  sku?: string;
  weight?: number;
  dimensions?: string;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  usageInstructions?: string;
  composition?: string;
  usagePrecautions?: string;
  productCategoryId?: string;
  price?: number;
  stockQuantity?: number;
  imageUrl?: string;
  isActive?: boolean;
  sku?: string;
  weight?: number;
  dimensions?: string;
}
