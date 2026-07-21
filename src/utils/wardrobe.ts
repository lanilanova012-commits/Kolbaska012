import { HeroineWardrobeState, ClothingItem, ActiveOutfit } from "../types";

export const DEFAULT_CLOTHING_ITEMS: ClothingItem[] = [
  // --- TORSO OUTERWEAR ---
  {
    id: "white_blouse",
    name: "Белая офисная блузка",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Классическая хлопковая блузка с перламутровыми пуговицами.",
    base_exposure: 15,
    item_tags: ["blouse", "white", "cotton", "office", "formal"],
    states: [
      { value: "closed", label: "Полностью застегнута", exposure_modifier: 0.0, boldness_required: 0 },
      { value: "half_open", label: "Приоткрыто декольте", exposure_modifier: 0.35, boldness_required: 15 },
      { value: "fully_open", label: "Распахнута полностью", exposure_modifier: 0.85, boldness_required: 50 }
    ],
    currentState: "closed"
  },
  {
    id: "crop_top_pink",
    name: "Розовый облегающий кроп-топ",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Короткий эластичный топ на тонких бретельках, открывающий живот.",
    base_exposure: 55,
    item_tags: ["top", "crop_top", "pink", "casual", "tight", "sexy"],
    currentState: "closed" // single default state
  },
  {
    id: "comfy_hoodie",
    name: "Серый оверсайз-худи",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Мягкий и очень теплый худи, скрывающий любые очертания фигуры.",
    base_exposure: 5,
    item_tags: ["hoodie", "grey", "oversize", "casual", "warm"],
    currentState: "closed"
  },

  // --- LOWER OUTERWEAR ---
  {
    id: "pencil_skirt",
    name: "Строгая юбка-карандаш",
    type: "lower_outerwear",
    zone: "lower",
    layer: "outerwear",
    description: "Черная классическая юбка длиной чуть выше колена.",
    base_exposure: 25,
    item_tags: ["skirt", "black", "pencil_skirt", "office", "formal"],
    currentState: "closed"
  },
  {
    id: "tennis_skirt",
    name: "Короткая теннисная юбка",
    type: "lower_outerwear",
    zone: "lower",
    layer: "outerwear",
    description: "Плиссированная белая мини-юбка, игриво развевающаяся при ходьбе.",
    base_exposure: 55,
    item_tags: ["skirt", "short", "tennis", "sporty", "white", "sexy"],
    currentState: "closed"
  },
  {
    id: "denim_shorts",
    name: "Ультракороткие джинсовые шорты",
    type: "lower_outerwear",
    zone: "lower",
    layer: "outerwear",
    description: "Джинсовые мини-шорты с бахромой, максимально открывающие ноги и бедра.",
    base_exposure: 65,
    item_tags: ["shorts", "denim", "short", "casual", "blue", "sexy"],
    currentState: "closed"
  },

  // --- TORSO UNDERWEAR ---
  {
    id: "lace_bra_black",
    name: "Черный кружевной бюстгальтер",
    type: "torso_underwear",
    zone: "torso",
    layer: "underwear",
    description: "Изящное кружевное белье, слегка просвечивающее и поддерживающее грудь.",
    base_exposure: 75,
    item_tags: ["bra", "lace", "black", "sexy", "lingerie", "lace_lingerie"],
    currentState: "closed"
  },
  {
    id: "sport_bra_grey",
    name: "Серый спортивный топ-бра",
    type: "torso_underwear",
    zone: "torso",
    layer: "underwear",
    description: "Эластичный поддерживающий топ для фитнеса.",
    base_exposure: 60,
    item_tags: ["bra", "sporty", "grey", "cotton"],
    currentState: "closed"
  },

  // --- LOWER UNDERWEAR ---
  {
    id: "lace_panties_black",
    name: "Черные кружевные трусики-стринги",
    type: "lower_underwear",
    zone: "lower",
    layer: "underwear",
    description: "Полупрозрачные сексуальные стринги с кружевными узорами.",
    base_exposure: 80,
    item_tags: ["panties", "lace", "black", "sexy", "lingerie", "thong"],
    currentState: "closed"
  },
  {
    id: "sport_briefs_grey",
    name: "Серые хлопковые спортивные трусики",
    type: "lower_underwear",
    zone: "lower",
    layer: "underwear",
    description: "Удобные закрытые трусики-слипы из мягкого хлопка.",
    base_exposure: 50,
    item_tags: ["panties", "sporty", "grey", "cotton"],
    currentState: "closed"
  },

  // --- ACCESSORIES ---
  {
    id: "lace_stockings",
    name: "Черные кружевные чулки",
    type: "accessory",
    zone: "lower",
    layer: "naked",
    description: "Тонкие капроновые чулки на кружевной силиконовой резинке.",
    base_exposure: 0,
    item_tags: ["stockings", "black", "lace", "fetish", "sexy"],
    coverage_zone: "legs",
    social_signal: "sexy",
    currentState: "closed"
  },
  {
    id: "thin_glasses",
    name: "Очки в тонкой металлической оправе",
    type: "accessory",
    zone: "torso",
    layer: "naked",
    description: "Придают лицу интеллектуальный, строгий и соблазнительный вид.",
    base_exposure: 0,
    item_tags: ["glasses", "accessory", "smart", "office"],
    coverage_zone: "head",
    social_signal: "smart",
    currentState: "closed"
  },
  {
    id: "choker_leather",
    name: "Кожаный чокер с металлическим кольцом",
    type: "accessory",
    zone: "torso",
    layer: "naked",
    description: "Смелый аксессуар, намекающий на раскрепощенность.",
    base_exposure: 0,
    item_tags: ["choker", "leather", "fetish", "rebellious", "sexy"],
    coverage_zone: "head",
    social_signal: "rebellious",
    currentState: "closed"
  },
  {
    id: "wedding_ring_gold",
    name: "Золотое обручальное кольцо",
    type: "accessory",
    zone: "torso",
    layer: "naked",
    description: "Символ верности мужу Максу на безымянном пальце.",
    base_exposure: 0,
    item_tags: ["ring", "gold", "married"],
    coverage_zone: "none",
    social_signal: "married",
    currentState: "closed"
  },

  // --- PARENTS HOME / MODEST ---
  {
    id: "cozy_sweater",
    name: "Уютный вязаный свитер",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Теплый, мягкий вязаный свитер скромного фасона.",
    base_exposure: 5,
    item_tags: ["sweater", "cozy", "parental", "modest"],
    currentState: "closed"
  },
  {
    id: "modest_midi_skirt",
    name: "Твидовая юбка миди",
    type: "lower_outerwear",
    zone: "lower",
    layer: "outerwear",
    description: "Строгая твидовая юбка длины миди, полностью закрывающая колени.",
    base_exposure: 15,
    item_tags: ["skirt", "midi", "parental", "modest"],
    currentState: "closed"
  },
  {
    id: "modest_knit_dress",
    name: "Закрытое трикотажное платье",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Длинное закрытое платье из плотного трикотажа.",
    base_exposure: 10,
    item_tags: ["dress", "modest", "parental"],
    currentState: "closed"
  },

  // --- OFFICE ---
  {
    id: "strict_blazer",
    name: "Строгий черный блейзер",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Классический структурированный пиджак.",
    base_exposure: 10,
    item_tags: ["blazer", "black", "office", "formal"],
    states: [
      { value: "closed", label: "Застегнут", exposure_modifier: 0.0, boldness_required: 0 },
      { value: "fully_open", label: "Нараспашку", exposure_modifier: 0.4, boldness_required: 15 }
    ],
    currentState: "closed"
  },
  {
    id: "office_pants",
    name: "Классические брюки со стрелками",
    type: "lower_outerwear",
    zone: "lower",
    layer: "outerwear",
    description: "Стильные брюки прямого кроя, подходящие для строгого дресс-кода.",
    base_exposure: 5,
    item_tags: ["pants", "office", "formal"],
    currentState: "closed"
  },

  // --- GYM ---
  {
    id: "sport_leggings",
    name: "Облегающие спортивные легинсы",
    type: "lower_outerwear",
    zone: "lower",
    layer: "outerwear",
    description: "Эластичные легинсы, обтягивающие ноги и бедра как вторая кожа.",
    base_exposure: 40,
    item_tags: ["leggings", "sporty", "gym", "tight"],
    currentState: "closed"
  },
  {
    id: "sport_top_neon",
    name: "Неоновый спортивный топ",
    type: "torso_outerwear",
    zone: "torso",
    layer: "outerwear",
    description: "Яркий укороченный топ из дышащей микрофибры.",
    base_exposure: 45,
    item_tags: ["top", "sporty", "gym", "neon"],
    currentState: "closed"
  },

  // --- BEACH / SWIMWEAR ---
  {
    id: "bikini_top_red",
    name: "Красный лиф от бикини",
    type: "torso_underwear",
    zone: "torso",
    layer: "underwear",
    description: "Крошечный треугольный лиф ярко-красного цвета.",
    base_exposure: 85,
    item_tags: ["bikini", "swimwear", "red", "sexy"],
    currentState: "closed"
  },
  {
    id: "bikini_bottom_red",
    name: "Красные плавки бикини",
    type: "lower_underwear",
    zone: "lower",
    layer: "underwear",
    description: "Миниатюрные плавки на завязках, максимально открывающие ягодицы.",
    base_exposure: 85,
    item_tags: ["bikini", "swimwear", "red", "sexy"],
    currentState: "closed"
  },
  {
    id: "one_piece_swimsuit",
    name: "Слитный спортивный купальник",
    type: "torso_underwear",
    zone: "torso",
    layer: "underwear",
    description: "Эластичный закрытый купальник с открытой спиной.",
    base_exposure: 70,
    item_tags: ["swimsuit", "one_piece", "swimwear", "sporty"],
    currentState: "closed"
  }
];

