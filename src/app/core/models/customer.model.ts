export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  registrationDate: string;
  lastVisitDate?: string;
  totalAppointments?: number;
  totalSpent?: number;
  isActive: boolean;
  notes?: string;
  preferredContactMethod?: PreferredContactMethod;
  marketingConsent: boolean;
}

export enum PreferredContactMethod {
  Email = 'Email',
  Phone = 'Phone',
  SMS = 'SMS'
}

export interface CreateCustomerDto {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  preferredContactMethod?: PreferredContactMethod;
  marketingConsent?: boolean;
  notes?: string;
}

export interface UpdateCustomerDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  preferredContactMethod?: PreferredContactMethod;
  marketingConsent?: boolean;
  isActive?: boolean;
  notes?: string;
}

export interface CustomerStats {
  totalCustomers: number;
  activeCustomers: number;
  newCustomersThisMonth: number;
  totalRevenue: number;
  averageSpendPerCustomer: number;
}
