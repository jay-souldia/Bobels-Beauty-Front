export type TrainingType = 'Onglerie' | 'RehaussementCils' | 'ExtensionCils';

export interface Training {
  id: string;
  name: string;
  description?: string;
  programme?: string;
  type: TrainingType;
  durationHours?: number;
  price?: number;
  prerequisites?: string;
  imageUrl?: string;
  isActive: boolean;
}

export interface CreateTrainingDto {
  name: string;
  description?: string;
  programme?: string;
  type: TrainingType;
  durationHours?: number;
  price?: number;
  prerequisites?: string;
  imageUrl?: string;
}

export interface UpdateTrainingDto {
  name: string;
  description?: string;
  programme?: string;
  type: TrainingType;
  durationHours?: number;
  price?: number;
  prerequisites?: string;
  imageUrl?: string;
  isActive: boolean;
}