export const INITIAL_OWNED_IDS = [
  "white_blouse",
  "pencil_skirt",
  "lace_bra_black",
  "lace_panties_black",
  "comfy_hoodie",
  "wedding_ring_gold"
];

export const DEFAULT_BASE_SHAME = 55;
export const DEFAULT_CORRUPTION = 25;

export function getInitialWardrobeState(): HeroineWardrobeState {
  const initialItems = DEFAULT_CLOTHING_ITEMS.filter(i => INITIAL_OWNED_IDS.includes(i.id));
  return {
    items: initialItems,
    active: {
      torso_underwear: initialItems.find(i => i.id === "lace_bra_black") || null,
      torso_outerwear: initialItems.find(i => i.id === "white_blouse") || null,
      lower_underwear: initialItems.find(i => i.id === "lace_panties_black") || null,
      lower_outerwear: initialItems.find(i => i.id === "pencil_skirt") || null,
      accessories: [initialItems.find(i => i.id === "wedding_ring_gold")!].filter(Boolean)
    },
    boldness: DEFAULT_CORRUPTION, // map boldness to corruption for compatibility
    corruption: DEFAULT_CORRUPTION,
    baseShame: DEFAULT_BASE_SHAME,
    bagItems: [...INITIAL_OWNED_IDS],
    balance: 5000
  };
}

