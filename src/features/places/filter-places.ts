import type { Place } from "./types/place";

export function filterPlaces(
  places: Place[],
  filters: { category?: string | null; search?: string | null },
) {
  const category = filters.category ?? "";
  const term = filters.search?.trim().toLocaleLowerCase() ?? "";

  return places.filter((place) => {
    if (category && place.category.slug !== category) return false;
    if (!term) return true;
    return [
      place.nameMy,
      place.nameEn,
      place.area?.nameMy,
      place.area?.nameEn,
      place.category.nameMy,
      place.category.nameEn,
      place.category.slug,
      place.addressText,
    ].some((value) => value?.toLocaleLowerCase().includes(term));
  });
}
