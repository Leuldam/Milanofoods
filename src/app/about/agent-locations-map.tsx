"use client";

import { useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";
import {
  ethiopiaOutline,
  lakeOutlinesPath,
  neighboringCountryOutlinesPath,
  riverLinesPath,
} from "./agent-locations-map-data";

const locations = [
  { name: "Bahir Dar", longitude: 37.39, latitude: 11.59 },
  { name: "Dire Dawa", longitude: 41.86, latitude: 9.6 },
  { name: "Adama", longitude: 39.27, latitude: 8.54 },
  { name: "Harar", longitude: 42.12, latitude: 9.31 },
  { name: "Dessie", longitude: 39.64, latitude: 11.13 },
  { name: "Debre Markos", longitude: 37.72, latitude: 10.34 },
  { name: "Hawassa", longitude: 38.48, latitude: 7.06 },
  { name: "Afar", longitude: 40.78, latitude: 11.75 },
  { name: "Assosa", longitude: 34.55, latitude: 10.07 },
];

const projectLocation = (longitude: number, latitude: number) => ({
  x: ((longitude - 32) / 16) * 600,
  y: ((16 - latitude) / 13) * 480,
});

export function AgentLocationsMap() {
  const [selectedLocation, setSelectedLocation] = useState(locations[0].name);
  const [zoom, setZoom] = useState(1);

  const changeZoom = (amount: number) => {
    setZoom((current) => Math.min(1.6, Math.max(1, Number((current + amount).toFixed(2)))));
  };

  return (
    <div className="reach-map-layout" data-anim-item>
      <div className="reach-map" role="region" aria-label="Milano agent locations across Ethiopia">
        <div className="reach-map-art" style={{ transform: `scale(${zoom})` }}>
          <svg
            className="reach-map-svg"
            viewBox="0 0 600 480"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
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
            {locations.map((location) => {
              const point = projectLocation(location.longitude, location.latitude);
              return (
                <g
                  className={`reach-map-marker${selectedLocation === location.name ? " is-selected" : ""}`}
                  key={location.name}
                  role="button"
                  tabIndex={0}
                  transform={`translate(${point.x} ${point.y})`}
                  aria-label={`Select ${location.name}`}
                  aria-pressed={selectedLocation === location.name}
                  onClick={() => setSelectedLocation(location.name)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedLocation(location.name);
                    }
                  }}
                >
                  <circle className="reach-map-marker-halo" r="13" />
                  <circle className="reach-map-marker-dot" r="5.5" />
                  {selectedLocation === location.name && (
                    <text className="reach-map-marker-label" x="14" y="-10">
                      {location.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="reach-map-legend">
          <span className="reach-map-legend-dot" />
          <span>Agent locations</span>
        </div>

        <div className="reach-map-controls" aria-label="Map controls">
          <button
            type="button"
            aria-label="Zoom in"
            disabled={zoom >= 1.6}
            onClick={() => changeZoom(0.15)}
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            disabled={zoom <= 1}
            onClick={() => changeZoom(-0.15)}
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            aria-label="Reset map zoom"
            disabled={zoom === 1}
            onClick={() => setZoom(1)}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        <span className="reach-map-note">
          Natural Earth 1:50m · Approximate agent locations
        </span>
      </div>

      <aside className="reach-footprint">
        <div className="reach-footprint-heading">
          <span>09 AGENT LOCATIONS · ETHIOPIA</span>
          <h3>Our footprint</h3>
        </div>
        <ul className="reach-footprint-list" aria-label="Milano agent locations">
          {locations.map((location) => (
            <li key={location.name}>
              <button
                type="button"
                className={selectedLocation === location.name ? "is-selected" : ""}
                aria-pressed={selectedLocation === location.name}
                onClick={() => setSelectedLocation(location.name)}
              >
                <span className="reach-footprint-dot" />
                <span>{location.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