/**
 * Calculates current shame in the moment based on the three-component model:
 * currentShame = baseShame - (corruption_modifier + location_privacy_modifier + familiarity_modifier)
 */
export function calculateCurrentShame(
  baseShame: number,
  corruption: number,
  locationId?: string,
  characterId?: string
): number {
  const corruptionModifier = corruption * 0.4;
  
  let locationModifier = 0;
  if (locationId) {
    // Dynamic load to prevent circular imports if any, done cleanly
    try {
      const { LOCATIONS } = require("./locations");
      const foundLoc = LOCATIONS.find((l: any) => l.id === locationId);
      if (foundLoc) {
        locationModifier = foundLoc.shame_modifier;
      } else {
        // Fallback switches
        switch (locationId) {
          case "apartment": locationModifier = 25; break;
          case "garage": locationModifier = 10; break;
          case "club": locationModifier = 20; break;
          case "staircase": locationModifier = -15; break;
          case "office": locationModifier = -5; break;
          default: locationModifier = 0;
        }
      }
    } catch (e) {
      // Fallback in case of module loader environment constraints
      switch (locationId) {
        case "apartment": locationModifier = 25; break;
        case "garage": locationModifier = 10; break;
        case "club": locationModifier = 20; break;
        case "staircase": locationModifier = -15; break;
        case "office": locationModifier = -5; break;
        default: locationModifier = 0;
      }
    }
  }

  let familiarityModifier = 0;
  if (characterId) {
    switch (characterId.toLowerCase()) {
      case "max":
        familiarityModifier = 25; // husband, intimate
        break;
      case "masha":
        familiarityModifier = 20; // best female friend
        break;
      case "artem":
        familiarityModifier = 15; // close friend, secret crush
        break;
      case "sergey":
        familiarityModifier = 5; // colleague
        break;
      case "toya":
      case "tolya":
        familiarityModifier = 5; // neighbor
        break;
      default:
        familiarityModifier = 0;
    }
  }

  const currentShame = baseShame - corruptionModifier - locationModifier - familiarityModifier;
  return Math.max(0, Math.min(100, Math.round(currentShame)));
}

