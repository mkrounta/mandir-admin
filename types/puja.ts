export interface Puja {
  id: number;

  title: string;
  shortDescription: string | null;
  description: string | null;

  image: string | null;

  duration: string | null;
  location: string | null;

  price: number | string;

  benefits: string[] | null;
  includes: string[] | null;

  status: boolean;
  displayOrder: number;

  createdAt?: string;
}

export interface PujaFormData {
  title: string;
  shortDescription: string;
  description: string;

  image: string;

  duration: string;
  location: string;

  price: string;

  benefits: string[];
  includes: string[];

  status: boolean;
  displayOrder: number;
}