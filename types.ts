export enum Language {
  Kirundi = 'rn',
  Swahili = 'sw',
  English = 'en',
  Kinyarwanda = 'rw',
  French = 'fr',
  Chinese = 'zh',
  Hindi = 'hi'
}

export enum Currency {
  FBU = 'FBU',
  USD = 'USD',
  EUR = 'EUR',
  FRW = 'FRW',
  TZS = 'TZS',
  CNY = 'CNY',
  INR = 'INR'
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  subCategory: string;
  condition: 'New' | 'Used';
  images: string[];
  priceFbu: number;
  status: 'Available' | 'Sold';
  dateAdded: string; // ISO String
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ExchangeRates {
  [key: string]: number; // Value of 1 Unit in FBU
}

export interface TranslationDictionary {
  [key: string]: {
    [key in Language]: string;
  };
}