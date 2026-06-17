export interface ContactRequest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  subject: string;
  message: string;
  status: ContactRequestStatus;
  submittedAt: string;
  respondedAt?: string;
  respondedBy?: string;
  response?: string;
}

export enum ContactRequestStatus {
  New = 'New',
  InProgress = 'InProgress',
  Resolved = 'Resolved',
  Closed = 'Closed'
}

export interface CreateContactRequestDto {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  subject: string;
  message: string;
}

export interface RespondToContactRequestDto {
  response: string;
  status: ContactRequestStatus;
}
