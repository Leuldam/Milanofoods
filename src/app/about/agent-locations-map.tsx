"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CircleMarker, Map as LeafletMap, LatLngBounds } from "leaflet";
import Link from "next/link";
import { ArrowUpRight, LocateFixed, Minus, Plus, RotateCcw } from "lucide-react";
import {
  ethiopiaOutline,
  lakeOutlinesPath,
  neighboringCountryOutlinesPath,
  riverLinesPath,
} from "./agent-locations-map-data";

type MapLocation = {
  name: string;
  region: string;
  longitude: number;
  latitude: number;
  kind: "agent" | "headquarters" | "pickup";
  labelOffset: { x: number; y: number; anchor: "start" | "end" };
};

const locations: MapLocation[] = [
  { name: "Bahir Dar", region: "Amhara Region", longitude: 37.39, latitude: 11.59, kind: "agent", labelOffset: { x: 14, y: -10, anchor: "start" } },
  { name: "Dire Dawa", region: "Dire Dawa Administration", longitude: 41.86, latitude: 9.6, kind: "agent", labelOffset: { x: -14, y: -12, anchor: "end" } },
  { name: "Adama", region: "Oromia Region", longitude: 39.27, latitude: 8.54, kind: "agent", labelOffset: { x: -14, y: 22, anchor: "end" } },
  { name: "Harar", region: "Harari Region", longitude: 42.12, latitude: 9.31, kind: "agent", labelOffset: { x: 14, y: 22, anchor: "start" } },
  { name: "Dessie", region: "Amhara Region", longitude: 39.64, latitude: 11.13, kind: "agent", labelOffset: { x: -14, y: -12, anchor: "end" } },
  { name: "Debre Markos", region: "Amhara Region", longitude: 37.72, latitude: 10.34, kind: "agent", labelOffset: { x: -14, y: 22, anchor: "end" } },
  { name: "Hawassa", region: "Sidama Region", longitude: 38.48, latitude: 7.06, kind: "agent", labelOffset: { x: 14, y: 22, anchor: "start" } },
  { name: "Afar", region: "Afar Region", longitude: 40.78, latitude: 11.75, kind: "agent", labelOffset: { x: 14, y: -10, anchor: "start" } },
  { name: "Assosa", region: "Benishangul-Gumuz Region", longitude: 34.55, latitude: 10.07, kind: "agent", labelOffset: { x: 22, y: -12, anchor: "start" } },
  { name: "Jigjiga", region: "Somali Region", longitude: 42.8, latitude: 9.35, kind: "agent", labelOffset: { x: 14, y: -10, anchor: "start" } },
];

const pickupLocations: MapLocation[] = [
  { name: "Piassa", region: "Addis Ababa", longitude: 38.7547538, latitude: 9.0336984, kind: "pickup", labelOffset: { x: 14, y: -12, anchor: "start" } },
  { name: "Betel", region: "Addis Ababa", longitude: 38.6945699, latitude: 9.0037724, kind: "pickup", labelOffset: { x: -14, y: -12, anchor: "end" } },
  { name: "Goro", region: "Addis Ababa", longitude: 38.8197717, latitude: 9.0004924, kind: "pickup", labelOffset: { x: 14, y: 22, anchor: "start" } },
  { name: "Bulbula", region: "Addis Ababa", longitude: 38.78, latitude: 8.955, kind: "pickup", labelOffset: { x: -14, y: 22, anchor: "end" } },
];

const headquarters: MapLocation = {
  name: "Milano Headquarters",
  region: "Summit, Addis Ababa",
  longitude: 38.8497408,
  latitude: 9.0210304,
  kind: "headquarters",
  labelOffset: { x: 14, y: -12, anchor: "start" },
};
const mapLocations = [...locations, ...pickupLocations, headquarters];
const headquartersGoogleMapsUrl =
  "https://www.google.com/maps?um=1&ie=UTF-8&fb=1&gl=et&sa=X&geocode=Kacpo3Aum0sWMUSqS4ckQI5N&daddr=Summit,+Addis+Ababa";

const MIN_ZOOM = 4;
const MAX_ZOOM = 19;
const LOCATION_ZOOM = 15;
const ILLUSTRATED_OVERVIEW_MAX_ZOOM = 6;

