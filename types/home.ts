export interface HomeItem {
  id: number;
  homeSectionId: number;

  title: string;
  subtitle: string | null;
  description: string | null;

  image: string | null;
  icon: string | null;

  linkType: string | null;
  linkId: number | null;

  status: boolean;
  displayOrder: number;

  createdAt: string;
}

export interface HomeSection {
  id: number;
  homeSettingsId: number;

  title: string;
  subtitle: string | null;

  status: boolean;
  displayOrder: number;

  createdAt: string;

  items: HomeItem[];
}

export interface HomeSettings {
  id: number;
  greeting: string | null;
  createdAt: string;

  sections: HomeSection[];
}

export interface HomeApiResponse {
  success: boolean;
  message: string;
  data: HomeSettings;
}

export interface HomeSettingsForm {
  greeting: string;
}

export interface HomeSectionForm {
  title: string;
  subtitle: string;
  status: boolean;
  displayOrder: number;
}

export interface HomeItemForm {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  icon: string;
  linkType: string;
  linkId: string;
  status: boolean;
  displayOrder: number;
}