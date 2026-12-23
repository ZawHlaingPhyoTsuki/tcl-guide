import type { MetadataRoute } from "next";

import { getDeliveryServices } from "@/features/delivery-services/delivery-services-queries";
import { getPlaces } from "@/features/places/places-queries";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [places, deliveryServices] = await Promise.all([getPlaces(), getDeliveryServices()]);
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/map`, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/delivery-services`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.4 },
    ...places.map((place) => ({
      url: `${base}/places/${place.id}`,
      lastModified: place.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...deliveryServices.map((service) => ({
      url: `${base}/delivery-services/${service.slug}`,
      lastModified: service.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
