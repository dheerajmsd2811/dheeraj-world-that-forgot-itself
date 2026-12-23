export const STORY_SAVE_VERSION = 1;
export const STORY_SAVE_KEY = "dheeraj_world_state_v1";

export interface ObserverMessageRecord {
  id: string;
  chapter: number;
  scene: string;
  text: string;
  timestamp: number;
}

export interface StoryState {
  version: number;
  storyStarted: boolean;
  currentChapter: number;
  currentScene: string;
  storyCompleted: boolean;

  discoveredLocations: string[];
  collectedFragments: string[];
  completedChallenges: string[];
  discoveredObjects: string[];

  openedProjects: string[];
  visitedExperienceStations: string[];
  visitedLearningChambers: string[];
  discoveredArticles: string[];
  exploredSkillMirrors: string[];
  viewedAboutMirror: boolean;

  worldRestoration: {
    reflectionWorld: boolean;
    creationWorld: boolean;
    timelineWorld: boolean;
    knowledgeWorld: boolean;
    silentWorld: boolean;
    memoryVault: boolean;
    finalReality: boolean;
  };

  observerMessages: ObserverMessageRecord[];
  observerRevealed: boolean;
  contactSubmissionState: string;
}

export function createInitialStoryState(): StoryState {
  return {
    version: STORY_SAVE_VERSION,
    storyStarted: false,
    currentChapter: 0,
    currentScene: "blackout",
    storyCompleted: false,

    discoveredLocations: ["reality-zero"],
    collectedFragments: [],
    completedChallenges: [],
    discoveredObjects: [],

    openedProjects: [],
    visitedExperienceStations: [],
    visitedLearningChambers: [],
    discoveredArticles: [],
    exploredSkillMirrors: [],
    viewedAboutMirror: false,

    worldRestoration: {
      reflectionWorld: false,
      creationWorld: false,
      timelineWorld: false,
      knowledgeWorld: false,
      silentWorld: false,
      memoryVault: false,
      finalReality: false,
    },

    observerMessages: [],
    observerRevealed: false,
    contactSubmissionState: "idle",
  };
}

export function loadStoryState(): StoryState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORY_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoryState>;
    if (!parsed || parsed.version !== STORY_SAVE_VERSION) return null;
    const base = createInitialStoryState();
    return {
      ...base,
      ...parsed,
      worldRestoration: {
        ...base.worldRestoration,
        ...(parsed.worldRestoration ?? {}),
      },
      discoveredLocations: Array.isArray(parsed.discoveredLocations)
        ? parsed.discoveredLocations
        : base.discoveredLocations,
      collectedFragments: Array.isArray(parsed.collectedFragments)
        ? parsed.collectedFragments
        : base.collectedFragments,
      observerMessages: Array.isArray(parsed.observerMessages)
        ? parsed.observerMessages
        : base.observerMessages,
      exploredSkillMirrors: Array.isArray(parsed.exploredSkillMirrors)
        ? parsed.exploredSkillMirrors
        : base.exploredSkillMirrors,
    };
  } catch {
    return null;
  }
}

export function saveStoryState(state: StoryState): void {
  if (typeof window === "undefined") return;
  try {
    // Strip transient submission state so nothing contact-related persists
    const clean: StoryState = {
      ...state,
      version: STORY_SAVE_VERSION,
      contactSubmissionState: "idle",
    };
    window.localStorage.setItem(STORY_SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota or private-mode errors silently
  }
}

export function clearStoryState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORY_SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function addUnique(list: string[], value: string): string[] {
  return list.includes(value) ? list : [...list, value];
}