/**
 * Checks if the heroine can wear an item or a state based on boldness_required
 * formula: (corruption - currentShame) >= boldnessRequired
 */
export function canWearItemOrState(
  boldnessRequired: number,
  corruption: number,
  currentShame: number
): boolean {
  const capability = corruption - currentShame;
  return capability >= boldnessRequired;
}

/**
 * Calculates current exposure values for torso, lower body and legs,
 * as well as an overall body exposure percentage.
 * Torso exposure:
 * - If naked: 100
 * - If only underwear: underwear.base_exposure
 * - If outerwear is worn: outerwear.base_exposure + (underwear_or_naked_exposure - outerwear.base_exposure) * state_exposure_modifier
 */
export function calculateExposure(active: ActiveOutfit): {
  torso: number;
  lower: number;
  overall: number;
} {
  // 1. Torso exposure calculation
  let torsoExp = 100;
  const torsoUnderwearExp = active.torso_underwear ? active.torso_underwear.base_exposure : 100;
  
  if (active.torso_outerwear) {
    const base = active.torso_outerwear.base_exposure;
    let modifier = 0;
    
    // Check if the item has state configurations
    if (active.torso_outerwear.states && active.torso_outerwear.currentState) {
      const stateConf = active.torso_outerwear.states.find(s => s.value === active.torso_outerwear?.currentState);
      if (stateConf) {
        modifier = stateConf.exposure_modifier;
      }
    }
    
    torsoExp = base + (torsoUnderwearExp - base) * modifier;
  } else if (active.torso_underwear) {
    torsoExp = torsoUnderwearExp;
  }

  // 2. Lower exposure calculation
  let lowerExp = 100;
  const lowerUnderwearExp = active.lower_underwear ? active.lower_underwear.base_exposure : 100;

  if (active.lower_outerwear) {
    const base = active.lower_outerwear.base_exposure;
    let modifier = 0;
    
    if (active.lower_outerwear.states && active.lower_outerwear.currentState) {
      const stateConf = active.lower_outerwear.states.find(s => s.value === active.lower_outerwear?.currentState);
      if (stateConf) {
        modifier = stateConf.exposure_modifier;
      }
    }
    
    lowerExp = base + (lowerUnderwearExp - base) * modifier;
  } else if (active.lower_underwear) {
    lowerExp = lowerUnderwearExp;
  }

  // 3. Apply accessory modifiers to exposures
  for (const acc of active.accessories) {
    if (acc.coverage_zone === "torso") {
      torsoExp = Math.max(0, torsoExp - 10);
    } else if (acc.coverage_zone === "lower" || acc.coverage_zone === "legs") {
      lowerExp = Math.max(0, lowerExp - 15);
    }
  }

  // Bound ranges [0, 100]
  torsoExp = Math.max(0, Math.min(100, Math.round(torsoExp)));
  lowerExp = Math.max(0, Math.min(100, Math.round(lowerExp)));

  // Overall exposure is simply the average of top and bottom exposure
  const overall = Math.round((torsoExp + lowerExp) / 2);

  return {
    torso: torsoExp,
    lower: lowerExp,
    overall
  };
}

