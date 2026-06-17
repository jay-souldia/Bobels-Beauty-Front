export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  iconName?: string;
  displayOrder: number;
  isActive: boolean;
  products?: any[];
}

export interface CreateProductCategoryDto {
  name: string;
  description?: string;
  displayOrder: number;
}

export interface UpdateProductCategoryDto {
  name?: string;
  description?: string;
  displayOrder?: number;
  isActive?: boolean;
}
