"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map,
  Gem,
  Eye,
  Volume2,
  VolumeX,
  Briefcase,
  ArrowRight,
  Sparkles,
  RotateCcw,
  ExternalLink,
  X,
  MessageSquareText,
} from "lucide-react";
import { ChapterIndex, ExperienceEngine } from "@/lib/engine/experienceEngine";
import { ReflectionFacetId } from "@/lib/engine/reflectionWorld";
import {
  StoryState,
  createInitialStoryState,
  loadStoryState,
  saveStoryState,
  clearStoryState,
  addUnique,
} from "@/lib/story/storyState";
import { CHAPTERS, FRAGMENTS } from "@/data/story";
import { PROFILE } from "@/data/profile";
import { SKILL_CATEGORIES } from "@/data/skills";
import { PROJECTS, ProjectItem } from "@/data/projects";
import { EXPERIENCE, EDUCATION, TESTIMONIALS, ExperienceItem } from "@/data/experience";
import { ARTICLES, ArticleItem } from "@/data/articles";
import { soundEngine } from "@/lib/audio/soundEngine";
import {
  RealityMapModal,
  FragmentInventoryModal,
  ObserverLogModal,
} from "@/components/navigation/UniverseOverlays";
import { ReflectionPanel } from "@/components/portfolio/ReflectionPanel";
import { QuickAccessDrawer } from "@/components/portfolio/QuickAccessDrawer";
import { ObserversGuideModal } from "@/components/portfolio/ObserversGuide";
import { ContactForm } from "@/components/portfolio/ContactForm";

const OBJECT_NOTES: Record<string, string> = {
  lamp: "Warm tungsten light — the only thing still obeying physics inside Reality Zero.",
  clock: "Its hands unwind backwards. Time is slipping in this chamber.",
  water: "Suspended mid-air without gravity. Every tremor outside vibrates the droplets.",
  window: "Beyond the glass, upside-down peaks float beneath an unreachable ocean.",
};

const PILLAR_CONTENT = {
  communication: {
    title: "Communication",
    body: "Clear requirements, responsive milestones, and structured handoffs keep stakeholders aligned from wireframe through launch across India, Australia, and the UAE.",
  },
  "problem-solving": {
    title: "Problem-Solving",
    body: "Turning complex business requirements — bilingual multi-currency catalogs, custom Elementor systems, mobile layout regressions — into calm, dependable web engineering.",
  },
  collaboration: {
    title: "Collaboration",
    body: "Built across agency and product teams (Bova Technologies, Shopamarketing, Buzzzcraft, Brandshark) alongside designers, founders, and content teams.",
  },
};

