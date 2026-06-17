import { Service } from './service.model';

export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
  iconName?: string;
  displayOrder: number;
  isActive: boolean;
  services?: Service[];
}

export interface CreateServiceCategoryDto {
  name: string;
  description?: string;
  iconName?: string;
  displayOrder: number;
}
