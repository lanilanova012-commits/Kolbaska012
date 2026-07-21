import { Character } from "../types";

export function calculateAdjustedMetrics(
  c: Character,
  data: any,
  useFallbackIncrements = false
): Partial<Character> {
  const status = data.dynamicStatus || c.status;
  const attitude = data.dynamicAttitude || c.attitude;

  const currentScales = c.scales || {
    trust: 50,
    love: 50,
    lust: 50,
    anger: 0,
    intimacy: 30,
  };
  const adj = data.scaleAdjustments || {
    trust: 0,
    love: 0,
    lust: 0,
    anger: 0,
    intimacy: 0,
  };

  const div3 = (val: any) => {
    const num = parseInt(val, 10);
    return isNaN(num) ? 0 : Math.round(num / 3);
  };

  const currentTrust =
    currentScales.trust === undefined || isNaN(currentScales.trust)
      ? 50
      : currentScales.trust;
  const currentLove =
    currentScales.love === undefined || isNaN(currentScales.love)
      ? 0
      : currentScales.love;
  const currentLust =
    currentScales.lust === undefined || isNaN(currentScales.lust)
      ? 0
      : currentScales.lust;
  const currentAnger =
    currentScales.anger === undefined || isNaN(currentScales.anger)
      ? 0
      : currentScales.anger;
  const currentIntimacy =
    currentScales.intimacy === undefined ||
    isNaN(currentScales.intimacy)
      ? c.id === "max"
        ? 80
        : 20
      : currentScales.intimacy;

  const scales = {
    trust: Math.max(0, Math.min(100, currentTrust + div3(adj.trust))),
    love: Math.max(0, Math.min(100, currentLove + div3(adj.love))),
    lust: Math.max(0, Math.min(100, currentLust + div3(adj.lust))),
    anger: Math.max(0, Math.min(100, currentAnger + div3(adj.anger))),
    intimacy: Math.max(
      0,
      Math.min(100, currentIntimacy + div3(adj.intimacy))
    ),
  };

  let ballFullness = c.ballFullness ?? 50;
  if (data.ballFullness !== undefined) {
    ballFullness = Math.min(
      100,
      Math.max(0, parseInt(data.ballFullness as any, 10) || 0)
    );
  } else if (useFallbackIncrements) {
    let increment = 2;
    if (c.id === "artem") increment = 8;
    else if (c.id === "neighbor") increment = 7;
    else if (c.id === "colleague") increment = 5;
    else if (c.id === "brother") increment = 6;
    else if (c.id === "max") increment = 4;
    else if (c.id === "father") increment = 3;
    else if (c.id === "semenych") increment = 2;
    else if (c.id === "mihalych") increment = 1;
    else if (c.id === "grandfather") increment = 1;

    ballFullness = Math.min(100, (c.ballFullness ?? 50) + increment);
  }

  const ejacOnPhotoAdj =
    parseInt(
      (data.ejaculatedOnPhoto ||
        data.ejaculatedOnPhotoAdjustment) as any,
      10
    ) || 0;
  const ejacInsideAdj =
    parseInt(
      (data.ejaculatedInside ||
        data.ejaculatedInsideAdjustment) as any,
      10
    ) || 0;

  const ejaculatedOnPhoto = (c.ejaculatedOnPhoto || 0) + ejacOnPhotoAdj;
  const ejaculatedInside = (c.ejaculatedInside || 0) + ejacInsideAdj;

  const ejaculatedVagina =
    (c.ejaculatedVagina || 0) +
    (parseInt(
      (data.ejaculatedVagina ||
        data.ejaculatedVaginaAdjustment) as any,
      10
    ) || 0);
  const ejaculatedAnus =
    (c.ejaculatedAnus || 0) +
    (parseInt(
      (data.ejaculatedAnus || data.ejaculatedAnusAdjustment) as any,
      10
    ) || 0);
  const ejaculatedMouth =
    (c.ejaculatedMouth || 0) +
    (parseInt(
      (data.ejaculatedMouth || data.ejaculatedMouthAdjustment) as any,
      10
    ) || 0);
  const sexCount =
    (c.sexCount || 0) + (parseInt(data.sexCountIncrement as any, 10) || 0);

  const penisSizeDiscovered = data.penisSizeDiscovered
    ? true
    : c.penisSizeDiscovered;

  return {
    status,
    attitude,
    scales,
    ballFullness,
    ejaculatedOnPhoto,
    ejaculatedInside,
    ejaculatedVagina,
    ejaculatedAnus,
    ejaculatedMouth,
    sexCount,
    penisSizeDiscovered,
  };
}
