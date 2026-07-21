import React, { useState, useEffect, useRef } from "react";
import { 
  User, 
  AlertTriangle, 
  RefreshCw, 
  Shirt, 
  Lock, 
  Check, 
  Sparkles, 
  Eye, 
  HelpCircle, 
  Shield, 
  Sliders,
  Wallet,
  ShoppingBag,
  Briefcase,
  Heart,
  Sun,
  Dumbbell,
  ArrowRight,
  Plus,
  X,
  Backpack,
  Home,
  Wrench
} from "lucide-react";
import { UserProfile, HeroineWardrobeState, ClothingItem } from "../types";
import { calculateExposure, getInitialWardrobeState, calculateCurrentShame, canWearItemOrState, DEFAULT_CLOTHING_ITEMS, evaluateOutfitChange } from "../utils/wardrobe";
import { LOCATIONS, LocationDetails } from "../utils/locations";
import { CHARACTERS } from "../characters";
import { api } from "../api/client";

interface ProfileViewProps {
  userProfile: UserProfile | null;
  profileDetailedAnalysis: string;
  profileImageSceneDescription: string;
  profilePlotContext: string;
  openEditProfile: () => void;
  handleResetData: () => void;
  onUpdateWardrobe: (newWardrobe: HeroineWardrobeState) => void;
  currentLocation?: string;
  gameClock?: number;
  setGameClock?: (newClock: number) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  profileDetailedAnalysis,
  profileImageSceneDescription,
  profilePlotContext,
  openEditProfile,
  handleResetData,
  onUpdateWardrobe,
  currentLocation,
  gameClock,
  setGameClock
}) => {
  if (!userProfile) return null;

  // Initialize wardrobe if missing
  const wardrobe = userProfile.wardrobe || getInitialWardrobeState();
  const active = wardrobe.active;
  const items = wardrobe.items;

  // Fallback values for three-component model
  const corruption = wardrobe.corruption !== undefined ? wardrobe.corruption : (wardrobe.boldness !== undefined ? wardrobe.boldness : 25);
  const baseShame = wardrobe.baseShame !== undefined ? wardrobe.baseShame : 55;
  const balance = wardrobe.balance !== undefined ? wardrobe.balance : 5000;
  const bagItems = wardrobe.bagItems || [];

  // Local state to simulate context or synchronize with actual location
  const [selectedLocation, setSelectedLocation] = useState<string>("apartment");
  const [selectedCharacter, setSelectedCharacter] = useState<string>("max");
  const [activeSelectSlot, setActiveSelectSlot] = useState<string | null>(null);
  
  // States for outfit reactions
  const [activeOutfitReaction, setActiveOutfitReaction] = useState<string | null>(null);
  const [isReactionLoading, setIsReactionLoading] = useState<boolean>(false);
  const lastActiveRef = useRef<any>(null);

  // Trigger outfit reaction when active outfit or simulated character changes
  useEffect(() => {
    // If we don't have last active ref stored yet, save current and don't trigger (first load)
    if (!lastActiveRef.current) {
      lastActiveRef.current = JSON.parse(JSON.stringify(active));
      return;
    }

    if (selectedCharacter === "none") {
      setActiveOutfitReaction(null);
      return;
    }

    const oldOutfit = lastActiveRef.current;
    const newOutfit = active;

    const charDef = CHARACTERS.find(c => c.id === selectedCharacter);
    if (!charDef) return;

    // Call pure function to determine if outfit change is significant
    const evalResult = evaluateOutfitChange(oldOutfit, newOutfit, [charDef]);

    if (evalResult.isSignificant) {
      setIsReactionLoading(true);
      setActiveOutfitReaction(null);

      api.evaluateOutfitReaction({
        character: charDef,
        userProfile: userProfile || { name: "Героиня", age: 24, bio: "", traits: "", wardrobe },
        oldOutfit,
        newOutfit,
        locationId: selectedLocation
      })
      .then(res => {
        setActiveOutfitReaction(res.reaction);
      })
      .catch(err => {
        console.error("Failed to generate outfit reaction:", err);
        setActiveOutfitReaction("*(Не удалось получить реакцию)*");
      })
      .finally(() => {
        setIsReactionLoading(false);
        lastActiveRef.current = JSON.parse(JSON.stringify(newOutfit));
      });
    } else {
      // Small changes are kept without an API call to save resources.
      lastActiveRef.current = JSON.parse(JSON.stringify(newOutfit));
    }
  }, [active, selectedCharacter, selectedLocation]);

  // Interactive category/tab inside wardrobe: "worn" | "bag" | "shop"
  const [activeTab, setActiveTab] = useState<"worn" | "bag" | "shop">("worn");

  // Custom UI notification banner
  const [feedback, setFeedback] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // Sync selected location with real location when it changes
  useEffect(() => {
    if (currentLocation) {
      setSelectedLocation(currentLocation);
    }
  }, [currentLocation]);

  // Clear feedback after 3 seconds
  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  const exposures = calculateExposure(active);

  // Get location details from config
  const locConfig = LOCATIONS.find(l => l.id === selectedLocation) || LOCATIONS[0];
  const hasWardrobeAccess = locConfig.has_wardrobe_access;

  // Calculate actual shame in the moment using the 3-component model
  const currentShame = calculateCurrentShame(baseShame, corruption, selectedLocation, selectedCharacter);
  const currentCapability = Math.max(0, corruption - currentShame);

  // Helper to check if item can be worn based on three-component model
  const getRequiredBoldness = (item: ClothingItem): number => {
    return Math.max(0, item.base_exposure - 40);
  };

  const canWearItem = (item: ClothingItem): boolean => {
    const required = getRequiredBoldness(item);
    return canWearItemOrState(required, corruption, currentShame);
  };

  // Check dress code limit for this location
  const isDressCodeViolated = locConfig.dress_code_max_exposure !== undefined && exposures.overall > locConfig.dress_code_max_exposure;

  // Equipping logic
  const handleEquipItem = (
    item: ClothingItem | null,
    slot: "torso_underwear" | "torso_outerwear" | "lower_underwear" | "lower_outerwear"
  ) => {
    // If equipping, check if she actually owns it or if it's available in the shop
    if (item) {
      const ownsItem = items.some(i => i.id === item.id);
      if (!ownsItem) {
        setFeedback({ text: "Сначала нужно купить этот предмет одежды!", type: "error" });
        return;
      }
      
      // If at restricted location, item must be in travel bag!
      if (!hasWardrobeAccess && !bagItems.includes(item.id)) {
        setFeedback({ text: `Предмета нет в вашей дорожной сумке! Наденьте его дома или в гостинице.`, type: "error" });
        return;
      }

      // Check boldness
      if (!canWearItem(item)) {
        setFeedback({ text: `Вам не хватает смелости! Свободный ресурс: ${currentCapability}%, требуется: ${getRequiredBoldness(item)}%`, type: "error" });
        return;
      }
    }

    const newActive = { ...active };
    newActive[slot] = item;

    if (item && item.states && !item.currentState) {
      item.currentState = item.states[0].value;
    }

    onUpdateWardrobe({
      ...wardrobe,
      active: newActive
    });
    setActiveSelectSlot(null);
    setFeedback({ text: item ? `Вы успешно надели: ${item.name}` : "Слой успешно снят", type: "success" });
  };

  const handleToggleAccessory = (acc: ClothingItem) => {
    const isEquipped = active.accessories.some(a => a.id === acc.id);
    let newAccs = [];
    if (isEquipped) {
      newAccs = active.accessories.filter(a => a.id !== acc.id);
    } else {
      const ownsItem = items.some(i => i.id === acc.id);
      if (!ownsItem) {
        setFeedback({ text: "Сначала купите этот аксессуар!", type: "error" });
        return;
      }
      if (!hasWardrobeAccess && !bagItems.includes(acc.id)) {
        setFeedback({ text: `Предмета нет в вашей дорожной сумке!`, type: "error" });
        return;
      }
      if (!canWearItem(acc)) {
        setFeedback({ text: `Вам не хватает смелости для этого аксессуара!`, type: "error" });
        return;
      }
      newAccs = [...active.accessories, acc];
    }

    onUpdateWardrobe({
      ...wardrobe,
      active: {
        ...active,
        accessories: newAccs
      }
    });
    setFeedback({ text: isEquipped ? "Аксессуар снят" : `Надет аксессуар: ${acc.name}`, type: "success" });
  };

  const handleChangeItemState = (item: ClothingItem, newStateValue: string) => {
    const newActive = { ...active };
    const slotKey = item.type as "torso_outerwear" | "lower_outerwear";
    const activeItem = newActive[slotKey];
    if (activeItem && activeItem.id === item.id) {
      activeItem.currentState = newStateValue;
    }

    const newItems = items.map(i => {
      if (i.id === item.id) {
        return { ...i, currentState: newStateValue };
      }
      return i;
    });

    onUpdateWardrobe({
      ...wardrobe,
      items: newItems,
      active: newActive
    });
  };

  const handleUpdateCorruption = (newCorruption: number) => {
    onUpdateWardrobe({
      ...wardrobe,
      corruption: newCorruption,
      boldness: newCorruption // Keep boldness in sync for compatibility
    });
  };

  const handleUpdateBaseShame = (newBaseShame: number) => {
    onUpdateWardrobe({
      ...wardrobe,
      baseShame: newBaseShame
    });
  };

  // --- BAG MANAGEMENT ---
  const handleToggleBagItem = (itemId: string) => {
    if (!hasWardrobeAccess) {
      setFeedback({ text: "Вы не можете перепаковывать дорожную сумку вне дома!", type: "error" });
      return;
    }

    const isCurrentlyInBag = bagItems.includes(itemId);
    let newBag = [];

    if (isCurrentlyInBag) {
      // Don't unpack item if currently worn!
      const isWorn = 
        active.torso_outerwear?.id === itemId ||
        active.torso_underwear?.id === itemId ||
        active.lower_outerwear?.id === itemId ||
        active.lower_underwear?.id === itemId ||
        active.accessories.some(a => a.id === itemId);

      if (isWorn) {
        setFeedback({ text: "Нельзя выложить вещь, которая надета на вас сейчас!", type: "error" });
        return;
      }

      newBag = bagItems.filter(id => id !== itemId);
      setFeedback({ text: "Предмет убран из дорожной сумки", type: "success" });
    } else {
      // Max 6 items limit for realistic planning
      if (bagItems.length >= 6) {
        setFeedback({ text: "Сумка переполнена! Максимум 6 предметов.", type: "error" });
        return;
      }
      newBag = [...bagItems, itemId];
      setFeedback({ text: "Предмет упакован в дорожную сумку", type: "success" });
    }

    onUpdateWardrobe({
      ...wardrobe,
      bagItems: newBag
    });
  };

  // --- BUY CLOTHES ---
  const handleBuyItem = (item: ClothingItem) => {
    const cost = item.price || 1500;
    if (balance < cost) {
      setFeedback({ text: `Недостаточно средств! Стоимость: ${cost} ₽, у вас: ${balance} ₽.`, type: "error" });
      return;
    }

    const ownsItem = items.some(i => i.id === item.id);
    if (ownsItem) {
      setFeedback({ text: "Этот предмет уже куплен вами!", type: "error" });
      return;
    }

    // Purchase succeeds! Add to permanent items, deduct balance, and pack in travel bag!
    const updatedItems = [...items, item];
    const updatedBag = bagItems.includes(item.id) ? bagItems : [...bagItems, item.id];

    onUpdateWardrobe({
      ...wardrobe,
      items: updatedItems,
      bagItems: updatedBag,
      balance: balance - cost
    });

    setFeedback({ text: `Успешно куплено: ${item.name} (-${cost} ₽)`, type: "success" });
  };

  // --- LOCAL ACTIONS / WORK / CHORES ---
  const handlePerformTask = (taskType: "work" | "help_parents" | "ask_max") => {
    let reward = 0;
    let text = "";

    if (taskType === "work") {
      if (isDressCodeViolated) {
        setFeedback({ text: "Вы нарушили офисный дресс-код! Смените одежду на более скромную.", type: "error" });
        return;
      }
      reward = 2000;
      text = "Вы усердно поработали в офисе над годовыми отчетами и получили зарплату +2,000 ₽!";
      if (setGameClock && gameClock !== undefined) setGameClock(gameClock + 1);
    } else if (taskType === "help_parents") {
      if (isDressCodeViolated) {
        setFeedback({ text: "Родители шокированы вашей открытой одеждой! Наденьте закрытый наряд.", type: "error" });
        return;
      }
      reward = 1200;
      text = "Вы тепло помогли маме по дому и получили подарок +1,200 ₽ на карманные расходы!";
      if (setGameClock && gameClock !== undefined) setGameClock(gameClock + 1);
    } else if (taskType === "ask_max") {
      // Max provides support if suspicion is low
      reward = 1500;
      text = "Макс поцеловал вас и перевел 1,500 ₽ на карту: 'Купи себе что-нибудь стильное, любимая.'";
    }

    onUpdateWardrobe({
      ...wardrobe,
      balance: balance + reward
    });

    setFeedback({ text, type: "success" });
  };

  // Group items by slot
  const allGameItems = DEFAULT_CLOTHING_ITEMS;
  
  // Separate items physically present at current location
  const physicallyAvailableIds = locConfig.item_availability;
  const localShopItems = allGameItems.filter(i => physicallyAvailableIds.includes(i.id));

  // Determine lists of owned items filtered by slot
  const ownedTorsoOuter = items.filter(i => i.type === "torso_outerwear");
  const ownedTorsoUnder = items.filter(i => i.type === "torso_underwear");
  const ownedLowerOuter = items.filter(i => i.type === "lower_outerwear");
  const ownedLowerUnder = items.filter(i => i.type === "lower_underwear");
  const ownedAccessories = items.filter(i => i.type === "accessory");

  return (
    <div id="profile-view-container" className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-neutral-950 text-left relative">
      
      {/* Floating Action Banner */}
      {feedback && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl border text-xs font-bold shadow-2xl flex items-center gap-2 max-w-sm text-center animate-bounce ${
          feedback.type === "success" 
            ? "bg-emerald-950 border-emerald-500 text-emerald-400" 
            : "bg-rose-950 border-rose-500 text-rose-400"
        }`}>
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="hover:opacity-80"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="max-w-xl mx-auto space-y-5">
        
        {/* Title */}
        <div id="profile-title-section" className="space-y-1 text-left">
          <div className="flex items-center gap-2 text-pink-400">
            <User className="w-5 h-5" />
            <span className="font-bold uppercase tracking-wider text-xs">Личный кабинет Героини</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white">Параметры и Наряды</h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Вы вольны покупать одежду на локациях, настраивать смелость в вакууме и собирать чемодан. Одежда напрямую регулирует ИИ-диалоги.
          </p>
        </div>

        {/* --- GEOLOCATION & BUDGET HEADER BAR --- */}
        <div className={`bg-gradient-to-r ${locConfig.theme} border p-4 rounded-2xl flex flex-col xs:flex-row xs:items-center justify-between gap-3 shadow-lg`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${locConfig.color}`}>
              {selectedLocation === "apartment" && <Home className="w-5 h-5" />}
              {selectedLocation === "parent_home" && <Heart className="w-5 h-5" />}
              {selectedLocation === "office" && <Briefcase className="w-5 h-5" />}
              {selectedLocation === "clothing_store" && <ShoppingBag className="w-5 h-5" />}
              {selectedLocation === "beach_pool" && <Sun className="w-5 h-5" />}
              {selectedLocation === "gym" && <Dumbbell className="w-5 h-5" />}
              {selectedLocation === "garage" && <Wrench className="w-5 h-5" />}
              {selectedLocation === "staircase" && <Sliders className="w-5 h-5" />}
              {selectedLocation === "club" && <Sparkles className="w-5 h-5" />}
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded uppercase font-extrabold text-neutral-300 tracking-wider">Локация</span>
                <span className="text-xs font-black text-white">{locConfig.name}</span>
              </div>
              <p className="text-[10px] text-neutral-400 max-w-xs">{locConfig.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-neutral-950/60 border border-neutral-800 p-2.5 rounded-xl self-start xs:self-auto">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <div className="text-left">
              <span className="text-[8px] text-neutral-500 uppercase font-black block">Ваш кошелек</span>
              <span className="text-xs font-black text-emerald-400">{balance.toLocaleString()} ₽</span>
            </div>
          </div>
        </div>

        {/* --- DRESS CODE / SPECIALIZED ACTIONS PANEL --- */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3.5">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider block">⚡ Локальные Задачи и Ограничения</span>
            {locConfig.dress_code_max_exposure !== undefined ? (
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                isDressCodeViolated 
                  ? "bg-rose-950/45 border-rose-500 text-rose-400 animate-pulse" 
                  : "bg-emerald-950/45 border-emerald-500 text-emerald-400"
              }`}>
                Дресс-код: макс. {locConfig.dress_code_max_exposure}% открытости
              </span>
            ) : (
              <span className="text-[9px] bg-neutral-950 border border-neutral-800 text-neutral-500 px-2 py-0.5 rounded font-semibold">
                Без дресс-кода
              </span>
            )}
          </div>

          {/* Quick task actions */}
          <div className="grid grid-cols-1 gap-2.5">
            {selectedLocation === "office" && (
              <button
                onClick={() => handlePerformTask("work")}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-between border transition-all ${
                  isDressCodeViolated
                    ? "bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed"
                    : "bg-sky-600/10 border-sky-500/30 text-sky-400 hover:bg-sky-600/20 active:scale-[0.98] cursor-pointer"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-sky-400 animate-pulse" />
                  <span>Поработать над бизнес-отчетами (+2,000 ₽)</span>
                </div>
                <span className="text-[9px] bg-sky-950/80 text-sky-300 px-2 py-0.5 rounded">+1 час</span>
              </button>
            )}

            {selectedLocation === "parent_home" && (
              <button
                onClick={() => handlePerformTask("help_parents")}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-between border transition-all ${
                  isDressCodeViolated
                    ? "bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed"
                    : "bg-rose-600/10 border-rose-500/30 text-rose-400 hover:bg-rose-600/20 active:scale-[0.98] cursor-pointer"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-400" />
                  <span>Помочь маме навести порядок в доме (+1,200 ₽)</span>
                </div>
                <span className="text-[9px] bg-rose-950/80 text-rose-300 px-2 py-0.5 rounded">+1 час</span>
              </button>
            )}

            {selectedLocation === "apartment" && (
              <button
                onClick={() => handlePerformTask("ask_max")}
                className="w-full py-3 px-4 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/30 text-amber-400 rounded-xl font-bold text-xs flex items-center justify-between transition-all cursor-pointer active:scale-[0.98]"
              >
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-400" />
                  <span>Выпросить деньги у мужа Макса на шоппинг (+1,500 ₽)</span>
                </div>
                <span className="text-[9px] bg-amber-950/80 text-amber-300 px-2 py-0.5 rounded">В диалоге</span>
              </button>
            )}

            {selectedLocation !== "office" && selectedLocation !== "parent_home" && selectedLocation !== "apartment" && (
              <p className="text-[10px] text-neutral-500 text-center py-1">
                На этой локации нет доступных платных подработок. Заработайте деньги в Офисе или у родителей!
              </p>
            )}
          </div>
        </div>

        {/* --- THREE COMPONENT SHAME MODEL --- */}
        <div id="psychology-panel" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 shadow-xl text-left">
          <h3 className="font-bold text-xs text-neutral-200 uppercase tracking-wider flex items-center gap-2 border-b border-neutral-800 pb-3">
            <Sliders className="w-4 h-4 text-teal-400" />
            <span>⚙️ Психологическая модель (3 компонента)</span>
          </h3>

          <div className="space-y-4">
            
            {/* Corruption slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-semibold flex items-center gap-1">
                  🔥 Развратность (Corruption):
                </span>
                <span className="font-extrabold text-pink-400">{corruption}%</span>
              </div>
              <input 
                type="range"
                min="0"
                max="100"
                value={corruption}
                onChange={(e) => handleUpdateCorruption(parseInt(e.target.value))}
                className="w-full accent-pink-500 bg-neutral-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[9px] text-neutral-400 leading-normal">
                Растет медленно и почти необратимо. Задает "потолок" максимально доступной смелости нарядов и откровенных состояний.
              </p>
            </div>

            {/* Base Shame slider */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-300 font-semibold">
                  🛡️ Базовое стеснение (Base Shame):
                </span>
                <span className="font-extrabold text-teal-400">{baseShame}%</span>
              </div>
              <input 
                type="range"
                min="0"
                max="100"
                value={baseShame}
                onChange={(e) => handleUpdateBaseShame(parseInt(e.target.value))}
                className="w-full accent-teal-500 bg-neutral-800 h-1.5 rounded-lg cursor-pointer"
              />
              <p className="text-[9px] text-neutral-400 leading-normal">
                Порог стеснения ГГ в вакууме. Стартовая константа индивидуального темперамента.
              </p>
            </div>

            {/* Simulated context controls */}
            <div className="border-t border-neutral-800 pt-3 space-y-2.5">
              <span className="text-[9px] font-black text-neutral-500 uppercase tracking-wider block">
                🛠️ Тестировать симуляцию в моменте:
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[9px] text-neutral-400 uppercase tracking-wider">Локация симуляции:</label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full text-xs bg-neutral-950 border border-neutral-850 text-neutral-200 rounded-lg p-1.5 outline-none focus:border-pink-500 cursor-pointer"
                  >
                    {LOCATIONS.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.privacy_level === "private" ? "Приват" : loc.privacy_level === "strict" ? "Строго" : "Публично"})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-neutral-400 uppercase tracking-wider">Кто находится рядом:</label>
                  <select
                    value={selectedCharacter}
                    onChange={(e) => setSelectedCharacter(e.target.value)}
                    className="w-full text-xs bg-neutral-950 border border-neutral-850 text-neutral-200 rounded-lg p-1.5 outline-none focus:border-pink-500 cursor-pointer"
                  >
                    <option value="none">👥 Никого рядом</option>
                    <option value="max">❤️ Муж Макс (Интим +25)</option>
                    <option value="masha">💅 Подруга Маша (+20)</option>
                    <option value="artem">⚡️ Друг Артём (+15)</option>
                    <option value="sergey">👔 Коллега Сергей (+5)</option>
                    <option value="tolya">👁️ Сосед дядя Толя (+5)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Dynamic Outfit Reaction */}
            {selectedCharacter !== "none" && (
              <div className="bg-neutral-950 p-3.5 rounded-xl border border-pink-500/20 space-y-1.5 text-xs text-left">
                <span className="text-[10px] font-extrabold text-pink-400 uppercase tracking-wider block">
                  💬 Моментальная реакция:
                </span>
                {isReactionLoading ? (
                  <div className="flex items-center gap-2 text-neutral-400 py-1">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-pink-500" />
                    <span>Смотрит на тебя и оценивает изменения наряда...</span>
                  </div>
                ) : activeOutfitReaction ? (
                  <div className="text-neutral-200 bg-neutral-900/50 p-2.5 rounded-lg border border-neutral-850 italic leading-relaxed">
                    {activeOutfitReaction}
                  </div>
                ) : (
                  <p className="text-[10px] text-neutral-500 italic">
                    Измените наряд или расстегните одежду, чтобы увидеть бурную реакцию персонажа!
                  </p>
                )}
              </div>
            )}

            {/* Calculations outputs display */}
            <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800/80 space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-400">Фактическое стеснение (Current Shame):</span>
                <span className="font-extrabold text-teal-400">{currentShame}%</span>
              </div>
              <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-teal-500 h-full transition-all duration-300" 
                  style={{ width: `${currentShame}%` }}
                ></div>
              </div>

              <div className="flex justify-between items-center pt-1 border-t border-neutral-900/40">
                <span className="text-neutral-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  Свободный ресурс смелости:
                </span>
                <span className="font-black text-indigo-400">{currentCapability}%</span>
              </div>
              <p className="text-[9px] text-neutral-500 leading-normal">
                Рассчитывается как: <span className="font-bold text-neutral-400">(Развратность - Стеснение) = {currentCapability}%</span>. 
                Ваш текущий наряд и степень обнажения должны быть покрыты этим ресурсом!
              </p>
            </div>

          </div>
        </div>

        {/* --- DYNAMIC & POLISHED WARDROBE INTERFACE --- */}
        <div id="wardrobe-panel" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 shadow-xl text-left">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <h3 className="font-bold text-xs text-neutral-200 uppercase tracking-wider flex items-center gap-2">
              <Shirt className="w-4 h-4 text-pink-400" />
              <span>👗 Интерактивный Гардероб</span>
            </h3>
            <div className="flex items-center gap-1.5 bg-neutral-950/60 px-2.5 py-1 rounded-lg border border-neutral-800">
              <Eye className="w-3.5 h-3.5 text-pink-400" />
              <span className="text-[10px] font-bold text-neutral-300">Открытость: {exposures.overall}%</span>
            </div>
          </div>

          {/* Navigation categories/tabs inside Wardrobe Panel */}
          <div className="grid grid-cols-3 gap-1 bg-neutral-950 p-1 rounded-xl border border-neutral-850">
            <button
              onClick={() => setActiveTab("worn")}
              className={`py-2 text-[10px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeTab === "worn" 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40" 
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              👠 Надето на вас
            </button>
            <button
              onClick={() => setActiveTab("bag")}
              className={`py-2 text-[10px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer relative ${
                activeTab === "bag" 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40" 
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              🎒 Дорожная Сумка
              <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-neutral-900">
                {bagItems.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("shop")}
              className={`py-2 text-[10px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer relative ${
                activeTab === "shop" 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40" 
                  : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              🛍️ Бутик локации
              {localShopItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[8px] font-black px-1 h-4 rounded-full flex items-center justify-center border border-neutral-900">
                  {localShopItems.length}
                </span>
              )}
            </button>
          </div>

          {/* TAB 1: CURRENTLY WORN CLOTHES & LAYERS */}
          {activeTab === "worn" && (
            <div className="space-y-3 pt-1">
              
              {/* Alert if not at home */}
              {!hasWardrobeAccess && (
                <div className="bg-amber-950/20 border border-amber-900/30 p-3 rounded-xl flex items-start gap-2.5 text-[10px] text-amber-300">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Вы находитесь в <strong>{locConfig.name}</strong>. Прямой доступ к домашнему шкафу закрыт. Переодеться можно только в то, что упаковано в <strong>Дорожную Сумку</strong>!
                  </p>
                </div>
              )}

              {/* TORSO OUTERWEAR SLOT */}
              <div className="bg-neutral-950/50 p-3.5 rounded-xl border border-neutral-850 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[8px] text-neutral-500 uppercase tracking-wider block">Верхняя одежда (Torso Outerwear)</span>
                    <p className="text-xs font-black text-neutral-200 truncate">
                      {active.torso_outerwear ? active.torso_outerwear.name : "❌ Полностью обнажена"}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSelectSlot(activeSelectSlot === "torso_outerwear" ? null : "torso_outerwear")}
                    className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 px-3 py-1.5 rounded-lg text-indigo-400 font-bold transition-all shrink-0 cursor-pointer"
                  >
                    {activeSelectSlot === "torso_outerwear" ? "Закрыть" : "Сменить"}
                  </button>
                </div>

                {/* Adjuster state configs */}
                {active.torso_outerwear?.states && active.torso_outerwear.states.length > 0 && (
                  <div className="bg-neutral-950 p-2 rounded-lg border border-neutral-850 space-y-1">
                    <span className="text-[8px] text-indigo-300 font-bold uppercase block">Положение блейзера:</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {active.torso_outerwear.states.map(st => {
                        const isLocked = !canWearItemOrState(st.boldness_required, corruption, currentShame);
                        const isCurrent = active.torso_outerwear?.currentState === st.value;
                        return (
                          <button
                            key={st.value}
                            disabled={isLocked}
                            onClick={() => active.torso_outerwear && handleChangeItemState(active.torso_outerwear, st.value)}
                            className={`py-1.5 px-2 rounded-md text-[9px] font-bold border transition-all flex flex-col items-center justify-center relative cursor-pointer ${
                              isCurrent
                                ? "bg-pink-500/10 border-pink-500/40 text-pink-400 font-extrabold"
                                : isLocked
                                ? "bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed"
                                : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-850"
                            }`}
                          >
                            {isLocked && <Lock className="w-2.5 h-2.5 absolute top-1 right-1 text-neutral-600" />}
                            <span>{st.label}</span>
                            <span className="text-[7.5px] opacity-60">+{Math.round(st.exposure_modifier * 100)}% к обнажению</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* SELECTING LIST */}
                {activeSelectSlot === "torso_outerwear" && (
                  <div className="bg-neutral-950 border border-neutral-850 p-2 rounded-lg space-y-1.5 max-h-52 overflow-y-auto">
                    <button
                      onClick={() => handleEquipItem(null, "torso_outerwear")}
                      className="w-full flex items-center justify-between p-2 rounded-lg text-[10px] font-black text-rose-400 bg-rose-950/10 hover:bg-rose-950/20 border border-rose-900/10 transition-all cursor-pointer"
                    >
                      <span>🔥 Снять верхнюю одежду (Обнажиться)</span>
                      {!active.torso_outerwear && <Check className="w-3 h-3" />}
                    </button>
                    {(hasWardrobeAccess ? ownedTorsoOuter : ownedTorsoOuter.filter(i => bagItems.includes(i.id))).map(item => {
                      const isEquipped = active.torso_outerwear?.id === item.id;
                      const reqBoldness = getRequiredBoldness(item);
                      const isLocked = !canWearItem(item);
                      return (
                        <button
                          key={item.id}
                          disabled={isLocked}
                          onClick={() => handleEquipItem(item, "torso_outerwear")}
                          className={`w-full text-left p-2 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                            isEquipped
                              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-400"
                              : isLocked
                              ? "bg-neutral-950 border-neutral-900 opacity-40 cursor-not-allowed"
                              : "bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-850"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold">{item.name}</p>
                            <span className="text-[8px] text-neutral-500">Открытость: {item.base_exposure}%</span>
                          </div>
                          {isLocked ? (
                            <span className="text-[8px] text-rose-500 flex items-center gap-0.5 font-bold">
                              <Lock className="w-2.5 h-2.5" /> {reqBoldness}%
                            </span>
                          ) : isEquipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* TORSO UNDERWEAR SLOT */}
              <div className="bg-neutral-950/50 p-3.5 rounded-xl border border-neutral-850 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[8px] text-neutral-500 uppercase tracking-wider block">Нижнее белье / Бюстгальтер (Torso Underwear)</span>
                    <p className="text-xs font-black text-neutral-200 truncate">
                      {active.torso_underwear ? active.torso_underwear.name : "❌ Без бюстгальтера (Грудь голая)"}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSelectSlot(activeSelectSlot === "torso_underwear" ? null : "torso_underwear")}
                    className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 px-3 py-1.5 rounded-lg text-indigo-400 font-bold transition-all shrink-0 cursor-pointer"
                  >
                    {activeSelectSlot === "torso_underwear" ? "Закрыть" : "Сменить"}
                  </button>
                </div>

                {activeSelectSlot === "torso_underwear" && (
                  <div className="bg-neutral-950 border border-neutral-850 p-2 rounded-lg space-y-1.5 max-h-52 overflow-y-auto">
                    <button
                      onClick={() => handleEquipItem(null, "torso_underwear")}
                      className="w-full flex items-center justify-between p-2 rounded-lg text-[10px] font-black text-rose-400 bg-rose-950/10 hover:bg-rose-950/20 border border-rose-900/10 transition-all cursor-pointer"
                    >
                      <span>🔥 Ходить без белья (Обнаженная грудь)</span>
                      {!active.torso_underwear && <Check className="w-3 h-3" />}
                    </button>
                    {(hasWardrobeAccess ? ownedTorsoUnder : ownedTorsoUnder.filter(i => bagItems.includes(i.id))).map(item => {
                      const isEquipped = active.torso_underwear?.id === item.id;
                      const reqBoldness = getRequiredBoldness(item);
                      const isLocked = !canWearItem(item);
                      return (
                        <button
                          key={item.id}
                          disabled={isLocked}
                          onClick={() => handleEquipItem(item, "torso_underwear")}
                          className={`w-full text-left p-2 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                            isEquipped
                              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-400"
                              : isLocked
                              ? "bg-neutral-950 border-neutral-900 opacity-40 cursor-not-allowed"
                              : "bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-850"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold">{item.name}</p>
                            <span className="text-[8px] text-neutral-500">Открытость: {item.base_exposure}%</span>
                          </div>
                          {isLocked ? (
                            <span className="text-[8px] text-rose-500 flex items-center gap-0.5 font-bold">
                              <Lock className="w-2.5 h-2.5" /> {reqBoldness}%
                            </span>
                          ) : isEquipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* LOWER OUTERWEAR SLOT */}
              <div className="bg-neutral-950/50 p-3.5 rounded-xl border border-neutral-850 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[8px] text-neutral-500 uppercase tracking-wider block">Юбка / Брюки / Шорты (Lower Outerwear)</span>
                    <p className="text-xs font-black text-neutral-200 truncate">
                      {active.lower_outerwear ? active.lower_outerwear.name : "❌ Полностью обнажена"}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSelectSlot(activeSelectSlot === "lower_outerwear" ? null : "lower_outerwear")}
                    className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 px-3 py-1.5 rounded-lg text-indigo-400 font-bold transition-all shrink-0 cursor-pointer"
                  >
                    {activeSelectSlot === "lower_outerwear" ? "Закрыть" : "Сменить"}
                  </button>
                </div>

                {activeSelectSlot === "lower_outerwear" && (
                  <div className="bg-neutral-950 border border-neutral-850 p-2 rounded-lg space-y-1.5 max-h-52 overflow-y-auto">
                    <button
                      onClick={() => handleEquipItem(null, "lower_outerwear")}
                      className="w-full flex items-center justify-between p-2 rounded-lg text-[10px] font-black text-rose-400 bg-rose-950/10 hover:bg-rose-950/20 border border-rose-900/10 transition-all cursor-pointer"
                    >
                      <span>🔥 Снять юбку/брюки (Полностью без низа)</span>
                      {!active.lower_outerwear && <Check className="w-3 h-3" />}
                    </button>
                    {(hasWardrobeAccess ? ownedLowerOuter : ownedLowerOuter.filter(i => bagItems.includes(i.id))).map(item => {
                      const isEquipped = active.lower_outerwear?.id === item.id;
                      const reqBoldness = getRequiredBoldness(item);
                      const isLocked = !canWearItem(item);
                      return (
                        <button
                          key={item.id}
                          disabled={isLocked}
                          onClick={() => handleEquipItem(item, "lower_outerwear")}
                          className={`w-full text-left p-2 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                            isEquipped
                              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-400"
                              : isLocked
                              ? "bg-neutral-950 border-neutral-900 opacity-40 cursor-not-allowed"
                              : "bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-850"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold">{item.name}</p>
                            <span className="text-[8px] text-neutral-500">Открытость: {item.base_exposure}%</span>
                          </div>
                          {isLocked ? (
                            <span className="text-[8px] text-rose-500 flex items-center gap-0.5 font-bold">
                              <Lock className="w-2.5 h-2.5" /> {reqBoldness}%
                            </span>
                          ) : isEquipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* LOWER UNDERWEAR SLOT */}
              <div className="bg-neutral-950/50 p-3.5 rounded-xl border border-neutral-850 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[8px] text-neutral-500 uppercase tracking-wider block">Трусики / Плавки (Lower Underwear)</span>
                    <p className="text-xs font-black text-neutral-200 truncate">
                      {active.lower_underwear ? active.lower_underwear.name : "❌ Полностью без трусиков"}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSelectSlot(activeSelectSlot === "lower_underwear" ? null : "lower_underwear")}
                    className="text-[10px] bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 px-3 py-1.5 rounded-lg text-indigo-400 font-bold transition-all shrink-0 cursor-pointer"
                  >
                    {activeSelectSlot === "lower_underwear" ? "Закрыть" : "Сменить"}
                  </button>
                </div>

                {activeSelectSlot === "lower_underwear" && (
                  <div className="bg-neutral-950 border border-neutral-850 p-2 rounded-lg space-y-1.5 max-h-52 overflow-y-auto">
                    <button
                      onClick={() => handleEquipItem(null, "lower_underwear")}
                      className="w-full flex items-center justify-between p-2 rounded-lg text-[10px] font-black text-rose-400 bg-rose-950/10 hover:bg-rose-950/20 border border-rose-900/10 transition-all cursor-pointer"
                    >
                      <span>🔥 Идти без трусиков (Полная нагота снизу)</span>
                      {!active.lower_underwear && <Check className="w-3 h-3" />}
                    </button>
                    {(hasWardrobeAccess ? ownedLowerUnder : ownedLowerUnder.filter(i => bagItems.includes(i.id))).map(item => {
                      const isEquipped = active.lower_underwear?.id === item.id;
                      const reqBoldness = getRequiredBoldness(item);
                      const isLocked = !canWearItem(item);
                      return (
                        <button
                          key={item.id}
                          disabled={isLocked}
                          onClick={() => handleEquipItem(item, "lower_underwear")}
                          className={`w-full text-left p-2 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                            isEquipped
                              ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-400"
                              : isLocked
                              ? "bg-neutral-950 border-neutral-900 opacity-40 cursor-not-allowed"
                              : "bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-850"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold">{item.name}</p>
                            <span className="text-[8px] text-neutral-500">Открытость: {item.base_exposure}%</span>
                          </div>
                          {isLocked ? (
                            <span className="text-[8px] text-rose-500 flex items-center gap-0.5 font-bold">
                              <Lock className="w-2.5 h-2.5" /> {reqBoldness}%
                            </span>
                          ) : isEquipped && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ACCESSORIES GRID */}
              <div className="bg-neutral-950/50 p-3.5 rounded-xl border border-neutral-850 space-y-2">
                <span className="text-[8px] text-neutral-500 uppercase tracking-wider block">Аксессуары (Accessories)</span>
                <div className="grid grid-cols-2 gap-2">
                  {(hasWardrobeAccess ? ownedAccessories : ownedAccessories.filter(i => bagItems.includes(i.id))).map(item => {
                    const isEquipped = active.accessories.some(a => a.id === item.id);
                    const reqBoldness = getRequiredBoldness(item);
                    const isLocked = !isEquipped && !canWearItem(item);
                    return (
                      <button
                        key={item.id}
                        disabled={isLocked}
                        onClick={() => handleToggleAccessory(item)}
                        className={`p-2 rounded-xl border text-left flex flex-col gap-0.5 transition-all relative cursor-pointer ${
                          isEquipped
                            ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-300"
                            : isLocked
                            ? "bg-neutral-950 border-neutral-900 opacity-40 cursor-not-allowed"
                            : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-850"
                        }`}
                      >
                        {isLocked && <Lock className="w-2.5 h-2.5 absolute top-2 right-2 text-neutral-600" />}
                        <span className="text-[10px] font-extrabold leading-tight">{item.name}</span>
                        <div className="flex gap-1.5 mt-1">
                          {item.social_signal && (
                            <span className="text-[7px] bg-indigo-950/60 text-indigo-400 px-1 py-0.5 rounded uppercase font-bold">{item.social_signal}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: PACKING THE TRAVEL BAG */}
          {activeTab === "bag" && (
            <div className="space-y-3 pt-1">
              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                    <Backpack className="w-4 h-4 text-indigo-400" />
                    <span>Собрано: {bagItems.length} / 6 предметов</span>
                  </span>
                  {hasWardrobeAccess ? (
                    <span className="text-[8px] bg-emerald-950/45 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase">
                      Доступна перепаковка
                    </span>
                  ) : (
                    <span className="text-[8px] bg-rose-950/45 border border-rose-500/30 text-rose-400 px-2 py-0.5 rounded font-bold uppercase">
                      Шкаф дома (Закрыто)
                    </span>
                  )}
                </div>
                <p className="text-[9px] text-neutral-400 leading-normal">
                  Когда вы выезжаете в Офис, Спортзал или на Пляж, переодеться можно ТОЛЬКО в упакованные сюда вещи. Управляйте набором, находясь у себя в квартире или у родителей.
                </p>
              </div>

              {/* Owned items packing list */}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {items.length === 0 ? (
                  <p className="text-xs text-neutral-500 text-center py-4">У вас нет купленной одежды.</p>
                ) : (
                  items.map(item => {
                    const isInBag = bagItems.includes(item.id);
                    const isWorn = 
                      active.torso_outerwear?.id === item.id ||
                      active.torso_underwear?.id === item.id ||
                      active.lower_outerwear?.id === item.id ||
                      active.lower_underwear?.id === item.id ||
                      active.accessories.some(a => a.id === item.id);

                    return (
                      <div key={item.id} className="bg-neutral-950/50 p-2.5 rounded-xl border border-neutral-850 flex items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-neutral-200">{item.name}</span>
                            {isWorn && (
                              <span className="text-[7.5px] bg-pink-500/10 border border-pink-500/25 text-pink-400 px-1 py-0.5 rounded font-black uppercase">
                                Надето
                              </span>
                            )}
                          </div>
                          <span className="text-[8px] text-neutral-500">
                            Категория: {item.type} | Открытость: {item.base_exposure}%
                          </span>
                        </div>

                        {hasWardrobeAccess ? (
                          <button
                            onClick={() => handleToggleBagItem(item.id)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                              isInBag
                                ? "bg-indigo-950 border-indigo-500/40 text-indigo-400 hover:bg-indigo-900/40"
                                : "bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800"
                            }`}
                          >
                            {isInBag ? "🎒 В сумке" : "➕ Взять с собой"}
                          </button>
                        ) : (
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg ${
                            isInBag 
                              ? "bg-indigo-950/50 text-indigo-400 border border-indigo-950" 
                              : "bg-neutral-950 text-neutral-600 border border-neutral-900"
                          }`}>
                            {isInBag ? "🎒 Везёте с собой" : "🏠 Оставлено дома"}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 3: LOCATION-BASED STORE / BOUTIQUE */}
          {activeTab === "shop" && (
            <div className="space-y-3 pt-1">
              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-emerald-400" />
                    <span>Доступные товары здесь: {localShopItems.length}</span>
                  </span>
                  <span className="text-[8px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-2 py-0.5 rounded font-bold uppercase">
                    Витрина локации
                  </span>
                </div>
                <p className="text-[9px] text-neutral-400 leading-normal">
                  В каждой локации представлен свой набор доступной одежды (дресс-код, специализированная форма, спортивная экипировка). В <strong>Магазине одежды</strong> открыт весь ассортимент!
                </p>
              </div>

              {/* Items for purchase in local list */}
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {localShopItems.length === 0 ? (
                  <p className="text-xs text-neutral-500 text-center py-6">В данной локации нет вещей на продажу. Посетите «Магазин одежды» для широкого выбора!</p>
                ) : (
                  localShopItems.map(item => {
                    const ownsItem = items.some(i => i.id === item.id);
                    const cost = item.price || 1500;
                    return (
                      <div key={item.id} className="bg-neutral-950/50 p-3 rounded-xl border border-neutral-850 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-0.5 text-left">
                          <p className="text-xs font-black text-neutral-200 truncate">{item.name}</p>
                          <p className="text-[9px] text-neutral-400 leading-normal line-clamp-1">{item.description}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            <span className="text-[7.5px] bg-neutral-900 border border-neutral-800 text-neutral-400 px-1 rounded uppercase font-bold">открытость: {item.base_exposure}%</span>
                            <span className="text-[7.5px] bg-neutral-900 border border-neutral-800 text-indigo-400 px-1 rounded uppercase font-semibold">#{item.type}</span>
                          </div>
                        </div>

                        {ownsItem ? (
                          <div className="flex items-center gap-1 bg-indigo-500/5 border border-indigo-500/10 text-indigo-400 text-[10px] font-bold px-3 py-1.5 rounded-lg shrink-0">
                            <Check className="w-3.5 h-3.5" />
                            <span>Куплено</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleBuyItem(item)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] px-3.5 py-2 rounded-lg transition-all shrink-0 active:scale-[0.98] flex items-center gap-1 cursor-pointer shadow-md shadow-emerald-950/30"
                          >
                            <span>Купить</span>
                            <span className="bg-emerald-700 text-white text-[8px] px-1 py-0.5 rounded font-black">{cost} ₽</span>
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>

        {/* --- MAIN PROFILE INFO CARD --- */}
        <div id="profile-main-card" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 shadow-xl relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-48 h-48 rounded-full bg-indigo-600/10 blur-3xl pointer-events-none"></div>
          
          <div className="flex items-start gap-4">
            {userProfile.photo ? (
              <img 
                src={userProfile.photo} 
                alt={userProfile.name} 
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover border border-neutral-700/60 shadow-inner"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-lg text-white shadow-md shadow-indigo-950/30">
                {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : "Г"}
              </div>
            )}
            
            <div className="space-y-1 text-left min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-neutral-100 truncate">{userProfile.name}</h3>
                <span className="bg-indigo-500/10 text-indigo-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-indigo-500/10">{userProfile.age} лет</span>
              </div>
              <p className="text-xs text-neutral-400 font-semibold">{userProfile.gender}</p>
            </div>
          </div>

          <div className="border-t border-neutral-800/80 pt-4 space-y-3.5 text-left text-xs">
            <div>
              <span className="font-bold text-[9px] text-neutral-500 uppercase tracking-wider block mb-1">🎭 Черты характера:</span>
              <div className="flex flex-wrap gap-1">
                {(userProfile.traits || "").split(",").filter(Boolean).map((trait, idx) => (
                  <span key={idx} className="bg-neutral-950 border border-neutral-800 text-neutral-300 px-2.5 py-1 rounded-lg text-[10px] font-medium">
                    ✨ {trait.trim()}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="font-bold text-[9px] text-neutral-500 uppercase tracking-wider block mb-1">📖 Короткая Биография:</span>
              <p className="text-neutral-300 leading-relaxed bg-neutral-950/50 p-2.5 border border-neutral-800/30 rounded-xl">
                {userProfile.bio}
              </p>
            </div>
          </div>
        </div>

        {/* --- PHYSICAL APPEARANCE PARAMETERS --- */}
        <div id="profile-appearance-card" className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 shadow-xl text-left">
          <h3 className="font-bold text-xs text-neutral-200 uppercase tracking-wider flex items-center gap-1.5 border-b border-neutral-800 pb-2">
            <span>🍓 Параметры Внешности:</span>
          </h3>

          <div className="bg-gradient-to-r from-rose-950/20 to-indigo-950/20 border border-rose-500/10 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>🔥</span> Уровень Привлекательности ГГ
              </span>
              <span className="text-sm font-extrabold text-rose-400">{userProfile.attractiveness ?? 80}%</span>
            </div>
            <div className="w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-800">
              <div 
                className="bg-gradient-to-r from-rose-500 to-indigo-500 h-full transition-all duration-300" 
                style={{ width: `${userProfile.attractiveness ?? 80}%` }}
              ></div>
            </div>
            <p className="text-[10px] text-neutral-400 leading-normal">
              Барометр красоты вашей героини. Высокий балл вызывает у мужских персонажей непреодолимое вожделение, а муж Макс безумно ревнует.
            </p>
          </div>

          <div className="grid grid-cols-2 xs:grid-cols-3 gap-2.5 text-center">
            {userProfile.appearance?.face && (
              <div className="bg-neutral-950 border border-neutral-800/60 p-2.5 rounded-xl">
                <span className="text-[9px] text-neutral-500 uppercase font-semibold block">Лицо</span>
                <span className="text-xs font-bold text-neutral-200">{userProfile.appearance.face}</span>
              </div>
            )}
            {userProfile.appearance?.chest && (
              <div className="bg-neutral-950 border border-neutral-800/60 p-2.5 rounded-xl">
                <span className="text-[9px] text-neutral-500 uppercase font-semibold block">Грудь</span>
                <span className="text-xs font-bold text-neutral-200">{userProfile.appearance.chest}</span>
              </div>
            )}
            {userProfile.appearance?.waist && (
              <div className="bg-neutral-950 border border-neutral-800/60 p-2.5 rounded-xl">
                <span className="text-[9px] text-neutral-500 uppercase font-semibold block">Талия</span>
                <span className="text-xs font-bold text-neutral-200">{userProfile.appearance.waist}</span>
              </div>
            )}
            {userProfile.appearance?.hips && (
              <div className="bg-neutral-950 border border-neutral-800/60 p-2.5 rounded-xl">
                <span className="text-[9px] text-neutral-500 uppercase font-semibold block">Бёдра</span>
                <span className="text-xs font-bold text-neutral-200">{userProfile.appearance.hips}</span>
              </div>
            )}
            {userProfile.appearance?.intimate && (
              <div className="bg-neutral-950 border border-neutral-800/60 p-2.5 rounded-xl">
                <span className="text-[9px] text-neutral-500 uppercase font-semibold block">Интим. зоны</span>
                <span className="text-xs font-bold text-neutral-200">{userProfile.appearance.intimate}</span>
              </div>
            )}
            {userProfile.appearance?.legs && (
              <div className="bg-neutral-950 border border-neutral-800/60 p-2.5 rounded-xl">
                <span className="text-[9px] text-neutral-500 uppercase font-semibold block">Ноги</span>
                <span className="text-xs font-bold text-neutral-200">{userProfile.appearance.legs}</span>
              </div>
            )}
          </div>

          <button
            id="open-edit-profile-button"
            onClick={openEditProfile}
            className="w-full mt-2 py-3 bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 rounded-xl text-indigo-400 font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98]"
          >
            <span>📝 Редактировать анкету и фото</span>
          </button>
        </div>

        {/* AI Detailed Analysis section on mobile profile */}
        {(profileDetailedAnalysis || profileImageSceneDescription || profilePlotContext) && (
          <div id="ai-analysis-card" className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-4 text-left">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-neutral-800 pb-2">
              <span>🔮 Углубленный ИИ-Анализ Внешности:</span>
            </span>
            
            <div className="space-y-3">
              {profileDetailedAnalysis && (
                <div className="bg-indigo-950/20 border border-indigo-900/30 p-3.5 rounded-xl space-y-1">
                  <span className="font-bold text-[9px] text-indigo-300 uppercase tracking-wider block">🎨 Психофизический Анализ:</span>
                  <p className="text-neutral-300 text-[11px] leading-relaxed whitespace-pre-wrap">{profileDetailedAnalysis}</p>
                </div>
              )}

              {profileImageSceneDescription && (
                <div className="bg-purple-950/20 border border-purple-900/30 p-3.5 rounded-xl space-y-1">
                  <span className="font-bold text-[9px] text-purple-300 uppercase tracking-wider block">📸 Описание сцены & одежды на фото:</span>
                  <p className="text-neutral-300 text-[11px] leading-relaxed whitespace-pre-wrap">{profileImageSceneDescription}</p>
                </div>
              )}

              {profilePlotContext && (
                <div className="bg-rose-950/20 border border-rose-900/30 p-3.5 rounded-xl space-y-1">
                  <span className="font-bold text-[9px] text-rose-300 uppercase tracking-wider block">📖 Влияние на сюжетные арки ИИ:</span>
                  <p className="text-neutral-300 text-[11px] leading-relaxed whitespace-pre-wrap">{profilePlotContext}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DANGER ZONE */}
        <div id="danger-zone-card" className="bg-red-950/20 border border-red-900/50 rounded-2xl p-5 space-y-4 text-left shadow-xl">
          <div className="flex items-center gap-2 text-red-400 border-b border-red-900/30 pb-2">
            <AlertTriangle className="w-5 h-5 animate-pulse text-red-500" />
            <span className="font-extrabold uppercase tracking-wider text-xs text-red-400">Опасная зона</span>
          </div>

          <p className="text-[11px] text-neutral-300 leading-relaxed">
            Вы можете стереть текущую игру и начать заново. Это безвозвратно сотрет все ваши переписки, сюжетные арки и гардероб.
          </p>

          <button
            id="reset-game-button"
            onClick={handleResetData}
            className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold text-xs sm:text-sm tracking-wide transition-all duration-150 cursor-pointer shadow-lg flex items-center justify-center gap-2.5 active:scale-[0.98]"
          >
            <RefreshCw className="w-4 h-4" />
            <span>НАЧАТЬ ВСЁ СНАЧАЛА</span>
          </button>
        </div>

      </div>
    </div>
  );
};
