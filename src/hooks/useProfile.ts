"use client";

import { useState, useEffect, useCallback } from "react";
import { LifestyleProfile } from "@/types";
import { DEFAULT_PROFILE, SAMPLE_DEMO_PROFILE } from "@/constants/demo";
import { STORAGE_KEYS } from "@/constants/storage";
import { logger } from "@/lib/logger";

export interface UseProfileReturn {
  profile: LifestyleProfile;
  setProfile: (profile: LifestyleProfile) => void;
  updateProfile: (profile: LifestyleProfile) => void;
  loadDemoProfile: () => void;
  resetProfile: () => void;
  clearSavedProfile: () => void;
}

export function useProfile(): UseProfileReturn {
  const [profile, setProfile] = useState<LifestyleProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (saved) {
        setProfile(JSON.parse(saved));
      }
    } catch (err) {
      logger.warn("Could not parse profile from localStorage", err);
    }
  }, []);

  const updateProfile = useCallback((updated: LifestyleProfile) => {
    setProfile(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
    } catch (err) {
      logger.warn("Could not persist profile to localStorage", err);
    }
  }, []);

  const loadDemoProfile = useCallback(() => {
    setProfile(SAMPLE_DEMO_PROFILE);
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
  }, []);

  const clearSavedProfile = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
    } catch (err) {
      logger.warn("Could not remove profile from localStorage", err);
    }
    setProfile(DEFAULT_PROFILE);
  }, []);

  return {
    profile,
    setProfile,
    updateProfile,
    loadDemoProfile,
    resetProfile,
    clearSavedProfile,
  };
}