/**
 * Returns a textual summary describing the heroine's current clothing layers & accessories.
 * Useful to inject directly into the AI prompts so the model always knows exactly what she wears.
 */
export function getOutfitPromptSummary(active: ActiveOutfit): string {
  const parts: string[] = [];
  
  // Torso
  if (active.torso_outerwear) {
    let stateDesc = "";
    if (active.torso_outerwear.states && active.torso_outerwear.currentState) {
      const sc = active.torso_outerwear.states.find(s => s.value === active.torso_outerwear?.currentState);
      if (sc) {
        stateDesc = ` (${sc.label.toLowerCase()})`;
      }
    }
    parts.push(`На теле (верх): ${active.torso_outerwear.name}${stateDesc}`);
    if (active.torso_underwear) {
      parts.push(`Под верхним слоем надето белье: ${active.torso_underwear.name}`);
    } else {
      parts.push(`Под верхним слоем на теле грудь полностью голая (без бюстгальтера)`);
    }
  } else if (active.torso_underwear) {
    parts.push(`На теле (верх): только нижнее белье — ${active.torso_underwear.name}, грудь полуобнажена`);
  } else {
    parts.push(`На теле (верх): абсолютно голая грудь, нет никакой одежды`);
  }

  // Lower
  if (active.lower_outerwear) {
    parts.push(`На теле (низ): ${active.lower_outerwear.name}`);
    if (active.lower_underwear) {
      parts.push(`Под низом надето белье: ${active.lower_underwear.name}`);
    } else {
      parts.push(`Под низом полностью без белья (без трусиков)`);
    }
  } else if (active.lower_underwear) {
    parts.push(`На теле (низ): только нижнее белье — ${active.lower_underwear.name}`);
  } else {
    parts.push(`На теле (низ): абсолютно голая попка и интимная зона, нет никакой одежды`);
  }

  // Accessories
  if (active.accessories.length > 0) {
    const accList = active.accessories.map(a => a.name).join(", ");
    parts.push(`Из аксессуаров надето: ${accList}`);
  } else {
    parts.push(`Аксессуары отсутствуют`);
  }

  const { torso, lower, overall } = calculateExposure(active);
  parts.push(`Уровень открытости (Exposure Index): Верх: ${torso}%, Низ: ${lower}%, Общий: ${overall}%`);

  return parts.join("\n");
}

/**
 * Checks if an item tag matches a specific character fetish
 */
export function matchesFetish(tag: string, fetish: string): boolean {
  const t = tag.toLowerCase();
  const f = fetish.toLowerCase();
  
  if (f.includes("бельё") || f.includes("белье")) {
    return ["lace", "lingerie", "lace_lingerie", "thong", "sexy", "bra", "panties", "bikini"].includes(t);
  }
  if (f.includes("чулки") || f.includes("колготки") || f.includes("футфетиш")) {
    return ["stockings", "lace_stockings"].includes(t);
  }
  if (f.includes("офис") || f.includes("униформ")) {
    return ["office", "formal", "pencil_skirt", "blouse", "blazer", "skirt"].includes(t);
  }
  if (f.includes("доминирование") || f.includes("доминант")) {
    return ["choker", "leather", "fetish", "rebellious"].includes(t);
  }
  if (f.includes("эксгибиционизм")) {
    return ["sexy", "bikini", "short", "crop_top", "naked"].includes(t);
  }
  return false;
}

