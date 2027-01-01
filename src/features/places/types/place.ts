import type { Category } from "../../categories/types/category";
import type { Area } from "../../areas/types/area";
import type { PlaceTag } from "../places-constants";

export type PlaceSummary = {
  allPlaces: number;
  publishedPlaces: number;
  hiddenPlaces: number;
  areasCovered: number;
};

export type PlaceMutation = {
  slug?: string;
  nameMy: string;
  nameEn?: string;
  descriptionMy?: string;
  descriptionEn?: string;
  categoryId: string;
  areaId?: string;
  addressText?: string;
  phone?: string;
  phoneSecondary?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
  googleMapsUrl?: string;
  telegramHandle?: string;
  hoursText?: string;
  priceMin?: number | null;
  priceMax?: number | null;
  tags?: PlaceTag[];
  latitude?: number | null;
  longitude?: number | null;
  logoUrl?: string | null;
  photos?: string[];
  isActive?: boolean;
};

export type UploadTicket = {
  uploadUrl: string;
  url: string;
};

export type Place = {
  id: string;
  slug: string;
  nameMy: string;
  nameEn: string | null;
  descriptionMy: string | null;
  descriptionEn: string | null;
  categoryId: string;
  category: Category & { createdAt: Date; updatedAt: Date };
  areaId: string | null;
  area: (Area & { createdAt: Date; updatedAt: Date }) | null;
  addressText: string | null;
  phone: string | null;
  phoneSecondary: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  googleMapsUrl: string | null;
  telegramHandle: string | null;
  hoursText: string | null;
  priceMin: number | null;
  priceMax: number | null;
  tags: PlaceTag[];
  latitude: number | null;
  longitude: number | null;
  logoUrl: string | null;
  photos: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};
