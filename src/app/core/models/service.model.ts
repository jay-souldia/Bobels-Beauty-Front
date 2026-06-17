export interface Service {
  id: string;
  serviceCategoryId: string;
  serviceCategoryName?: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  durationMinutes: number;
  displayOrder: number;
  isActive: boolean;
  averageRating?: number;
  reviewCount?: number;
}

export interface CreateServiceDto {
  serviceCategoryId: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  durationMinutes: number;
  displayOrder: number;
}

export interface UpdateServiceDto {
  name?: string;
  description?: string;
  serviceCategoryId?: string;
  imageUrl?: string;
  price?: number;
  durationMinutes?: number;
  isActive?: boolean;
}

export interface AvailableSlot {
  date: string;
  startTime: string;
  endTime: string;
}
