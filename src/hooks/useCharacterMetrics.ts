import { Dispatch, SetStateAction, useCallback } from "react";
import { Character } from "../types";
import { calculateAdjustedMetrics } from "../utils/metrics";

export function useCharacterMetrics(
  setCharacters: Dispatch<SetStateAction<Character[]>>
) {
  const updateCharacterMetrics = useCallback(
    (charId: string, data: any, useFallbackIncrements = false) => {
      setCharacters((prev) =>
        prev.map((c) => {
          if (c.id === charId) {
            const adjusted = calculateAdjustedMetrics(c, data, useFallbackIncrements);
            return {
              ...c,
              ...adjusted,
            };
          }
          return c;
        })
      );
    },
    [setCharacters]
  );

  return { updateCharacterMetrics };
}
