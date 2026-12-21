"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/i18n/dictionary-provider";

import { PlacesMap } from "../../components/places-map/places-map";

function parseCoordinate(value: string, min: number, max: number): number | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed >= min && parsed <= max ? parsed : undefined;
}

export function PlaceLocationPicker({
  latitude,
  longitude,
  latitudeError,
  longitudeError,
  onLatitudeChange,
  onLongitudeChange,
  onPick,
}: {
  latitude: string;
  longitude: string;
  latitudeError?: string;
  longitudeError?: string;
  onLatitudeChange: (value: string) => void;
  onLongitudeChange: (value: string) => void;
  onPick: (latitude: number, longitude: number) => void;
}) {
  const parsedLatitude = parseCoordinate(latitude, -90, 90);
  const parsedLongitude = parseCoordinate(longitude, -180, 180);
  const hasLocation = parsedLatitude !== undefined && parsedLongitude !== undefined;
  const hasAnyInput = latitude.trim() !== "" || longitude.trim() !== "";
  const t = useDictionary();

  return (
    <div className="grid gap-3">
      <div className="relative h-64 overflow-hidden border">
        <PlacesMap
          places={[]}
          editable={{
            latitude: hasLocation ? parsedLatitude : undefined,
            longitude: hasLocation ? parsedLongitude : undefined,
            onPick: (nextLatitude, nextLongitude) => onPick(nextLatitude, nextLongitude),
          }}
        />
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="grid gap-1">
          <label htmlFor="place-latitude" className="text-xs text-muted-foreground">
            {t.locationPicker.latitude}
          </label>
          <Input
            id="place-latitude"
            name="latitude"
            inputMode="decimal"
            autoComplete="off"
            placeholder={t.locationPicker.latitudePlaceholder}
            value={latitude}
            aria-invalid={Boolean(latitudeError)}
            onChange={(event) => onLatitudeChange(event.target.value)}
          />
          {latitudeError ? (
            <p role="alert" className="text-xs text-destructive">
              {latitudeError}
            </p>
          ) : null}
        </div>
        <div className="grid gap-1">
          <label htmlFor="place-longitude" className="text-xs text-muted-foreground">
            {t.locationPicker.longitude}
          </label>
          <Input
            id="place-longitude"
            name="longitude"
            inputMode="decimal"
            autoComplete="off"
            placeholder={t.locationPicker.longitudePlaceholder}
            value={longitude}
            aria-invalid={Boolean(longitudeError)}
            onChange={(event) => onLongitudeChange(event.target.value)}
          />
          {longitudeError ? (
            <p role="alert" className="text-xs text-destructive">
              {longitudeError}
            </p>
          ) : null}
        </div>
      </div>
      {hasAnyInput ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            onLatitudeChange("");
            onLongitudeChange("");
          }}
        >
          {t.locationPicker.clear}
        </Button>
      ) : null}
    </div>
  );
}