function distanceInKilometers(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
) {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const latitudeFrom = radians(from.latitude);
  const latitudeTo = radians(to.latitude);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitudeFrom) * Math.cos(latitudeTo) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

const projectLocation = (longitude: number, latitude: number) => ({
  x: ((longitude - 32) / 16) * 600,
  y: ((16 - latitude) / 13) * 480,
});

export function AgentLocationsMap() {
  const [selectedLocation, setSelectedLocation] = useState(headquarters.name);
  const [zoom, setZoom] = useState(5);
  const [mapStatus, setMapStatus] = useState<"loading" | "ready" | "error">("loading");
  const [tileStatus, setTileStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [nearestFeedback, setNearestFeedback] = useState<{
    type: "loading" | "success" | "error";
    text: string;
  } | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const markerRefs = useRef(new Map<string, CircleMarker>());
  const boundsRef = useRef<LatLngBounds | null>(null);
  const locationRequestIdRef = useRef(0);
  const activeLocation =
    mapLocations.find((location) => location.name === selectedLocation) ?? headquarters;
  const selectedHeadquarters = activeLocation.kind === "headquarters";
  const selectedPickup = activeLocation.kind === "pickup";
  const showIllustratedOverview = zoom <= ILLUSTRATED_OVERVIEW_MAX_ZOOM;

  const focusLocation = useCallback((location: MapLocation) => {
    locationRequestIdRef.current += 1;
    setSelectedLocation(location.name);
    setNearestFeedback(null);
    mapRef.current?.flyTo(
      [location.latitude, location.longitude],
      LOCATION_ZOOM,
      { duration: 0.65 },
    );
  }, []);

  const findNearestLocation = () => {
    if (!navigator.geolocation) {
      setNearestFeedback({
        type: "error",
        text: "Location detection is not available in this browser. Choose a place from the list instead.",
      });
      return;
    }

    const requestId = ++locationRequestIdRef.current;
    setNearestFeedback({ type: "loading", text: "Requesting your location…" });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (requestId !== locationRequestIdRef.current) return;
        const visitorLocation = { latitude: coords.latitude, longitude: coords.longitude };
        const nearest = [...locations, ...pickupLocations]
          .map((location) => ({
            location,
            distance: distanceInKilometers(visitorLocation, location),
          }))
          .reduce((closest, candidate) =>
            candidate.distance < closest.distance ? candidate : closest,
          );
        const distanceText =
          nearest.distance < 1
            ? `${Math.round(nearest.distance * 1000)} m`
            : `${nearest.distance.toFixed(1)} km`;
        const placeType = nearest.location.kind === "pickup" ? "pickup point" : "agent";

        focusLocation(nearest.location);
        setNearestFeedback({
          type: "success",
          text: `Nearest ${placeType}: ${nearest.location.name} · about ${distanceText} away in a straight line. Map pins are approximate.`,
        });
      },
      (error) => {
        if (requestId !== locationRequestIdRef.current) return;
        const text =
          error.code === 1
            ? "Location permission was denied. Allow location access in your browser and try again."
            : error.code === 2
              ? "Your location is unavailable. Try again or choose a place from the list."
              : "The location request timed out. Try again.";
        setNearestFeedback({ type: "error", text });
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
  };

  useEffect(() => {
    let disposed = false;
    let map: LeafletMap | null = null;
    let hasLoadedTile = false;
    let tileLayerAdded = false;
    const markers = new Map<string, CircleMarker>();

    async function initializeMap() {
      const leaflet = await import("leaflet");
      if (disposed || !mapContainerRef.current) return;

      const mapInstance = leaflet.map(mapContainerRef.current, {
        attributionControl: true,
        maxZoom: MAX_ZOOM,
        minZoom: MIN_ZOOM,
        scrollWheelZoom: true,
        zoomControl: false,
      });
      map = mapInstance;

      const tileLayer = leaflet.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: MAX_ZOOM,
        },
      );
      tileLayer.on("tileload", () => {
        hasLoadedTile = true;
        if (!disposed) setTileStatus("ready");
      });
      tileLayer.on("tileerror", () => {
        if (!disposed && !hasLoadedTile) setTileStatus("error");
      });

      const bounds = leaflet.latLngBounds(
        mapLocations.map((location) => [location.latitude, location.longitude]),
      );
      boundsRef.current = bounds;
      mapInstance.fitBounds(bounds.pad(0.18), { animate: false, maxZoom: 6 });

      mapLocations.forEach((location) => {
        const isPickup = location.kind === "pickup";
        const marker = leaflet
          .circleMarker([location.latitude, location.longitude], {
            color:
              location.kind === "headquarters"
                ? "#6f4400"
                : isPickup
                  ? "#075866"
                  : "#173b2b",
            fillColor:
              location.kind === "headquarters"
                ? "#f3b63f"
                : isPickup
                  ? "#4dbdca"
                  : "#a8dd4e",
            fillOpacity: 1,
            radius: location.kind === "headquarters" ? 9 : isPickup ? 8 : 6,
            weight: 2,
          })
          .bindTooltip(
            location.kind === "headquarters"
              ? "Milano HQ · Summit"
              : isPickup
                ? `${location.name} · Pickup point`
                : location.name,
            {
              className: "reach-map-location-tooltip",
              direction: "top",
              offset: [0, -8],
            },
          )
          .on("click", () => focusLocation(location))
          .addTo(mapInstance);
        markers.set(location.name, marker);
      });

      mapInstance.on("zoomend", () => {
        const nextZoom = mapInstance.getZoom();
        setZoom(nextZoom);
        const shouldShowRoads = nextZoom > ILLUSTRATED_OVERVIEW_MAX_ZOOM;
        if (shouldShowRoads && !tileLayerAdded) {
          tileLayerAdded = true;
          setTileStatus(hasLoadedTile ? "ready" : "loading");
          tileLayer.addTo(mapInstance);
        } else if (!shouldShowRoads && tileLayerAdded) {
          tileLayerAdded = false;
          mapInstance.removeLayer(tileLayer);
          setTileStatus("idle");
        }
      });
      mapRef.current = mapInstance;
      markerRefs.current = markers;
      setZoom(mapInstance.getZoom());
      setMapStatus("ready");
    }

    void initializeMap().catch((error: unknown) => {
      if (disposed) return;
      console.error("Unable to initialize the agent locations map:", error);
      setMapStatus("error");
    });

    return () => {
      disposed = true;
      locationRequestIdRef.current += 1;
      map?.remove();
      mapRef.current = null;
      markerRefs.current.clear();
      boundsRef.current = null;
    };
  }, [focusLocation]);

  useEffect(() => {
    markerRefs.current.forEach((marker, name) => {
      const location = mapLocations.find((item) => item.name === name);
      const isSelected = name === selectedLocation;
      const isHeadquarters = location?.kind === "headquarters";
      const isPickup = location?.kind === "pickup";
      marker.setRadius(isHeadquarters ? 9 : isPickup || isSelected ? 8 : 6);
      marker.setStyle({
        color: isHeadquarters
          ? "#6f4400"
          : isPickup
            ? "#075866"
            : isSelected
              ? "#062817"
              : "#173b2b",
        fillColor: isHeadquarters
          ? "#f3b63f"
          : isPickup
            ? isSelected
              ? "#168c9b"
              : "#4dbdca"
            : isSelected
              ? "#3ca365"
              : "#a8dd4e",
        weight: isHeadquarters || isSelected ? 3 : 2,
      });
      if (isSelected || zoom >= LOCATION_ZOOM) marker.openTooltip();
      else marker.closeTooltip();
    });
  }, [selectedLocation, zoom]);

  const changeZoom = (amount: -1 | 1) => {
    const map = mapRef.current;
    if (map) map.setZoom(map.getZoom() + amount);
  };

  const resetMap = () => {
    const map = mapRef.current;
    const bounds = boundsRef.current;
    if (map && bounds) {
      map.fitBounds(bounds.pad(0.18), { animate: true, maxZoom: 6 });
    }
  };

  return (
    <div className="reach-map-layout" data-anim-item>
      <div className="reach-map" role="region" aria-label="Milano agent locations and Addis Ababa pickup points">
        <div
          ref={mapContainerRef}
          className={`reach-map-canvas${showIllustratedOverview ? " is-hidden" : ""}`}
          aria-label="OpenStreetMap showing roads and places in Ethiopia"
          aria-hidden={showIllustratedOverview}
        />
        {mapStatus === "ready" && showIllustratedOverview && (
          <div className="reach-map-overview">
            <svg
              className="reach-map-overview-svg"
              viewBox="0 0 600 480"
              preserveAspectRatio="xMidYMid meet"
              aria-label="Illustrated overview of Ethiopia with agent, pickup, and headquarters markers"
            >
              <path className="reach-map-neighbor" d={neighboringCountryOutlinesPath} />
              <path className="reach-map-country" d={ethiopiaOutline} />
              <path className="reach-map-lakes" d={lakeOutlinesPath} />
              <path className="reach-map-rivers" d={riverLinesPath} />
              <path
                className="reach-map-border"
                d={`${neighboringCountryOutlinesPath} ${ethiopiaOutline}`}
              />
              <text className="reach-map-country-label" x="331" y="278">
                ETHIOPIA
              </text>
              <text className="reach-map-neighbor-label" x="42" y="168">
                SUDAN
              </text>
              <text className="reach-map-neighbor-label" x="275" y="42">
                ERITREA
              </text>
              <text className="reach-map-neighbor-label" x="511" y="359">
                SOMALIA
              </text>
              <text className="reach-map-neighbor-label" x="228" y="460">
                KENYA
              </text>
              <text className="reach-map-feature-label" x="215" y="198">
                ABAY
              </text>
              <text className="reach-map-feature-label" x="148" y="414">
                OMO
              </text>
              <text className="reach-map-feature-label" x="298" y="400">
                GENALE
              </text>
              {mapLocations.map((location) => {
                const point = projectLocation(location.longitude, location.latitude);
                const isSelected = selectedLocation === location.name;
                const isHeadquarters = location.kind === "headquarters";
                const isPickup = location.kind === "pickup";
                return (
                  <g
                    className={`reach-map-marker${isSelected ? " is-selected" : ""}${isPickup ? " is-pickup" : ""}`}
                    key={location.name}
                    role="button"
                    tabIndex={0}
                    transform={`translate(${point.x} ${point.y})`}
                    aria-label={`Select ${location.name}${isPickup ? " pickup point" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => focusLocation(location)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        focusLocation(location);
                      }
                    }}
                  >
                    <circle
                      className={`reach-map-marker-halo${isPickup ? " is-pickup" : ""}`}
                      r={isHeadquarters ? 15 : isPickup ? 14 : 13}
                    />
                    <circle
                      className={`reach-map-marker-dot${isHeadquarters ? " is-headquarters" : ""}${isPickup ? " is-pickup" : ""}`}
                      r={isHeadquarters ? 6.5 : isPickup ? 6 : 5.5}
                    />
                    {isSelected && (
                      <text
                        className="reach-map-marker-label"
                        x={location.labelOffset.x}
                        y={location.labelOffset.y}
                        textAnchor={location.labelOffset.anchor}
                      >
                        {isHeadquarters
                          ? "Milano HQ"
                          : isPickup
                            ? `${location.name} Pickup`
                            : location.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}
        {mapStatus === "loading" && (
          <div className="reach-map-status" role="status">Loading map…</div>
        )}
        {mapStatus === "error" && (
          <div className="reach-map-status is-error" role="status">
            The map could not initialize. Refresh the page to try again.
          </div>
        )}
        {!showIllustratedOverview && tileStatus === "loading" && (
          <div className="reach-map-status" role="status">Loading OpenStreetMap roads…</div>
        )}
        {!showIllustratedOverview && tileStatus === "error" && (
          <div className="reach-map-status is-error" role="status">
            Street tiles could not load. Check your connection and try again.
          </div>
        )}

        <div className="reach-map-legend">
          <span className="reach-map-legend-dot" />
          <span>Agents</span>
          <span className="reach-map-pickup-dot" />
          <span>Pickup points</span>
          <span className="reach-map-headquarters-dot" />
          <span>Headquarters</span>
        </div>

        <div className="reach-map-controls" aria-label="Map controls">
          <button
            type="button"
            aria-label="Zoom in"
            disabled={mapStatus !== "ready" || zoom >= MAX_ZOOM}
            onClick={() => changeZoom(1)}
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            disabled={mapStatus !== "ready" || zoom <= MIN_ZOOM}
            onClick={() => changeZoom(-1)}
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            aria-label="Reset map zoom"
            disabled={mapStatus !== "ready" || zoom <= 6}
            onClick={resetMap}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <span
          className={`reach-map-note${showIllustratedOverview ? "" : " is-street-map"}`}
          aria-live="polite"
        >
          {showIllustratedOverview
            ? (
                <>
                  Natural Earth · Approximate pins ·{" "}
                  <a
                    href="https://www.openstreetmap.org/copyright"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    © OpenStreetMap contributors
                  </a>
                </>
              )
            : zoom >= LOCATION_ZOOM
            ? selectedHeadquarters
              ? "OpenStreetMap · Headquarters · Summit, Addis Ababa"
              : selectedPickup
                ? `OpenStreetMap · ${activeLocation.name} pickup area · approximate pin`
              : "OpenStreetMap · Nearby streets · approximate city pin"
            : "OpenStreetMap · Select a location to see nearby streets"}
        </span>
      </div>

      <aside className="reach-footprint">
        <div className="reach-nearest">
          <button
            type="button"
            className="reach-nearest-button"
            disabled={nearestFeedback?.type === "loading"}
            aria-busy={nearestFeedback?.type === "loading"}
            onClick={findNearestLocation}
          >
            <LocateFixed size={15} aria-hidden="true" />
            {nearestFeedback?.type === "loading" ? "Finding nearby places…" : "Find nearest to me"}
          </button>
          <p className="reach-nearest-helper">
            Browser location permission is requested only after you click.
          </p>
          {nearestFeedback && (
            <p
              className={`reach-nearest-feedback is-${nearestFeedback.type}`}
              role="status"
              aria-live="polite"
            >
              {nearestFeedback.text}
            </p>
          )}
        </div>
        <div className="reach-footprint-heading">
          <span>
            {selectedHeadquarters
              ? "MILANO HEADQUARTERS"
              : selectedPickup
                ? "ADDIS ABABA PICKUP POINT · NOT AN AGENT"
                : `${String(locations.length).padStart(2, "0")} AGENT LOCATIONS · ETHIOPIA`}
          </span>
          <h3>{activeLocation.name}</h3>
          <p className="reach-footprint-region">{activeLocation.region}</p>
          <p className="reach-footprint-detail">
            {selectedHeadquarters
              ? "This is the headquarters location you shared. Open Google Maps for directions."
              : selectedPickup
                ? "This is an approximate pickup-area pin, not an agent location. Milano will confirm the exact pickup address and collection arrangements."
                : "Map marker is approximate. Contact us to confirm local availability and request agent details."}
          </p>
          {selectedHeadquarters ? (
            <Link
              className="reach-footprint-contact"
              href={headquartersGoogleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          ) : selectedPickup ? (
            <Link className="reach-footprint-contact" href="/pickup">
              Pickup information <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          ) : (
            <Link className="reach-footprint-contact" href="/contact">
              Contact Milano <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
        <button
          type="button"
          className={`reach-footprint-hq-button${selectedHeadquarters ? " is-selected" : ""}`}
          aria-pressed={selectedHeadquarters}
          onClick={() => focusLocation(headquarters)}
        >
          <span className="reach-map-headquarters-dot" />
          <span className="reach-footprint-copy">
            <span>Milano Headquarters</span>
            <span className="reach-footprint-region">Summit, Addis Ababa</span>
          </span>
        </button>
        <p className="reach-footprint-list-label">Browse all {locations.length} agent locations</p>
        <ul className="reach-footprint-list" aria-label="Milano agent locations">
          {locations.map((location) => (
            <li key={location.name}>
              <button
                type="button"
                className={selectedLocation === location.name ? "is-selected" : ""}
                aria-pressed={selectedLocation === location.name}
                onClick={() => focusLocation(location)}
              >
                <span className="reach-footprint-dot" />
                <span className="reach-footprint-copy">
                  <span>{location.name}</span>
                  <span className="reach-footprint-region">{location.region}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="reach-footprint-list-label">Addis Ababa pickup points · not agents</p>
        <ul className="reach-footprint-list" aria-label="Addis Ababa pickup points">
          {pickupLocations.map((location) => (
            <li key={location.name}>
              <button
                type="button"
                className={`is-pickup-location${selectedLocation === location.name ? " is-selected" : ""}`}
                aria-pressed={selectedLocation === location.name}
                onClick={() => focusLocation(location)}
              >
                <span className="reach-footprint-pickup-dot" />
                <span className="reach-footprint-copy">
                  <span>{location.name}</span>
                  <span className="reach-footprint-region">Pickup point · Addis Ababa</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
