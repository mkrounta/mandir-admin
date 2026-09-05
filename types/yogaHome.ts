export type YogaHomeBanner = {
  id: number;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  image?: string | null;
  buttonText?: string | null;
  linkType?: string | null;
  linkId?: number | null;
  status: boolean;
  displayOrder: number;
  createdAt?: string;
  homeSettingsId: number;
};

export type YogaHomeItem = {
  id: number;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  image?: string | null;
  icon?: string | null;
  linkType?: string | null;
  linkId?: number | null;
  status: boolean;
  displayOrder: number;
  createdAt?: string;
  sectionId: number;
};

export type YogaHomeSection = {
  id: number;
  title: string;
  subtitle?: string | null;
  sectionType: string;
  status: boolean;
  displayOrder: number;
  createdAt?: string;
  homeSettingsId: number;
  items: YogaHomeItem[];
};

export type YogaHome = {
  id: number;
  title?: string | null;
  subtitle?: string | null;
  createdAt?: string;
  updatedAt?: string;
  banners: YogaHomeBanner[];
  sections: YogaHomeSection[];
};