export function ExperienceShell() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ExperienceEngine | null>(null);

  const [loadPct, setLoadPct] = useState(0);
  const [loadLabel, setLoadLabel] = useState("Booting experience");
  const [ready, setReady] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const [storyState, setStoryState] = useState<StoryState>(() => createInitialStoryState());
  const [hasSavedResume, setHasSavedResume] = useState(false);
  const [activeChapter, setActiveChapter] = useState<ChapterIndex>(0);
  const [activeScene, setActiveScene] = useState<string>("blackout");
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Active in-world detail panels
  const [selectedFacet, setSelectedFacet] = useState<ReflectionFacetId | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedExp, setSelectedExp] = useState<ExperienceItem | null>(null);
  const [selectedEdu, setSelectedEdu] = useState<"bsc" | "cert-slot" | null>(null);
  const [selectedPillar, setSelectedPillar] = useState<keyof typeof PILLAR_CONTENT | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  // Observer sequence step in CH.07
  const [placedCores, setPlacedCores] = useState(0);

  // Global overlays
  const [mapOpen, setMapOpen] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [obsOpen, setObsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [qaOpen, setQaOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.55);

  const persistUpdate = useCallback((updater: (prev: StoryState) => StoryState) => {
    setStoryState((prev) => {
      const next = updater(prev);
      saveStoryState(next);
      return next;
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3600);
  }, []);

  const recordObserverMessage = useCallback(
    (id: string, chapter: number, scene: string, text: string) => {
      persistUpdate((prev) => ({
        ...prev,
        observerMessages: prev.observerMessages.some((m) => m.id === id)
          ? prev.observerMessages
          : [...prev.observerMessages, { id, chapter, scene, text, timestamp: Date.now() }],
      }));
    },
    [persistUpdate]
  );

  useEffect(() => {
    if (!mountRef.current) return;
    const saved = loadStoryState();
    const initialReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (saved && saved.storyStarted) {
      setStoryState(saved);
      setHasSavedResume(true);
      setPlacedCores(saved.collectedFragments.length);
    }

    const engine = new ExperienceEngine(
      mountRef.current,
      {
        onLoadProgress: (pct, label) => {
          setLoadPct(pct);
          setLoadLabel(label);
        },
        onReady: () => setReady(true),
        onContextLost: () => setWebglError(true),
        onSceneAutoChange: (ch, scene) => {
          setActiveChapter(ch);
          setActiveScene(scene);
          persistUpdate((prev) => {
            const locMap: Record<ChapterIndex, string> = {
              0: "reality-zero",
              1: "reflection-world",
              2: "creation-world",
              3: "timeline-world",
              4: "knowledge-world",
              5: "silent-world",
              6: "memory-vault",
              7: "observer-world",
              8: "reconstruction-world",
            };
            const next: StoryState = {
              ...prev,
              storyStarted: scene !== "blackout" ? true : prev.storyStarted,
              currentChapter: ch,
              currentScene: scene,
              discoveredLocations: addUnique(prev.discoveredLocations, locMap[ch]),
            };
            if (ch === 1 && scene === "assembled") {
              next.collectedFragments = addUnique(next.collectedFragments, "identity");
              next.worldRestoration = { ...next.worldRestoration, reflectionWorld: true };
            }
            if (ch === 2 && scene === "restored") {
              next.collectedFragments = addUnique(next.collectedFragments, "creation");
              next.worldRestoration = { ...next.worldRestoration, creationWorld: true };
            }
            if (ch === 3 && scene === "restored") {
              next.collectedFragments = addUnique(next.collectedFragments, "time");
              next.worldRestoration = { ...next.worldRestoration, timelineWorld: true };
            }
            if (ch === 4 && scene === "restored") {
              next.collectedFragments = addUnique(next.collectedFragments, "knowledge");
              next.worldRestoration = { ...next.worldRestoration, knowledgeWorld: true };
            }
            if (ch === 5 && scene === "restored") {
              next.collectedFragments = addUnique(next.collectedFragments, "connection");
              next.worldRestoration = { ...next.worldRestoration, silentWorld: true };
            }
            if (ch === 6 && scene === "restored") {
              next.collectedFragments = addUnique(next.collectedFragments, "memory");
              next.worldRestoration = { ...next.worldRestoration, memoryVault: true };
            }
            if (ch === 7 && scene === "activated") {
              next.collectedFragments = addUnique(next.collectedFragments, "final");
              next.worldRestoration = { ...next.worldRestoration, finalReality: true };
              next.observerRevealed = true;
            }
            if (ch === 8) {
              next.storyCompleted = true;
            }
            return next;
          });

          if (ch === 0 && scene === "observer")
            recordObserverMessage("rz-obs-1", 0, "observer", "YOU CAN SEE IT TOO.");
          if (ch === 1 && scene === "arrival")
            recordObserverMessage("rf-obs-1", 1, "arrival", "WHO ARE YOU WHEN THE WORLD STOPS RECOGNISING YOU?");
          if (ch === 2 && scene === "active")
            recordObserverMessage("cr-obs-1", 2, "entry", "EVERYTHING THAT EXISTS WAS ONCE AN IDEA.");
          if (ch === 3 && scene === "active")
            recordObserverMessage("tl-obs-1", 3, "entry", "YOU CANNOT REBUILD THE FUTURE WITHOUT UNDERSTANDING THE PAST.");
          if (ch === 5 && scene === "active")
            recordObserverMessage("si-obs-1", 5, "entry", "WHAT IS THE VALUE OF CREATION IF IT CANNOT CONNECT WITH ANYONE?");
          if (ch === 6 && scene === "active")
            recordObserverMessage("mv-obs-1", 6, "entry", "NOT EVERYTHING THAT IS CREATED IS REMEMBERED.");
          if (ch === 7 && scene === "active")
            recordObserverMessage("ob-obs-1", 7, "revelation", "YOU THOUGHT I WAS DESTROYING YOUR WORLD. BUT I HAVE BEEN KEEPING IT FROM DISAPPEARING.");
        },
        onObjectClick: (id) => {
          if (OBJECT_NOTES[id]) showToast(OBJECT_NOTES[id]);
        },
        onFacetSelect: (id) => {
          setSelectedFacet(id);
          persistUpdate((prev) => ({
            ...prev,
            viewedAboutMirror: id === "about" ? true : prev.viewedAboutMirror,
            exploredSkillMirrors: id === "about" ? prev.exploredSkillMirrors : addUnique(prev.exploredSkillMirrors, id),
          }));
        },
        onProjectSelect: (pid) => {
          const p = PROJECTS.find((x) => x.id === pid);
          if (p) {
            setSelectedProject(p);
            persistUpdate((prev) => ({ ...prev, openedProjects: addUnique(prev.openedProjects, pid) }));
          }
        },
        onExperienceSelect: (eid) => {
          const e = EXPERIENCE.find((x) => x.id === eid);
          if (e) {
            setSelectedExp(e);
            persistUpdate((prev) => ({ ...prev, visitedExperienceStations: addUnique(prev.visitedExperienceStations, eid) }));
          }
        },
        onEducationSelect: (cid) => {
          setSelectedEdu(cid);
          persistUpdate((prev) => ({ ...prev, visitedLearningChambers: addUnique(prev.visitedLearningChambers, cid) }));
        },
        onPillarSelect: (pid) => setSelectedPillar(pid),
        onArticleSelect: (slug) => {
          const a = ARTICLES.find((x) => x.slug === slug);
          if (a) {
            setSelectedArticle(a);
            persistUpdate((prev) => ({ ...prev, discoveredArticles: addUnique(prev.discoveredArticles, slug) }));
          }
        },
        onHoverChange: (label) => setHoverLabel(label),
      },
      {
        chapter: 0,
        reducedMotion: Boolean(initialReduced),
        restoration: saved?.worldRestoration ?? {},
        collectedFragments: saved?.collectedFragments ?? [],
        visitedFacets: [
          ...(saved?.viewedAboutMirror ? ["about"] : []),
          ...(saved?.exploredSkillMirrors ?? []),
        ],
        openedProjects: saved?.openedProjects ?? [],
        visitedStations: saved?.visitedExperienceStations ?? [],
      }
    );
    engineRef.current = engine;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMq = (e: MediaQueryListEvent) => engine.setReducedMotion(e.matches);
    mq?.addEventListener?.("change", onMq);

    return () => {
      mq?.removeEventListener?.("change", onMq);
      engine.dispose();
      engineRef.current = null;
      soundEngine.dispose();
    };
  }, [persistUpdate, showToast, recordObserverMessage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedFacet(null);
        engineRef.current?.focusFacet(null);
        setSelectedProject(null);
        engineRef.current?.focusProject(null);
        setSelectedExp(null);
        engineRef.current?.focusExperience(null);
        setSelectedEdu(null);
        setSelectedPillar(null);
        setSelectedArticle(null);
        setContactOpen(false);
        setMapOpen(false);
        setInvOpen(false);
        setObsOpen(false);
        setGuideOpen(false);
        setQaOpen(false);
      } else if ((e.key === "Enter" || e.key === " ") && ready && activeChapter === 0 && activeScene === "blackout" && !qaOpen) {
        e.preventDefault();
        engineRef.current?.startRealityZeroAwakening();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, activeChapter, activeScene, qaOpen]);

  const handleRestart = () => {
    clearStoryState();
    setStoryState(createInitialStoryState());
    setHasSavedResume(false);
    setPlacedCores(0);
    setSelectedFacet(null);
    setSelectedProject(null);
    setSelectedExp(null);
    setSelectedEdu(null);
    setSelectedPillar(null);
    setSelectedArticle(null);
    setContactOpen(false);
    engineRef.current?.resetExperience();
  };

  const handleJumpChapter = (ch: ChapterIndex) => {
    soundEngine.unlock();
    engineRef.current?.transitionToChapter(ch);
  };

  const currentChapterMeta = CHAPTERS[activeChapter];
  const anyPanelOpen = Boolean(
    selectedFacet || selectedProject || selectedExp || selectedEdu || selectedPillar || selectedArticle || contactOpen
  );
  const visitedFacets = [
    ...(storyState.viewedAboutMirror ? ["about"] : []),
    ...storyState.exploredSkillMirrors,
  ];

  if (webglError) {
    return (
      <div className="experience-root" style={{ display: "grid", placeItems: "center", padding: 32, textAlign: "center" }}>
        <div style={{ maxWidth: 520, display: "flex", flexDirection: "column", gap: 18 }}>
          <span className="mono" style={{ fontSize: 11, color: "#ffab58", letterSpacing: "0.2em" }}>
            FALLBACK MODE · {PROFILE.brand}
          </span>
          <h1 className="serif" style={{ fontSize: 42 }}>The World That Forgot Itself</h1>
          <p style={{ color: "rgba(244,241,234,0.72)", lineHeight: 1.65 }}>
            WebGL 3D is unavailable on this device. Access every verified section of Dheeraj Kumar&apos;s portfolio directly:
          </p>
          <div className="chip-row" style={{ justifyContent: "center" }}>
            <Link href="/about" className="chip clickable">About</Link>
            <Link href="/projects" className="chip clickable">Projects</Link>
            <Link href="/experience" className="chip clickable">Experience</Link>
            <Link href="/education" className="chip clickable">Education</Link>
            <Link href="/blog" className="chip clickable">Blog</Link>
            <Link href="/contact" className="chip clickable">Contact</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="experience-root">
      <div ref={mountRef} className="webgl-mount" />
      <div className="vignette" />

      {/* Real Progress Loader */}
      {!ready && (
        <div className="loader-screen" aria-live="polite">
          <div className="loader-diamond" />
          <div className="loader-track">
            <div className="loader-fill" style={{ width: `${loadPct}%` }} />
          </div>
          <div className="loader-meta mono">
            <span>{loadLabel}</span>
            <span>{Math.round(loadPct)}%</span>
          </div>
        </div>
      )}

      {/* Persistent Diegetic Corner HUD */}
      {ready && activeScene !== "blackout" && activeScene !== "transitioning" && (
        <header className="hud-top">
          <div className="chapter-badge">
            <span className="chapter-code mono" style={{ color: currentChapterMeta.accentHex }}>
              {currentChapterMeta.code}
            </span>
            <span className="chapter-name">{currentChapterMeta.title}</span>
            <div className="core-pips" aria-label={`${storyState.collectedFragments.length} of 7 fragments collected`}>
              {FRAGMENTS.map((f) => {
                const got = storyState.collectedFragments.includes(f.id);
                return (
                  <span
                    key={f.id}
                    className={`core-pip ${got ? "collected" : ""}`}
                    title={`${f.name}${got ? " — Recovered" : ""}`}
                    style={{ backgroundColor: got ? f.color : "transparent", color: f.color }}
                  />
                );
              })}
            </div>
          </div>

          <nav className="hud-controls" aria-label="Universe navigation controls">
            <button className="hud-btn" onClick={() => setMapOpen(true)} title="Reality Map">
              <Map size={13} /> <span>Map</span>
            </button>
            <button className="hud-btn" onClick={() => setInvOpen(true)} title="Fragment Inventory">
              <Gem size={13} /> <span>{storyState.collectedFragments.length}/7</span>
            </button>
            <button className="hud-btn" onClick={() => setObsOpen(true)} title="Observer Log">
              <Eye size={13} /> <span>Log</span>
            </button>
            <button className="hud-btn" onClick={() => setGuideOpen(true)} title="The Observer's Guide">
              <MessageSquareText size={13} /> <span>Guide</span>
            </button>
            <div className="volume-pill">
              <button
                onClick={() => {
                  const n = !muted;
                  setMuted(n);
                  soundEngine.setMuted(n);
                }}
                aria-label={muted ? "Unmute sound" : "Mute sound"}
                style={{ display: "grid", placeItems: "center", color: "rgba(244,241,234,0.78)" }}
              >
                {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setVolume(v);
                  soundEngine.setVolume(v);
                  if (muted && v > 0) {
                    setMuted(false);
                    soundEngine.setMuted(false);
                  }
                }}
                className="volume-slider"
                aria-label="Audio volume"
              />
            </div>
            <button className="hud-btn active" onClick={() => setQaOpen(true)} title="Quick Access Portfolio">
              <Briefcase size={13} /> <span>Portfolio</span>
            </button>
          </nav>
        </header>
      )}

      {/* Scene 1 — Blackout Awakening */}
      <AnimatePresence>
        {ready && activeChapter === 0 && activeScene === "blackout" && (
          <motion.section
            key="blackout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.0 } }}
            className="blackout-veil"
            aria-label="Opening scene"
          >
            <p className="mono" style={{ fontSize: 10, letterSpacing: "0.28em", color: "rgba(255,171,88,0.85)", marginBottom: 18 }}>
              {PROFILE.brand} · {PROFILE.coordinates}
            </p>
            <h1 className="blackout-quote">
              NOT EVERYTHING THAT EXISTS...
              <br />
              <em style={{ color: "#ffe0b8" }}>REMEMBERS WHY.</em>
            </h1>
            <button className="blackout-cta" onClick={() => engineRef.current?.startRealityZeroAwakening()}>
              Click to Awaken
            </button>
            <div className="blackout-secondary mono">
              {hasSavedResume && (
                <button onClick={() => {
                  soundEngine.unlock();
                  engineRef.current?.transitionToChapter(Math.min(8, Math.max(0, storyState.currentChapter)) as ChapterIndex);
                }}>
                  Continue Journey
                </button>
              )}
              <button onClick={() => setQaOpen(true)}>Skip Story · Portfolio</button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Observer Signals */}
      <AnimatePresence>
        {activeChapter === 0 && activeScene === "observer" && (
          <motion.div key="obs-0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="observer-signal">
            <div className="observer-signal-tag mono">Signal Intercepted</div>
            <div className="observer-signal-text">YOU CAN SEE IT TOO.</div>
          </motion.div>
        )}
        {activeChapter === 1 && activeScene === "arrival" && (
          <motion.div key="obs-1" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="observer-signal" style={{ top: "11%" }}>
            <div className="observer-signal-tag mono">The Broken Reflection</div>
            <div className="serif" style={{ fontSize: "clamp(1.25rem, 2.5vw, 2.05rem)", color: "#f6f0ff" }}>
              &ldquo;WHO ARE YOU WHEN THE WORLD STOPS RECOGNISING YOU?&rdquo;
            </div>
          </motion.div>
        )}
        {activeChapter === 7 && activeScene !== "transitioning" && (
          <motion.div key="obs-7" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="observer-signal" style={{ top: "12%" }}>
            <div className="observer-signal-tag mono" style={{ color: "#fff1c9" }}>The Revelation</div>
            <div className="serif" style={{ fontSize: "clamp(1.2rem, 2.4vw, 1.95rem)", color: "#fff8e6" }}>
              {storyState.worldRestoration.finalReality
                ? "“This reality was waiting for someone to give it meaning.”"
                : "“You thought I was destroying your world. But I have been keeping it from disappearing.”"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hover Tooltip */}
      {hoverLabel && !anyPanelOpen && activeScene !== "transitioning" && (
        <div
          className="hover-chip mono"
          style={{ left: 0, right: 0, marginLeft: "auto", marginRight: "auto", width: "fit-content", transform: "none" }}
        >
          {hoverLabel}
        </div>
      )}

      {/* Object Inspection Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="object-toast">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chapter Bottom Interaction Strip */}
      {ready && !anyPanelOpen && activeScene !== "blackout" && activeScene !== "transitioning" && (
        <footer className="story-bottom">
          {/* CH.00 */}
          {activeChapter === 0 && (
            <>
              <div className="identity-block">
                {activeScene === "awakening" && (
                  <>
                    <div className="identity-kicker mono">Reality Zero · {PROFILE.liveTitle}</div>
                    <div className="identity-name">{PROFILE.brand}</div>
                    <div className="identity-sub">{PROFILE.openingTitle}</div>
                    <p className="identity-line">Something is wrong with reality.</p>
                  </>
                )}
                {activeScene === "anomaly" && (
                  <>
                    <div className="identity-kicker mono">First Anomaly Detected</div>
                    <div className="identity-sub" style={{ fontSize: "1.6rem" }}>A floating structure shatters outside the window.</div>
                    <p className="identity-line">Behind you, a freestanding door materializes without a wall.</p>
                  </>
                )}
                {activeScene === "observer" && (
                  <>
                    <div className="identity-kicker mono">The Observer</div>
                    <p className="identity-line" style={{ fontSize: 15, color: "rgba(244,241,234,0.9)" }}>
                      A glowing sigil burns onto the window pier. Behind you, the independent door begins to open.
                    </p>
                  </>
                )}
                {activeScene === "doorway" && (
                  <>
                    <div className="identity-kicker mono">First Objective · Find the Identity Core</div>
                    <div className="identity-sub" style={{ fontSize: "1.6rem" }}>Beyond this threshold lies The Reflection World.</div>
                  </>
                )}
              </div>
              <div className="story-action-box">
                <span className="contextual-hint mono">
                  {activeScene === "awakening" ? "Inspect objects or look outside" : activeScene === "doorway" ? "Approach the doorway" : "Follow the signal"}
                </span>
                <button className="story-cta" onClick={() => engineRef.current?.advanceRealityZeroScene()}>
                  {activeScene === "awakening" && <>Observe the Window <ArrowRight size={14} /></>}
                  {activeScene === "anomaly" && <>Intercept the Signal <ArrowRight size={14} /></>}
                  {activeScene === "observer" && <>Turn to the Door <ArrowRight size={14} /></>}
                  {activeScene === "doorway" && <>Enter the Doorway <ArrowRight size={14} /></>}
                </button>
              </div>
            </>
          )}

          {/* CH.01 */}
          {activeChapter === 1 && (
            activeScene === "arrival" ? (
              <>
                <div className="identity-block">
                  <div className="identity-kicker mono" style={{ color: "#c4a6ff" }}>Chapter 01 · The Reflection World</div>
                  <p className="identity-line" style={{ fontSize: 15 }}>Your reflection turns independently inside the circular mirror.</p>
                </div>
                <div className="story-action-box">
                  <span className="contextual-hint mono">Break the reflection</span>
                  <button className="story-cta violet" onClick={() => engineRef.current?.shatterCentralMirror()}>
                    Touch the Mirror <ArrowRight size={14} />
                  </button>
                </div>
              </>
            ) : activeScene === "assembled" ? (
              <>
                <div className="restored-card">
                  <div className="identity-kicker mono" style={{ color: "#c4a6ff" }}>Identity Core Recovered</div>
                  <h2 className="serif" style={{ fontSize: 26, marginTop: 4 }}>The ocean awaits beyond the glass.</h2>
                </div>
                <div className="story-action-box">
                  <button className="story-cta violet" onClick={() => handleJumpChapter(2)}>
                    Enter The World of Creation <ArrowRight size={14} />
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="facet-dock">
                  <button className="facet-pill" style={{ "--pill-color": "#b58cff" } as React.CSSProperties} onClick={() => engineRef.current?.focusFacet("about")}>
                    <span className="facet-dot" /> About {storyState.viewedAboutMirror ? "✓" : ""}
                  </button>
                  {SKILL_CATEGORIES.map((s) => (
                    <button key={s.id} className="facet-pill" style={{ "--pill-color": s.accentHex } as React.CSSProperties} onClick={() => engineRef.current?.focusFacet(s.id)}>
                      <span className="facet-dot" /> {s.shortTitle} {storyState.exploredSkillMirrors.includes(s.id) ? "✓" : ""}
                    </button>
                  ))}
                </div>
                <div className="story-action-box">
                  <span className="contextual-hint mono">{visitedFacets.length}/6 mirrors explored</span>
                  <button className="story-cta violet" onClick={() => engineRef.current?.assembleIdentityCore()}>
                    <Sparkles size={14} /> Assemble Identity Core
                  </button>
                </div>
              </>
            )
          )}

          {/* CH.02 — World of Creation */}
          {activeChapter === 2 && (
            <>
              <div className="facet-dock" style={{ maxHeight: 92, overflowY: "auto" }}>
                {PROJECTS.map((p) => (
                  <button
                    key={p.id}
                    className="facet-pill"
                    style={{ "--pill-color": p.accentHex } as React.CSSProperties}
                    onClick={() => engineRef.current?.focusProject(p.id)}
                  >
                    <span className="facet-dot" /> {p.title} {storyState.openedProjects.includes(p.id) ? "✓" : ""}
                  </button>
                ))}
              </div>
              <div className="story-action-box">
                <span className="contextual-hint mono">
                  {storyState.openedProjects.length}/12 live creations discovered
                </span>
                {storyState.worldRestoration.creationWorld ? (
                  <button className="story-cta" style={{ borderColor: "#38a8ff" }} onClick={() => handleJumpChapter(3)}>
                    Enter Collapsed Timeline <ArrowRight size={14} />
                  </button>
                ) : (
                  <button className="story-cta" style={{ borderColor: "#38a8ff" }} onClick={() => engineRef.current?.restoreCreationWorld()}>
                    <Sparkles size={14} /> Recover Creation Core
                  </button>
                )}
              </div>
            </>
          )}

          {/* CH.03 — Collapsed Timeline */}
          {activeChapter === 3 && (
            <>
              <div className="facet-dock">
                {EXPERIENCE.map((exp) => (
                  <button
                    key={exp.id}
                    className="facet-pill"
                    style={{ "--pill-color": "#f5a524" } as React.CSSProperties}
                    onClick={() => engineRef.current?.focusExperience(exp.id)}
                  >
                    <span className="facet-dot" /> {exp.company} {storyState.visitedExperienceStations.includes(exp.id) ? "✓" : ""}
                  </button>
                ))}
              </div>
              <div className="story-action-box">
                <span className="contextual-hint mono">4 Verified Career Stations</span>
                {storyState.worldRestoration.timelineWorld ? (
                  <button className="story-cta" style={{ borderColor: "#f5a524" }} onClick={() => handleJumpChapter(4)}>
                    Enter World Without Gravity <ArrowRight size={14} />
                  </button>
                ) : (
                  <button className="story-cta" style={{ borderColor: "#f5a524" }} onClick={() => engineRef.current?.repairTimeline()}>
                    <Sparkles size={14} /> Repair Clock &amp; Recover Time Core
                  </button>
                )}
              </div>
            </>
          )}

          {/* CH.04 — World Without Gravity */}
          {activeChapter === 4 && (
            <>
              <div className="facet-dock">
                <button className="facet-pill" style={{ "--pill-color": "#22d3ee" } as React.CSSProperties} onClick={() => setSelectedEdu("bsc")}>
                  <span className="facet-dot" /> BSc UX Design &amp; Dev
                </button>
                <button className="facet-pill" style={{ "--pill-color": "#94a3b8" } as React.CSSProperties} onClick={() => setSelectedEdu("cert-slot")}>
                  <span className="facet-dot" /> Certifications Slot
                </button>
              </div>
              <div className="story-action-box">
                <span className="contextual-hint mono">Aligned staircases form a bridge</span>
                {storyState.worldRestoration.knowledgeWorld ? (
                  <button className="story-cta" style={{ borderColor: "#22d3ee" }} onClick={() => handleJumpChapter(5)}>
                    Follow Soundwave to Silent World <ArrowRight size={14} />
                  </button>
                ) : (
                  <button className="story-cta" style={{ borderColor: "#22d3ee" }} onClick={() => engineRef.current?.restoreGravity()}>
                    <Sparkles size={14} /> Restore Gravity &amp; Knowledge Core
                  </button>
                )}
              </div>
            </>
          )}

          {/* CH.05 — Silent World */}
          {activeChapter === 5 && (
            <>
              <div className="facet-dock">
                {(["communication", "problem-solving", "collaboration"] as const).map((k) => (
                  <button key={k} className="facet-pill" style={{ "--pill-color": "#ec4899" } as React.CSSProperties} onClick={() => setSelectedPillar(k)}>
                    <span className="facet-dot" /> {PILLAR_CONTENT[k].title}
                  </button>
                ))}
              </div>
              <div className="story-action-box">
                <span className="contextual-hint mono">3 Verbatim Client &amp; Team Voices</span>
                {storyState.worldRestoration.silentWorld ? (
                  <button className="story-cta" style={{ borderColor: "#ec4899" }} onClick={() => handleJumpChapter(6)}>
                    Enter The Memory Vault <ArrowRight size={14} />
                  </button>
                ) : (
                  <button className="story-cta" style={{ borderColor: "#ec4899" }} onClick={() => engineRef.current?.restoreSound()}>
                    <Sparkles size={14} /> Restore Sound &amp; Connection Core
                  </button>
                )}
              </div>
            </>
          )}

          {/* CH.06 — Memory Vault */}
          {activeChapter === 6 && (
            <>
              <div className="facet-dock">
                {ARTICLES.map((a) => (
                  <button key={a.slug} className="facet-pill" style={{ "--pill-color": a.accentHex } as React.CSSProperties} onClick={() => setSelectedArticle(a)}>
                    <span className="facet-dot" /> {a.category} Template
                  </button>
                ))}
                <Link href="/blog" className="facet-pill" style={{ "--pill-color": "#22c55e", textDecoration: "none" } as React.CSSProperties}>
                  Full Blog Index →
                </Link>
              </div>
              <div className="story-action-box">
                <span className="contextual-hint mono">Draft Template Architecture</span>
                {storyState.worldRestoration.memoryVault ? (
                  <button className="story-cta" style={{ borderColor: "#22c55e" }} onClick={() => handleJumpChapter(7)}>
                    Approach The Observer <ArrowRight size={14} />
                  </button>
                ) : (
                  <button className="story-cta" style={{ borderColor: "#22c55e" }} onClick={() => engineRef.current?.restoreMemoryVault()}>
                    <Sparkles size={14} /> Restore Archive &amp; Memory Core
                  </button>
                )}
              </div>
            </>
          )}

          {/* CH.07 — The Observer */}
          {activeChapter === 7 && (
            <>
              <div className="identity-block">
                <div className="identity-kicker mono" style={{ color: "#fff1c9" }}>Chapter 07 · Seven Fragments Unite</div>
                <p className="identity-line" style={{ fontSize: 14.5 }}>
                  Place the seven fragments into the central ring ({placedCores}/7 placed).
                </p>
              </div>
              <div className="story-action-box">
                {placedCores < 7 ? (
                  <button
                    className="story-cta"
                    style={{ borderColor: "#fff1c9" }}
                    onClick={() => {
                      const next = Math.min(7, placedCores + 1);
                      setPlacedCores(next);
                      engineRef.current?.setObserverPlacedCount(next);
                    }}
                  >
                    <Gem size={14} /> Place Fragment ({placedCores + 1}/7)
                  </button>
                ) : !storyState.worldRestoration.finalReality ? (
                  <button className="story-cta" style={{ borderColor: "#fff1c9" }} onClick={() => engineRef.current?.activateFinalReality()}>
                    <Sparkles size={14} /> Activate Final Reality Core
                  </button>
                ) : (
                  <button className="story-cta" style={{ borderColor: "#ffd38a" }} onClick={() => handleJumpChapter(8)}>
                    Witness The Reconstruction <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </>
          )}

          {/* CH.08 — The Reconstruction */}
          {activeChapter === 8 && (
            <>
              <div className="restored-card" style={{ borderColor: "rgba(255,211,138,0.55)" }}>
                <div className="identity-kicker mono" style={{ color: "#ffd38a" }}>The World Remembers</div>
                <h2 className="serif" style={{ fontSize: 28, lineHeight: 1.15, marginTop: 4 }}>
                  What will you create next?
                </h2>
                <p style={{ marginTop: 6, fontSize: 13.5, color: "rgba(244,241,234,0.82)" }}>
                  &ldquo;You didn&apos;t just discover this world. You gave it a reason to exist.&rdquo;
                </p>
              </div>
              <div className="story-action-box">
                <button className="story-cta" style={{ borderColor: "#ffd38a", background: "rgba(255,168,92,0.18)" }} onClick={() => setContactOpen(true)}>
                  Enter Contact Doorway <ArrowRight size={14} />
                </button>
                <button className="hud-btn" onClick={() => { if (window.confirm("Restart the entire journey?")) handleRestart(); }}>
                  <RotateCcw size={12} /> Restart Journey
                </button>
              </div>
            </>
          )}
        </footer>
      )}

      {/* CH.01 Mirror Detail Panel */}
      <ReflectionPanel
        facetId={selectedFacet}
        onClose={() => { setSelectedFacet(null); engineRef.current?.focusFacet(null); }}
        onJumpFacet={(id) => engineRef.current?.focusFacet(id)}
        visitedFacets={visitedFacets}
      />

      {/* CH.02 Project Case Panel */}
      {selectedProject && (
        <div className="panel-backdrop" onClick={() => { setSelectedProject(null); engineRef.current?.focusProject(null); }}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div>
                <div className="panel-eyebrow mono" style={{ color: selectedProject.accentHex }}>
                  {selectedProject.index} · {selectedProject.category} · {selectedProject.market}
                </div>
                <h2 className="panel-title serif">{selectedProject.title}</h2>
              </div>
              <button className="icon-close" onClick={() => { setSelectedProject(null); engineRef.current?.focusProject(null); }}>
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: "rgba(244,241,234,0.86)" }}>{selectedProject.overview}</p>
            <div className="chip-row">
              {selectedProject.tags.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href={selectedProject.liveUrl} target="_blank" rel="noopener noreferrer" className="story-cta" style={{ borderColor: selectedProject.accentHex, textDecoration: "none" }}>
                Visit Live Site <ExternalLink size={13} />
              </a>
              <Link href={`/projects/${selectedProject.id}`} className="hud-btn" style={{ textDecoration: "none" }}>
                Full Case Route →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* CH.03 Experience Station Panel */}
      {selectedExp && (
        <div className="panel-backdrop" onClick={() => { setSelectedExp(null); engineRef.current?.focusExperience(null); }}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div>
                <div className="panel-eyebrow mono" style={{ color: "#f5a524" }}>{selectedExp.dates}</div>
                <h2 className="panel-title serif">{selectedExp.company}</h2>
                <p style={{ color: "#4cd9ec", fontSize: 14, marginTop: 4 }}>{selectedExp.role}</p>
              </div>
              <button className="icon-close" onClick={() => { setSelectedExp(null); engineRef.current?.focusExperience(null); }}>
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: "rgba(244,241,234,0.86)" }}>{selectedExp.summary}</p>
            <Link href="/experience" className="link-btn mono">View full career timeline page →</Link>
          </div>
        </div>
      )}

      {/* CH.04 Education Chamber Panel */}
      {selectedEdu && (
        <div className="panel-backdrop" onClick={() => setSelectedEdu(null)}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div>
                <div className="panel-eyebrow mono" style={{ color: "#22d3ee" }}>
                  {selectedEdu === "bsc" ? "Verified Degree" : "Editable Placeholder"}
                </div>
                <h2 className="panel-title serif">
                  {selectedEdu === "bsc" ? EDUCATION[0].title : "Certifications & Courses"}
                </h2>
              </div>
              <button className="icon-close" onClick={() => setSelectedEdu(null)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: "rgba(244,241,234,0.86)" }}>
              {selectedEdu === "bsc"
                ? `${EDUCATION[0].summary} (${EDUCATION[0].institution}.)`
                : "No certifications or online courses appear on the live portfolio yet. Add verified credentials in src/data/experience.ts anytime — zero fabricated dates or certificates are displayed here."}
            </p>
            <Link href="/education" className="link-btn mono">Open Education page →</Link>
          </div>
        </div>
      )}

      {/* CH.05 Collaboration Pillar + Testimonials Panel */}
      {selectedPillar && (
        <div className="panel-backdrop" onClick={() => setSelectedPillar(null)}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div>
                <div className="panel-eyebrow mono" style={{ color: "#ec4899" }}>Connection Pillar</div>
                <h2 className="panel-title serif">{PILLAR_CONTENT[selectedPillar].title}</h2>
              </div>
              <button className="icon-close" onClick={() => setSelectedPillar(null)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.7, color: "rgba(244,241,234,0.86)" }}>{PILLAR_CONTENT[selectedPillar].body}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 6 }}>
              <div className="mono" style={{ fontSize: 10, letterSpacing: "0.16em", color: "#ec4899" }}>VERIFIED TESTIMONIALS</div>
              {TESTIMONIALS.map((t) => (
                <div key={t.id} className="info-card">
                  <p className="serif" style={{ fontSize: 17, fontStyle: "italic", color: "#fff" }}>&ldquo;{t.quote}&rdquo;</p>
                  <span style={{ fontSize: 12, color: "#4cd9ec" }}>— {t.author}, {t.role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CH.06 Article Monolith Panel */}
      {selectedArticle && (
        <div className="panel-backdrop" onClick={() => setSelectedArticle(null)}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div>
                <div className="panel-eyebrow mono" style={{ color: selectedArticle.accentHex }}>
                  {selectedArticle.category} · Draft Architecture Template
                </div>
                <h2 className="panel-title serif">{selectedArticle.title}</h2>
              </div>
              <button className="icon-close" onClick={() => setSelectedArticle(null)}><X size={16} /></button>
            </div>
            <p style={{ fontSize: 14.5, lineHeight: 1.7, color: "rgba(244,241,234,0.84)" }}>{selectedArticle.excerpt}</p>
            <Link href={`/blog/${selectedArticle.slug}`} className="story-cta" style={{ borderColor: selectedArticle.accentHex, textDecoration: "none", alignSelf: "flex-start" }}>
              Read Full Template Article <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}

      {/* CH.08 Contact Experience Panel */}
      {contactOpen && (
        <div className="panel-backdrop" onClick={() => setContactOpen(false)}>
          <div className="side-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div>
                <div className="panel-eyebrow mono" style={{ color: "#ffd38a" }}>Final Doorway · Contact</div>
                <h2 className="panel-title serif">{PROFILE.brand} — Let&apos;s build something meaningful.</h2>
              </div>
              <button className="icon-close" onClick={() => setContactOpen(false)}><X size={16} /></button>
            </div>
            <ContactForm onSuccess={() => engineRef.current?.fireContactBeam()} />
            <div className="info-card" style={{ marginTop: 8 }}>
              <p>Direct email: <a href={`mailto:${PROFILE.contact.email}`} className="link-btn">{PROFILE.contact.email}</a></p>
              <p>Phone: <a href={`tel:${PROFILE.contact.phone.replace(/\s+/g, "")}`} className="link-btn">{PROFILE.contact.phone}</a></p>
              <div className="chip-row" style={{ marginTop: 6 }}>
                {PROFILE.contact.socials.map((s) => (
                  <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className="chip clickable" style={{ textDecoration: "none" }}>
                    {s.label} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <RealityMapModal open={mapOpen} onClose={() => setMapOpen(false)} storyState={storyState} onJumpChapter={handleJumpChapter} onRestart={handleRestart} />
      <FragmentInventoryModal open={invOpen} onClose={() => setInvOpen(false)} storyState={storyState} />
      <ObserverLogModal open={obsOpen} onClose={() => setObsOpen(false)} storyState={storyState} />
      <ObserversGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
      <QuickAccessDrawer open={qaOpen} onClose={() => setQaOpen(false)} />
    </main>
  );
}
