export interface GiftCard {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  isActive: boolean;
}

export interface CreateGiftCardDto {
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
}

export interface UpdateGiftCardDto {
  name: string;
  description?: string;
  imageUrl?: string;
  price: number;
  isActive: boolean;
}
