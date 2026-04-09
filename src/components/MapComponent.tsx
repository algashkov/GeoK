import React, { useState, useEffect } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup,
} from "react-simple-maps";
import { motion, AnimatePresence } from "motion/react";
import { LocationData } from "../services/geminiService";

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

interface MapComponentProps {
  locations: LocationData[];
  onMarkerClick?: (location: LocationData) => void;
  onMapClick?: (coords: [number, number]) => void;
  highlightedLocation?: LocationData | null;
  showMarkers?: boolean;
  quizMode?: boolean;
}

export default function MapComponent({
  locations,
  onMarkerClick,
  onMapClick,
  highlightedLocation,
  showMarkers = true,
  quizMode = false,
}: MapComponentProps) {
  const [position, setPosition] = useState({ coordinates: [0, 0], zoom: 1 });

  // Auto-zoom and center when highlightedLocation changes
  useEffect(() => {
    if (highlightedLocation) {
      setPosition({
        coordinates: [highlightedLocation.lng, highlightedLocation.lat],
        zoom: 4, // Zoom in to see the object better
      });
    }
  }, [highlightedLocation]);

  function handleMoveEnd(position: { coordinates: [number, number]; zoom: number }) {
    setPosition(position);
  }

  return (
    <div className="w-full h-full bg-blue-50/30 rounded-3xl overflow-hidden border-4 border-white shadow-inner relative">
      <ComposableMap
        projectionConfig={{
          rotate: [-10, 0, 0],
          scale: 147,
        }}
        className="w-full h-full"
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates as [number, number]}
          onMoveEnd={handleMoveEnd}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={highlightedLocation ? "#F1F5F9" : "#EAEAEC"}
                  stroke={highlightedLocation ? "#E2E8F0" : "#D6D6DA"}
                  strokeWidth={0.5}
                  style={{
                    default: { outline: "none", transition: "all 0.5s ease" },
                    hover: { fill: "#F8FAFC", outline: "none" },
                    pressed: { fill: "#E2E8F0", outline: "none" },
                  }}
                />
              ))
            }
          </Geographies>

          {showMarkers &&
            locations.map((loc) => {
              const isHighlighted = highlightedLocation?.name === loc.name;
              return (
                <Marker key={loc.name} coordinates={[loc.lng, loc.lat]}>
                  <motion.g
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.2 }}
                    onClick={() => onMarkerClick?.(loc)}
                    className="cursor-pointer"
                  >
                    {isHighlighted ? (
                      <motion.g
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15 }}
                      >
                        {/* Highlight Aura / Glow */}
                        <motion.circle
                          r={40}
                          fill="rgba(249, 115, 22, 0.15)"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ 
                            scale: [1, 1.2, 1],
                            opacity: [0.2, 0.4, 0.2]
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        />

                        {/* Scanner Ring */}
                        <motion.circle
                          r={60}
                          fill="none"
                          stroke="rgba(249, 115, 22, 0.4)"
                          strokeWidth={1}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ 
                            scale: 1,
                            opacity: [0, 0.5, 0]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeOut"
                          }}
                        />

                        {/* Drop Shadow */}
                        <ellipse
                          cx="0"
                          cy="2"
                          rx="4"
                          ry="1.5"
                          fill="rgba(0,0,0,0.2)"
                        />
                        {/* Pin Body */}
                        <path
                          d="M0 0 C-4 -4 -8 -8 -8 -12 A 8 8 0 1 1 8 -12 C 8 -8 4 -4 0 0 Z"
                          fill="#F97316"
                          stroke="#fff"
                          strokeWidth="2"
                        />
                        <circle cx="0" cy="-12" r="3" fill="#fff" />
                        
                        {/* Label */}
                        <motion.g
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="pointer-events-none"
                        >
                          <rect
                            x="-40"
                            y="-48"
                            width="80"
                            height="20"
                            rx="10"
                            fill="white"
                            className="shadow-sm"
                          />
                          <text
                            y="-34"
                            textAnchor="middle"
                            style={{
                              fontFamily: "Outfit, sans-serif",
                              fontSize: "10px",
                              fontWeight: "bold",
                              fill: "#1e293b",
                            }}
                          >
                            {loc.name}
                          </text>
                        </motion.g>
                      </motion.g>
                    ) : (
                      <circle
                        r={6}
                        fill="#3B82F6"
                        stroke="#fff"
                        strokeWidth={2}
                        className="drop-shadow-sm opacity-80"
                      />
                    )}
                  </motion.g>
                </Marker>
              );
            })}
        </ZoomableGroup>
      </ComposableMap>

      {/* Zoom Controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => setPosition((pos) => ({ ...pos, zoom: pos.zoom * 1.5 }))}
          className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
        >
          +
        </button>
        <button
          onClick={() => setPosition((pos) => ({ ...pos, zoom: Math.max(1, pos.zoom / 1.5) }))}
          className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 active:scale-95 transition-all"
        >
          -
        </button>
      </div>
    </div>
  );
}
