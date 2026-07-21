import { UserProfile, Character, GroupChat, Message, SharedFact, StoryLog, GossipLog } from "../types";
import { CHARACTERS } from "../characters";
import { RoleplayStoreState } from "../hooks/usePersistentStore";

export function migrateLegacyStore(): RoleplayStoreState {
  let profile: UserProfile | null = null;
  try {
    const saved = localStorage.getItem("roleplay_user_profile_v2");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed) {
        parsed.gender = "Женский";
        profile = parsed;
      }
    }
  } catch (e) {
    console.error("Error parsing fallback user profile", e);
  }

  let chars: Character[] = [];
  try {
    const profileSaved = localStorage.getItem("roleplay_user_profile_v2");
    const profileObj = profileSaved ? JSON.parse(profileSaved) : null;
    const hasPhoto = !!profileObj?.photo;

    const adjustLustForNoPhoto = (charsList: Character[]) => {
      if (!hasPhoto) {
        const attr = profileObj?.attractiveness ?? 80;
        return charsList.map((c) => {
          const isRelative = ["mother", "father", "brother", "grandfather"].includes(c.id);
          if (isRelative) {
            return {
              ...c,
              scales: c.scales
                ? { ...c.scales, lust: 0 }
                : { trust: 50, love: 0, lust: 0, anger: 0 },
            };
          }
          let baseLust = 0;
          if (c.id === "max") baseLust = Math.round(attr * 0.95);
          else if (c.id === "artem") baseLust = Math.round(attr * 0.8);
          else if (c.id === "masha") baseLust = Math.round(attr * 0.4);
          else if (c.id === "colleague") baseLust = Math.round(attr * 0.85);
          else if (c.id === "neighbor") baseLust = Math.round(attr * 0.25);
          else if (c.id === "semenych") baseLust = Math.round(attr * 0.15);
          else if (c.id === "mihalych") baseLust = Math.round(attr * 0.05);

          return {
            ...c,
            scales: c.scales
              ? { ...c.scales, lust: baseLust }
              : { trust: 50, love: 0, lust: baseLust, anger: 0 },
          };
        });
      }
      return charsList;
    };

    const saved = localStorage.getItem("roleplay_characters_v2");
    if (saved) {
      const parsed = JSON.parse(saved) as Character[];
      const parsedIds = parsed.map((c) => c.id);
      const missingDefaults = CHARACTERS.filter((c) => !parsedIds.includes(c.id));
      const updatedParsed = parsed.map((c) => {
        const matchedDefault = CHARACTERS.find((dc) => dc.id === c.id);
        const baseChar = matchedDefault ? { ...matchedDefault, ...c } : c;
        return {
          ...baseChar,
          sexCount: baseChar.sexCount ?? 0,
          ejaculatedVagina: baseChar.ejaculatedVagina ?? 0,
          ejaculatedAnus: baseChar.ejaculatedAnus ?? 0,
          ejaculatedMouth: baseChar.ejaculatedMouth ?? 0,
        };
      });

      const merged =
        missingDefaults.length > 0 ? [...missingDefaults, ...updatedParsed] : updatedParsed;
      chars = adjustLustForNoPhoto(merged).map((c) => ({
        ...c,
        sexCount: c.sexCount ?? 0,
        ejaculatedVagina: c.ejaculatedVagina ?? 0,
        ejaculatedAnus: c.ejaculatedAnus ?? 0,
        ejaculatedMouth: c.ejaculatedMouth ?? 0,
      }));
    } else {
      chars = adjustLustForNoPhoto(CHARACTERS).map((c) => ({
        ...c,
        sexCount: c.sexCount ?? 0,
        ejaculatedVagina: c.ejaculatedVagina ?? 0,
        ejaculatedAnus: c.ejaculatedAnus ?? 0,
        ejaculatedMouth: c.ejaculatedMouth ?? 0,
      }));
    }
  } catch (e) {
    chars = CHARACTERS.map((c) => ({
      ...c,
      sexCount: c.sexCount ?? 0,
      ejaculatedVagina: c.ejaculatedVagina ?? 0,
      ejaculatedAnus: c.ejaculatedAnus ?? 0,
      ejaculatedMouth: c.ejaculatedMouth ?? 0,
    }));
  }

  let groups: GroupChat[] = [];
  try {
    const saved = localStorage.getItem("roleplay_group_chats_v2");
    groups = saved ? JSON.parse(saved) : [];
  } catch (e) {}

  let selChatId = "max";
  try {
    const saved = localStorage.getItem("roleplay_selected_chat_id_v2");
    if (saved) selChatId = saved;
  } catch (e) {}

  let msgs: Record<string, Message[]> = {};
  try {
    const saved = localStorage.getItem("roleplay_messages_v2");
    msgs = saved ? JSON.parse(saved) : {};
  } catch (e) {}

  let mode: "standard" | "high_thinking" | "low_latency" = "standard";
  try {
    const saved = localStorage.getItem("roleplay_ai_mode_v2");
    if (saved === "standard" || saved === "high_thinking" || saved === "low_latency") {
      mode = saved;
    }
  } catch (e) {}

  let loc = "apartment";
  try {
    const saved = localStorage.getItem("roleplay_location_v2");
    if (saved) loc = saved;
  } catch (e) {}

  let clockVal = 12;
  try {
    const saved = localStorage.getItem("roleplay_clock_v2");
    if (saved) clockVal = Number(saved);
  } catch (e) {}

  let suspVal = 0;
  try {
    const saved = localStorage.getItem("roleplay_suspicion_v2");
    if (saved) suspVal = Number(saved);
  } catch (e) {}

  let facts: SharedFact[] = [];
  try {
    const saved = localStorage.getItem("roleplay_shared_facts_v2");
    facts = saved ? JSON.parse(saved) : [];
  } catch (e) {}

  let story: StoryLog | null = null;
  try {
    const saved = localStorage.getItem("roleplay_story_log_v2");
    story = saved ? JSON.parse(saved) : null;
  } catch (e) {}

  let modes: Record<string, "chat" | "call" | "live"> = {};
  try {
    const saved = localStorage.getItem("roleplay_chat_modes_v2");
    modes = saved ? JSON.parse(saved) : {};
  } catch (e) {}

  let rumors: GossipLog[] = [];
  try {
    const saved = localStorage.getItem("roleplay_rumor_logs_v2");
    rumors = saved ? JSON.parse(saved) : [];
  } catch (e) {}

  return {
    userProfile: profile,
    characters: chars,
    groupChats: groups,
    selectedChatId: selChatId,
    messages: msgs,
    aiMode: mode,
    currentLocation: loc,
    gameClock: clockVal,
    maxSuspicion: suspVal,
    sharedFacts: facts,
    storyLog: story,
    chatModes: modes,
    rumorLogs: rumors,
  };
}
