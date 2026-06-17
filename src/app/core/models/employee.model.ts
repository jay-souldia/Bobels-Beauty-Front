export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phoneNumber?: string;
  position: string;
  bio?: string;
  imageUrl?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface CreateEmployeeDto {
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber?: string;
  position: string;
  bio?: string;
  imageUrl?: string;
  displayOrder: number;
}

export interface UpdateEmployeeDto {
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber?: string;
  position: string;
  bio?: string;
  imageUrl?: string;
  displayOrder: number;
  isActive: boolean;
}