/**
 * Returns a compact, single-line comma-separated description of the active outfit.
 * Saves tokens and keeps prompts concise.
 */
export function getCompactOutfitSummary(active: ActiveOutfit): string {
  const parts: string[] = [];
  
  // Torso
  if (active.torso_outerwear) {
    let stateDesc = "";
    if (active.torso_outerwear.states && active.torso_outerwear.currentState) {
      const sc = active.torso_outerwear.states.find(s => s.value === active.torso_outerwear?.currentState);
      if (sc) {
        stateDesc = ` (${sc.label.toLowerCase()})`;
      }
    }
    parts.push(`верх: ${active.torso_outerwear.name}${stateDesc}`);
    if (active.torso_underwear) {
      parts.push(`белье верха: ${active.torso_underwear.name}`);
    } else {
      parts.push(`белье верха: отсутствует (грудь голая)`);
    }
  } else if (active.torso_underwear) {
    parts.push(`верх: только белье — ${active.torso_underwear.name}`);
  } else {
    parts.push(`верх: голая грудь`);
  }

  // Lower
  if (active.lower_outerwear) {
    let stateDesc = "";
    if (active.lower_outerwear.states && active.lower_outerwear.currentState) {
      const sc = active.lower_outerwear.states.find(s => s.value === active.lower_outerwear?.currentState);
      if (sc) {
        stateDesc = ` (${sc.label.toLowerCase()})`;
      }
    }
    parts.push(`низ: ${active.lower_outerwear.name}${stateDesc}`);
    if (active.lower_underwear) {
      parts.push(`белье низа: ${active.lower_underwear.name}`);
    } else {
      parts.push(`белье низа: отсутствует`);
    }
  } else if (active.lower_underwear) {
    parts.push(`низ: только белье — ${active.lower_underwear.name}`);
  } else {
    parts.push(`низ: голая попка`);
  }

  // Accessories
  if (active.accessories && active.accessories.length > 0) {
    const accList = active.accessories.map(a => a.name).join(", ");
    parts.push(`аксессуары: ${accList}`);
  } else {
    parts.push("аксессуары: нет");
  }

  const { torso, lower, overall } = calculateExposure(active);
  parts.push(`открытость (верх/низ/общая): ${torso}%/${lower}%/${overall}%`);

  return parts.join(", ");
}

export interface OutfitChangeEvaluation {
  isSignificant: boolean;
  reason: string;
}

/**
 * Evaluates whether an outfit change is significant enough to warrant an API call / reaction.
 */
