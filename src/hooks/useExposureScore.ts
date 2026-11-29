"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { ActionItem } from "@/types";
import { calculatePersonalExposureScore } from "@/lib/engine/exposureCalculator";
import { STORAGE_KEYS } from "@/constants/storage";
import { logger } from "@/lib/logger";

const INITIAL_DEFAULT_ACTIONS = ["action-n95-mask", "action-wet-mopping"];

export interface UseExposureScoreReturn {
  committedActions: string[];
  setCommittedActions: React.Dispatch<React.SetStateAction<string[]>>;
  toggleAction: (actionId: string) => void;
  resetActions: () => void;
  clearSavedActions: () => void;
  getLiveScore: (baselineScore: number, allActions: ActionItem[]) => number;
}

export function useExposureScore(): UseExposureScoreReturn {
  const [committedActions, setCommittedActions] = useState<string[]>(INITIAL_DEFAULT_ACTIONS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMMITTED_ACTIONS);
      if (saved) {
        setCommittedActions(JSON.parse(saved));
      }
    } catch (err) {
      logger.warn("Could not read committed actions from localStorage", err);
    }
  }, []);

  const toggleAction = useCallback((actionId: string) => {
    setCommittedActions((prev) => {
      const next = prev.includes(actionId)
        ? prev.filter((id) => id !== actionId)
        : [...prev, actionId];
      try {
        localStorage.setItem(STORAGE_KEYS.COMMITTED_ACTIONS, JSON.stringify(next));
      } catch (err) {
        logger.warn("Could not save committed actions to localStorage", err);
      }
      return next;
    });
  }, []);

  const resetActions = useCallback(() => {
    setCommittedActions(INITIAL_DEFAULT_ACTIONS);
  }, []);

  const clearSavedActions = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.COMMITTED_ACTIONS);
    } catch (err) {
      logger.warn("Could not remove committed actions from localStorage", err);
    }
    setCommittedActions([]);
  }, []);

  const getLiveScore = useCallback(
    (baselineScore: number, allActions: ActionItem[]): number => {
      return calculatePersonalExposureScore(baselineScore, committedActions, allActions);
    },
    [committedActions]
  );

  return {
    committedActions,
    setCommittedActions,
    toggleAction,
    resetActions,
    clearSavedActions,
    getLiveScore,
  };
}
