import type { DeliveryServiceOperatingHours } from "@/lib/db/schema";

export type { DeliveryServiceOperatingHours };

export type DeliveryService = {
  id: string;
  name: string;
  slug: string;
  descriptionMy: string | null;
  descriptionEn: string | null;
  servicesMy: string[];
  servicesEn: string[];
  phoneNumbers: string[] | null;
  address: string | null;
  operatingHours: DeliveryServiceOperatingHours | null;
  telegramUrl: string | null;
  telegramChannelUrl: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  googleMapsUrl: string | null;
  paymentInfoMy: string | null;
  paymentInfoEn: string | null;
  coverage: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type DeliveryServiceMutation = {
  name: string;
  slug?: string;
  descriptionMy?: string | null;
  descriptionEn?: string | null;
  servicesMy: string[];
  servicesEn: string[];
  phoneNumbers?: string[] | null;
  address?: string | null;
  operatingHours?: DeliveryServiceOperatingHours | null;
  telegramUrl?: string | null;
  telegramChannelUrl?: string | null;
  facebookUrl?: string | null;
  tiktokUrl?: string | null;
  googleMapsUrl?: string | null;
  paymentInfoMy?: string | null;
  paymentInfoEn?: string | null;
  coverage?: string | null;
  imageUrl?: string | null;
  isActive?: boolean;
};