export function evaluateOutfitChange(
  oldOutfit: ActiveOutfit | null | undefined,
  newOutfit: ActiveOutfit,
  characters: any[] = []
): OutfitChangeEvaluation {
  if (!oldOutfit) {
    return { isSignificant: true, reason: "Initial outfit set" };
  }

  // Calculate exposures
  const oldExp = calculateExposure(oldOutfit);
  const newExp = calculateExposure(newOutfit);

  // Check if exposure crossed significant thresholds (50% or 75%) or overall change is large
  const crossed50 = (oldExp.overall <= 50 && newExp.overall > 50) || (oldExp.overall > 50 && newExp.overall <= 50);
  const crossed75 = (oldExp.overall <= 75 && newExp.overall > 75) || (oldExp.overall > 75 && newExp.overall <= 75);
  const diffOverall = Math.abs(oldExp.overall - newExp.overall) >= 20;

  if (crossed50 || crossed75 || diffOverall) {
    return { isSignificant: true, reason: `Изменился уровень открытости тела: с ${oldExp.overall}% на ${newExp.overall}%` };
  }

  // Check for specific risk flags
  // 1. Wedding ring (gold wedding ring) addition or removal (crucial for Max!)
  const oldHasRing = oldOutfit.accessories?.some(a => a.id === "wedding_ring_gold") || false;
  const newHasRing = newOutfit.accessories?.some(a => a.id === "wedding_ring_gold") || false;
  if (oldHasRing !== newHasRing) {
    return { 
      isSignificant: true, 
      reason: newHasRing ? "Надела обручальное кольцо" : "Сняла обручальное кольцо (опасный сигнал ревности!)" 
    };
  }

  // 2. Going commando (removing underwear under outerwear)
  const oldTorsoUnderwear = !!oldOutfit.torso_underwear;
  const newTorsoUnderwear = !!newOutfit.torso_underwear;
  if (oldTorsoUnderwear !== newTorsoUnderwear) {
    return { 
      isSignificant: true, 
      reason: newTorsoUnderwear ? "Надела бюстгальтер" : "Сняла бюстгальтер (грудь голая под одеждой!)" 
    };
  }

  const oldLowerUnderwear = !!oldOutfit.lower_underwear;
  const newLowerUnderwear = !!newOutfit.lower_underwear;
  if (oldLowerUnderwear !== newLowerUnderwear) {
    return { 
      isSignificant: true, 
      reason: newLowerUnderwear ? "Надела трусики" : "Сняла трусики (без белья под одеждой!)" 
    };
  }

  // 3. Significant item change in main slots
  const slots: ("torso_outerwear" | "torso_underwear" | "lower_outerwear" | "lower_underwear")[] = [
    "torso_outerwear",
    "torso_underwear",
    "lower_outerwear",
    "lower_underwear"
  ];
  for (const slot of slots) {
    const oldItem = oldOutfit[slot];
    const newItem = newOutfit[slot];
    if (oldItem?.id !== newItem?.id) {
      const oldTags = oldItem?.item_tags || [];
      const newTags = newItem?.item_tags || [];
      
      // Check tags against present character fetishes
      for (const char of characters) {
        const fetishes = char.fetishes || [];
        for (const fetish of fetishes) {
          const hasOldFetishTag = oldTags.some(tag => matchesFetish(tag, fetish));
          const hasNewFetishTag = newTags.some(tag => matchesFetish(tag, fetish));
          if (hasOldFetishTag !== hasNewFetishTag) {
            return {
              isSignificant: true,
              reason: `Надето изделие, затрагивающее фетиш "${fetish}" у ${char.name}`
            };
          }
        }
      }
      
      // If base exposure change is high
      const baseDiff = Math.abs((oldItem?.base_exposure || 0) - (newItem?.base_exposure || 0));
      if (baseDiff >= 20) {
        return { isSignificant: true, reason: `Сменила стиль одежды в слое ${slot}` };
      }
    } else if (oldItem && newItem && oldItem.currentState !== newItem.currentState) {
      // Significant state change (e.g., unbuttoning blouse completely)
      const oldState = oldItem.states?.find(s => s.value === oldItem.currentState);
      const newState = newItem.states?.find(s => s.value === newItem.currentState);
      if (oldState?.value !== newState?.value) {
        const expDiff = Math.abs((oldState?.exposure_modifier || 0) - (newState?.exposure_modifier || 0));
        if (expDiff >= 0.35) {
          return { isSignificant: true, reason: `Существенно распахнула или расстегнула ${oldItem.name}` };
        }
      }
    }
  }

  // 4. Accessory change with fetish tags
  const oldAccessories = oldOutfit.accessories || [];
  const newAccessories = newOutfit.accessories || [];
  const significantAccs = ["choker_leather", "lace_stockings"];
  const oldHasSig = oldAccessories.some(a => significantAccs.includes(a.id));
  const newHasSig = newAccessories.some(a => significantAccs.includes(a.id));
  if (oldHasSig !== newHasSig) {
    return { isSignificant: true, reason: "Изменение вызывающего аксессуара (чокер или чулки)" };
  }

  return { isSignificant: false, reason: "Нет значимых изменений наряда" };
}

