import { SharedFact, Character, GossipLog } from "../types";

// Individual gossip connections and communication channels matrix
export const GOSSIP_CONNECTIONS: Record<string, { targetId: string; baseChance: number }[]> = {
  max: [
    { targetId: "artem", baseChance: 0.02 },
    { targetId: "masha", baseChance: 0.01 },
    { targetId: "sergey", baseChance: 0.01 },
    { targetId: "neighbor", baseChance: 0.01 },
    { targetId: "mother", baseChance: 0.02 },
    { targetId: "father", baseChance: 0.01 },
    { targetId: "brother", baseChance: 0.01 }
  ],
  masha: [
    { targetId: "artem", baseChance: 0.02 },
    { targetId: "max", baseChance: 0.01 },
    { targetId: "sergey", baseChance: 0.01 },
    { targetId: "semenych", baseChance: 0.02 },
    { targetId: "neighbor", baseChance: 0.01 }
  ],
  artem: [
    { targetId: "max", baseChance: 0.02 },
    { targetId: "masha", baseChance: 0.02 },
    { targetId: "brother", baseChance: 0.01 },
    { targetId: "semenych", baseChance: 0.01 }
  ],
  semenych: [
    { targetId: "mihalych", baseChance: 0.03 },
    { targetId: "neighbor", baseChance: 0.02 },
    { targetId: "masha", baseChance: 0.01 },
    { targetId: "artem", baseChance: 0.01 },
    { targetId: "max", baseChance: 0.01 }
  ],
  mihalych: [
    { targetId: "semenych", baseChance: 0.03 },
    { targetId: "neighbor", baseChance: 0.01 }
  ],
  neighbor: [
    { targetId: "semenych", baseChance: 0.01 },
    { targetId: "mihalych", baseChance: 0.01 },
    { targetId: "max", baseChance: 0.01 },
    { targetId: "masha", baseChance: 0.01 }
  ],
  sergey: [
    { targetId: "max", baseChance: 0.01 },
    { targetId: "masha", baseChance: 0.01 }
  ],
  mother: [
    { targetId: "max", baseChance: 0.01 },
    { targetId: "grandfather", baseChance: 0.02 },
    { targetId: "father", baseChance: 0.02 },
    { targetId: "brother", baseChance: 0.02 }
  ],
  father: [
    { targetId: "mother", baseChance: 0.02 },
    { targetId: "brother", baseChance: 0.01 },
    { targetId: "grandfather", baseChance: 0.01 },
    { targetId: "max", baseChance: 0.01 }
  ],
  brother: [
    { targetId: "artem", baseChance: 0.01 },
    { targetId: "mother", baseChance: 0.02 },
    { targetId: "father", baseChance: 0.01 },
    { targetId: "max", baseChance: 0.01 }
  ],
  grandfather: [
    { targetId: "mother", baseChance: 0.02 },
    { targetId: "father", baseChance: 0.01 }
  ]
};

// Standalone helper for rumor propagation based on individual relationships
export const propagateRumors = (facts: SharedFact[], charactersList: Character[]): { updatedFacts: SharedFact[]; newLogs: GossipLog[] } => {
  const newLogs: GossipLog[] = [];
  
  const updatedFacts = facts.map(fact => {
    // Ensure knownBy exists, initialized with source character or empty array
    const currentKnown = fact.knownBy ? [...fact.knownBy] : [];
    if (fact.sourceCharacterId && fact.sourceCharacterId !== "storyteller" && fact.sourceCharacterId !== "user" && !currentKnown.includes(fact.sourceCharacterId)) {
      currentKnown.push(fact.sourceCharacterId);
    }
    const knownBy = Array.from(new Set(currentKnown)).filter(id => id && id !== "storyteller" && id !== "user");

    let changed = true;
    let round = 0;
    // Spread the rumor through individual relationships in 1 round of gossip
    while (changed && round < 1) {
      changed = false;
      
      charactersList.forEach(char => {
        if (knownBy.includes(char.id)) return; // already knows it

        // Find characters who currently know this fact and are connected individually to char
        const knowers = charactersList.filter(c => knownBy.includes(c.id) && c.id !== char.id);
        
        for (const knower of knowers) {
          // Find if there is an individual connection between knower and char (either direction)
          const connFromHearer = (GOSSIP_CONNECTIONS[char.id] || []).find(c => c.targetId === knower.id);
          const connFromKnower = (GOSSIP_CONNECTIONS[knower.id] || []).find(c => c.targetId === char.id);

          if (connFromHearer || connFromKnower) {
            const baseChance = connFromKnower?.baseChance || connFromHearer?.baseChance || 0.01;
            let chance = baseChance;

            // Gossip queens / bards boost spreading very lightly
            if (knower.id === "masha" || knower.id === "semenych") chance += 0.005;
            if (char.id === "masha" || char.id === "semenych") chance += 0.005;

            // High Lust makes them speak slightly more about physical intimacy
            const lust = knower.scales?.lust || 50;
            if (lust > 80) chance += 0.005;

            // Reduce rumor spread chance by 99% overall for ultra-discreet affair gameplay
            chance = chance * 0.01;

            if (Math.random() < chance) {
              knownBy.push(char.id);
              newLogs.push({
                id: `gossip-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                factText: fact.text,
                fromName: knower.name,
                toName: char.name
              });
              changed = true;
              break; // learned from this knower, stop checking other knowers for this character
            }
          }
        }
      });
      round++;
    }

    return {
      ...fact,
      knownBy
    };
  });

  return {
    updatedFacts,
    newLogs
  };
};
