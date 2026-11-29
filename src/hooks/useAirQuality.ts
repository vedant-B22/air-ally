"use client";

import { useState, useCallback } from "react";
import { CurrentEnvironmentData } from "@/types";
import { FALLBACK_DELHI_DATA } from "@/lib/aqi/client";
import { SAMPLE_DEMO_ENV } from "@/constants/demo";
import { logger } from "@/lib/logger";

export interface LocationCoordinates {
  name: string;
  lat: number;
  lon: number;
  country: string;
}

export interface UseAirQualityReturn {
  envData: CurrentEnvironmentData;
  isDemoMode: boolean;
  isLoading: boolean;
  error: string | null;
  setEnvData: (data: CurrentEnvironmentData) => void;
  activateDemoMode: () => void;
  deactivateDemoMode: () => void;
  fetchLocationAqi: (loc: LocationCoordinates) => Promise<CurrentEnvironmentData | null>;
}

export function useAirQuality(): UseAirQualityReturn {
  const [envData, setEnvData] = useState<CurrentEnvironmentData>(FALLBACK_DELHI_DATA);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activateDemoMode = useCallback(() => {
    setIsDemoMode(true);
    setEnvData(SAMPLE_DEMO_ENV);
    setError(null);
  }, []);

  const deactivateDemoMode = useCallback(() => {
    setIsDemoMode(false);
    setEnvData(FALLBACK_DELHI_DATA);
    setError(null);
  }, []);

  const fetchLocationAqi = useCallback(
    async (loc: LocationCoordinates): Promise<CurrentEnvironmentData | null> => {
      setIsLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({
          lat: loc.lat.toString(),
          lon: loc.lon.toString(),
          city: loc.name,
          country: loc.country,
        });

        const res = await fetch(`/api/aqi?${query.toString()}`);
        if (!res.ok) {
          throw new Error(`AQI fetch failed with status ${res.status}`);
        }

        const data: CurrentEnvironmentData = await res.json();
        setEnvData(data);
        setIsDemoMode(false);
        return data;
      } catch (err) {
        logger.warn("Failed to fetch live AQI, retaining fallback baseline", err);
        setError("Could not fetch live AQI. Showing resilient baseline data.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    envData,
    isDemoMode,
    isLoading,
    error,
    setEnvData,
    activateDemoMode,
    deactivateDemoMode,
    fetchLocationAqi,
  };
}
