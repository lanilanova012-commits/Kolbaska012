export interface LocationDetails {
  id: string;
  name: string;
  description: string;
  theme: string;
  iconName: "Home" | "Briefcase" | "Wrench" | "Layers" | "Wine" | "ShoppingBag" | "Sun" | "Dumbbell" | "Heart";
  color: string;
  coords: { x: number; y: number }; // Percentage coords for the 2D map grid
  privacy_level: "private" | "semi_private" | "public" | "strict" | "uninhibited" | "professional";
  shame_modifier: number; // positive reduces shame, negative increases shame
  has_wardrobe_access: boolean; // can change into any owned item here
  item_availability: string[]; // item IDs physically available for purchase/selection here
  dress_code_max_exposure?: number; // strict dress code limit for exposure
}

export const LOCATIONS: LocationDetails[] = [
  {
    id: "apartment",
    name: "Квартира Макса",
    description: "Ваш общий дом с мужем. Здесь тепло, но витает дух растущих подозрений. Макс ждет вас тут по вечерам.",
    theme: "from-amber-950/45 via-neutral-900 to-neutral-950 border-amber-500/25",
    iconName: "Home",
    color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    coords: { x: 20, y: 30 },
    privacy_level: "private",
    shame_modifier: 25, // private, reduces shame
    has_wardrobe_access: true,
    item_availability: [] // her home wardrobe contains whatever she has purchased
  },
  {
    id: "parent_home",
    name: "Родительский дом",
    description: "Уютная и безопасная гавань вашего детства. Здесь вас ждут любящие родители, вкусный чай и очень скромная атмосфера.",
    theme: "from-rose-950/45 via-neutral-900 to-neutral-950 border-rose-500/25",
    iconName: "Heart",
    color: "text-rose-400 bg-rose-500/10 border-rose-500/30",
    coords: { x: 15, y: 65 },
    privacy_level: "strict",
    shame_modifier: -15, // parental watchfulness, increases shame
    has_wardrobe_access: true, // can access home wardrobe too
    item_availability: ["cozy_sweater", "modest_midi_skirt", "modest_knit_dress"],
    dress_code_max_exposure: 30 // can't wear revealing items here!
  },
  {
    id: "clothing_store",
    name: "Магазин одежды",
    description: "Бутик «Модный соблазн». Здесь представлен широчайший выбор стильных, сексуальных и повседневных нарядов на любой вкус.",
    theme: "from-indigo-950/45 via-neutral-900 to-neutral-950 border-indigo-500/25",
    iconName: "ShoppingBag",
    color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
    coords: { x: 50, y: 15 },
    privacy_level: "public",
    shame_modifier: 0,
    has_wardrobe_access: false,
    item_availability: [
      // Widest selection of items in the store!
      "white_blouse", "crop_top_pink", "comfy_hoodie", "pencil_skirt", "tennis_skirt", "denim_shorts",
      "lace_bra_black", "sport_bra_grey", "lace_panties_black", "sport_briefs_grey",
      "lace_stockings", "thin_glasses", "choker_leather", "wedding_ring_gold",
      // Specialized additions:
      "cozy_sweater", "modest_midi_skirt", "modest_knit_dress", // parent
      "strict_blazer", "office_pants", // office
      "sport_leggings", "sport_top_neon", // gym
      "bikini_top_red", "bikini_bottom_red", "one_piece_swimsuit" // beach
    ]
  },
  {
    id: "office",
    name: "Офис",
    description: "Бизнес-центр. Идеальное прикрытие, чтобы задерживаться допоздна, прикрываясь важными отчетами.",
    theme: "from-sky-950/45 via-neutral-900 to-neutral-950 border-sky-500/25",
    iconName: "Briefcase",
    color: "text-sky-400 bg-sky-500/10 border-sky-500/30",
    coords: { x: 75, y: 25 },
    privacy_level: "professional",
    shame_modifier: -5, // professional environment, increases shame
    has_wardrobe_access: false,
    item_availability: ["white_blouse", "pencil_skirt", "strict_blazer", "office_pants", "thin_glasses"],
    dress_code_max_exposure: 35 // strict dress-code
  },
  {
    id: "beach_pool",
    name: "Пляж и Бассейн",
    description: "Песчаный пляж у реки и лазурный бассейн. Жара, солнце и идеальное место, чтобы сбросить всё лишнее и показаться в купальнике.",
    theme: "from-cyan-950/45 via-neutral-900 to-neutral-950 border-cyan-500/25",
    iconName: "Sun",
    color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
    coords: { x: 85, y: 45 },
    privacy_level: "public",
    shame_modifier: 20, // public uninhibited swimwear zone, reduces shame
    has_wardrobe_access: false,
    item_availability: ["bikini_top_red", "bikini_bottom_red", "one_piece_swimsuit", "denim_shorts"]
  },
  {
    id: "gym",
    name: "Спортзал",
    description: "Фитнес-клуб «Энергия». Спортивные снаряды, зеркала во весь рост и упругие тела. Время для горячих тренировок.",
    theme: "from-lime-950/45 via-neutral-900 to-neutral-950 border-lime-500/25",
    iconName: "Dumbbell",
    color: "text-lime-400 bg-lime-500/10 border-lime-500/30",
    coords: { x: 25, y: 85 },
    privacy_level: "semi_private",
    shame_modifier: 5, // active movement, slightly reduces shame
    has_wardrobe_access: false,
    item_availability: ["sport_leggings", "sport_top_neon", "sport_bra_grey", "sport_briefs_grey", "tennis_skirt"]
  },
  {
    id: "garage",
    name: "Гараж Артёма",
    description: "Мужской клуб, пропитанный бензином и секретами. Артём и Михалыч проводят тут лучшие часы.",
    theme: "from-emerald-950/45 via-neutral-900 to-neutral-950 border-emerald-500/25",
    iconName: "Wrench",
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    coords: { x: 45, y: 75 },
    privacy_level: "semi_private",
    shame_modifier: 10, // semi-private, reduces shame
    has_wardrobe_access: false,
    item_availability: ["denim_shorts", "crop_top_pink", "choker_leather"]
  },
  {
    id: "staircase",
    name: "Подъезд",
    description: "Лестничный пролет. Отсюда Семёныч и соседи ведут круглосуточную слежку и собирают все сплетни дома.",
    theme: "from-zinc-800/40 via-neutral-900 to-neutral-950 border-zinc-700/25",
    iconName: "Layers",
    color: "text-zinc-400 bg-zinc-500/10 border-zinc-500/30",
    coords: { x: 50, y: 50 },
    privacy_level: "strict",
    shame_modifier: -15, // neighborhood surveillance, increases shame
    has_wardrobe_access: false,
    item_availability: []
  },
  {
    id: "club",
    name: "Ночной клуб",
    description: "Полумрак, неоновый свет «Неона» и громкие басы. Убежище для ваших самых развратных и пьяных желаний.",
    theme: "from-fuchsia-950/45 via-neutral-900 to-neutral-950 border-fuchsia-500/25",
    iconName: "Wine",
    color: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/30",
    coords: { x: 75, y: 70 },
    privacy_level: "uninhibited",
    shame_modifier: 20, // uninhibited, reduces shame
    has_wardrobe_access: false,
    item_availability: ["tennis_skirt", "crop_top_pink", "choker_leather", "lace_stockings", "lace_bra_black", "lace_panties_black"]
  }
];
