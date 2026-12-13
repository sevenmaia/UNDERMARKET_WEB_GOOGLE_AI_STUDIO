import React, { useEffect, useRef, useState } from 'react';
import { QuickGuide } from './components/QuickGuide';
import { StoryIntroOnboarding } from './components/StoryIntroOnboarding';
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Cpu,
  EyeOff,
  Hammer,
  HelpCircle,
  MapPin,
  Moon,
  Newspaper,
  Package,
  PanelRightClose,
  PanelRightOpen,
  PencilLine,
  Save,
  ScanLine,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { createDistrictEngine, STREET_LOCATIONS } from './engine/engine.js';
import type { DistrictEngineHandle } from './engine/engine';
import {
  applyReputationDelta,
  BACKPACK_CONFIG,
  BULLETINS,
  COFFEE_CONFIG,
  computeItemValue,
  computeRepairEstimate,
  createDefaultState,
  DEFAULT_DAILY_STATS,
  DUMP_FINDS,
  generateClientEncounter,
  getActiveBulletin,
  getDailyTasks,
  getReputationBargainBonus,
  nextCondition,
  NOVA_LIBERDADE_DISTRICTS,
  recordNpcRelationshipMemory,
  SAVE_STORAGE_KEY,
} from './data/gameData';
import { TRANSLATIONS } from './data/i18n';
import {
  getDialogueNode,
  getDialogueTopics,
  isCollectorClient,
  STREET_NPCS,
  type DialogueChoice,
  type DialogueTopic,
} from './data/dialogueData';
import { StreetDialogueModal } from './components/StreetDialogueModal';
import { MobileStreetControls } from './components/MobileStreetControls';
import { PixelClientBust, PixelCounterItem, PixelPlayerAvatar, PixelPlayerPortrait } from './components/PixelSprites';
import {
  getMasterVolume,
  playCoinChime,
  playDoorEnter,
  playErrorBuzz,
  playRadioNewsJingle,
  playRadioStaticClick,
  playRepairClink,
  playStepClick,
  playTrainPassAudio,
  setMasterVolume,
  setSfxMuted,
  startRadioMusic,
  stopRadioMusic,
  stopTrainPassAudio,
  unlockAudioContext,
} from './engine/sfx';
import { PcTerminalModal } from './components/PcTerminalModal';
import type { PcTab } from './components/PcTerminalModal';
import { ShopInteriorCanvas } from './scenes/ShopInteriorCanvas';
import { SubterraneanMapModal } from './components/SubterraneanMapModal';
import { BackpackModal } from './components/BackpackModal';
import { ClientDialogueModal } from './components/ClientDialogueModal';
import { ExpandedMatModal } from './components/ExpandedMatModal';
import { LabelerModal } from './components/LabelerModal';
import { GuardInspectionModal, type GuardModalPayload } from './components/GuardInspectionModal';
import { InteractiveToolBenchModal } from './components/InteractiveToolBenchModal';
import { ClientArrivalAnimation, CounterClientRibbon } from './components/ClientArrivalOverlay';
import type { InteractiveBenchTool } from './engine/workbenchMinigame';
import {
  applyLabelerAction,
  computeDismantleYield,
  computeSuspectReportReward,
  evaluateGuardInspection,
  generateWantedAlert,
  getItemLegalityStatus,
  HIDDEN_STASH_CAPACITY,
  HIDDEN_STASH_COST,
  LABELER_COSTS,
  shouldTriggerGuardEvent,
} from './engine/inspectionEngine';
import { MainMenu } from './scenes/MainMenu';
import { TrainCarriageScene } from './scenes/TrainCarriageScene';
import { ElevatorScene } from './scenes/ElevatorScene';
import { District04Scene } from './scenes/District04Scene';
import { BoxingArenaScene } from './scenes/BoxingArenaScene';
import { MarketStallScene } from './scenes/MarketStallScene';
import type {
  BenchObjectId,
  ClientEncounter,
  ContextualPanelFocus,
  GameState,
  InventoryItem,
  Language,
  LocationId,
  ShopMode,
  ToolState,
} from './data/types';

function formatClock(hour: number, minute: number): string {
  const totalMins = Math.max(0, Math.round(hour * 60 + minute));
  const hh = String(Math.floor(totalMins / 60) % 24).padStart(2, '0');
  const mm = String(totalMins % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function loadInitialState(): GameState {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createDefaultState();
    const totalMins = Math.max(
      0,
      Math.round((parsed.hour ?? base.hour) * 60 + (parsed.minute ?? base.minute)),
    );
    return {
      ...base,
      ...parsed,
      hour: Math.floor(totalMins / 60) % 24,
      minute: totalMins % 60,
      shopOpen: parsed.shopOpen ?? base.shopOpen,
      radioOn: parsed.radioOn ?? base.radioOn,
      coffeeSipsToday: parsed.coffeeSipsToday ?? base.coffeeSipsToday,
      dailyStats: { ...base.dailyStats, ...(parsed.dailyStats ?? {}) },
      tools: { ...base.tools, ...(parsed.tools ?? {}) },
      licenses: { ...base.licenses, ...(parsed.licenses ?? {}) },
      npcRelationships: { ...base.npcRelationships, ...(parsed.npcRelationships ?? {}) },
      inventory: Array.isArray(parsed.inventory) ? parsed.inventory : base.inventory,
      hiddenStashUnlocked: parsed.hiddenStashUnlocked ?? base.hiddenStashUnlocked,
      guardHeat: parsed.guardHeat ?? base.guardHeat,
      wantedAlert: parsed.wantedAlert ?? base.wantedAlert,
      lastInspectionDay: parsed.lastInspectionDay ?? base.lastInspectionDay,
      dealsSinceInspection: parsed.dealsSinceInspection ?? base.dealsSinceInspection,
    };
  } catch {
    return createDefaultState();
  }
}

export function App() {
  const [inMainMenu, setInMainMenu] = useState(true);
  const [state, setState] = useState<GameState>(() => loadInitialState());
  const [nearbyLoc, setNearbyLoc] = useState<LocationId | null>('sua_loja');
  const [activeLoc, setActiveLoc] = useState<LocationId | null>(null);
  const [activeDistrict, setActiveDistrict] = useState<3 | 4>(3);
  const [d04SpawnAt, setD04SpawnAt] = useState<'estacao_trem_d04' | 'elevador_d04' | 'bloco_carvalho'>('estacao_trem_d04');
  const [elevatorStartDistrict, setElevatorStartDistrict] = useState<number>(3);
  const [shopMode, setShopMode] = useState<ShopMode>('balcao');
  const [panelFocus, setPanelFocus] = useState<ContextualPanelFocus>('auto');
  const [pcTab, setPcTab] = useState<PcTab>('geral');
  const [selectedWorkbenchId, setSelectedWorkbenchId] = useState<string | null>(null);
  const [bancadaMatIds, setBancadaMatIds] = useState<string[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [activeStreetNpcId, setActiveStreetNpcId] = useState<string | null>(null);
  const [nearbyStreetNpcId, setNearbyStreetNpcId] = useState<string | null>(null);
  const [forceTouchControls, setForceTouchControls] = useState<boolean>(false);
  const [showQuickGuide, setShowQuickGuide] = useState<boolean>(false);
  const [editingProfileNames, setEditingProfileNames] = useState<boolean>(false);
  const [draftPlayerName, setDraftPlayerName] = useState<string>('');
  const [draftShopName, setDraftShopName] = useState<string>('');
  const [streetNpcNodeId, setStreetNpcNodeId] = useState<string>('lisa_root');
  const [client, setClientState] = useState<ClientEncounter | null>(null);
  const [arrivingClient, setArrivingClient] = useState<ClientEncounter | null>(null);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showBenchDetails, setShowBenchDetails] = useState(false);
  const arrivalTimersRef = useRef<number[]>([]);

  const setClient = (next: ClientEncounter | null | ((prev: ClientEncounter | null) => ClientEncounter | null)) => {
    if (typeof next === 'function') {
      setClientState((prev) => {
        const res = next(prev);
        if (!res) setShowClientModal(false);
        return res;
      });
    } else {
      setClientState(next);
      if (!next) setShowClientModal(false);
    }
  };
  const [offerInput, setOfferInput] = useState<string>('');
  const [offerScope, setOfferScope] = useState<'item' | 'lot'>('item');
  const [scanPulse, setScanPulse] = useState(false);
  const [taskPulse, setTaskPulse] = useState(false);
  const [radioNews, setRadioNews] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(() => Math.round(getMasterVolume() * 100));
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showBackpackModal, setShowBackpackModal] = useState(false);
  const [showExpandedMatModal, setShowExpandedMatModal] = useState(false);
  const [showLabelerModal, setShowLabelerModal] = useState(false);
  const [guardModal, setGuardModal] = useState<GuardModalPayload | null>(null);
  const [interactiveBenchTool, setInteractiveBenchTool] = useState<InteractiveBenchTool | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  const handleUpgradeBackpack = () => {
    const nextTier = state.backpackTier < 3 ? ((state.backpackTier + 1) as 1 | 2 | 3) : null;
    if (!nextTier) return;
    const cfg = BACKPACK_CONFIG[nextTier];
    if (state.money < cfg.upgradeCost) {
      playErrorBuzz();
      return notify('Caixa insuficiente para evoluir a mochila.');
    }
    setState((prev) => ({
      ...prev,
      money: prev.money - cfg.upgradeCost,
      backpackTier: nextTier,
    }));
    playCoinChime();
    notify(`Mochila evoluída para ${cfg.name} (${cfg.capacity} slots)!`);
  };

  const handleTransferToBackpackShop = (itemId: string) => {
    const item = state.backpackInventory.find((i) => i.id === itemId);
    if (!item) return;
    setState((prev) => ({
      ...prev,
      backpackInventory: prev.backpackInventory.filter((i) => i.id !== itemId),
      inventory: [item, ...prev.inventory],
    }));
    playRepairClink();
    notify(`${item.name} transferido para o estoque da loja.`);
  };

  const handleTransferAllBackpackToShop = () => {
    if (state.backpackInventory.length === 0) return;
    const items = [...state.backpackInventory];
    setState((prev) => ({
      ...prev,
      backpackInventory: [],
      inventory: [...items, ...prev.inventory],
    }));
    playCoinChime();
    notify(`${items.length} itens descarregados no estoque da loja.`);
  };

  const handleDiscardBackpackItem = (itemId: string) => {
    const item = state.backpackInventory.find((i) => i.id === itemId);
    if (!item) return;
    setState((prev) => ({
      ...prev,
      backpackInventory: prev.backpackInventory.filter((i) => i.id !== itemId),
    }));
    playRepairClink();
    notify(`${item.name} descartado da mochila.`);
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<DistrictEngineHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const settingsMenuRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[state.language];
  const bulletin = getActiveBulletin(state);
  const dailyTasks = getDailyTasks(state);
  const tasksCompletedCount = dailyTasks.filter((tk) => tk.status === 'completed').length;
  const prevTasksDoneRef = useRef<number>(tasksCompletedCount);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!scanPulse) return;
    const id = window.setTimeout(() => setScanPulse(false), 1100);
    return () => window.clearTimeout(id);
  }, [scanPulse]);

  useEffect(() => {
    if (!showProfileMenu && !showSettingsMenu) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setShowProfileMenu(false);
      }
      if (settingsMenuRef.current && !settingsMenuRef.current.contains(target)) {
        setShowSettingsMenu(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowProfileMenu(false);
        setShowSettingsMenu(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [showProfileMenu, showSettingsMenu]);

  useEffect(() => {
    if (!client) {
      setOfferInput('');
      return;
    }
    const useLot = offerScope === 'lot' && client.items.length > 1;
    const sel = client.items.find((e) => e.item.id === client.selectedItemId) ?? client.items[0];
    const basePrice = useLot
      ? client.items.reduce((sum, e) => sum + e.offerPrice, 0)
      : sel?.offerPrice ?? 0;
    const suggested =
      client.mode === 'sell_to_shop'
        ? Math.max(8, Math.round(basePrice * 0.85))
        : Math.max(10, Math.round(basePrice * 1.12));
    setOfferInput(String(suggested));
  }, [client?.id, client?.selectedItemId, client?.items.length, client?.mode, offerScope]);

  useEffect(() => {
    if (tasksCompletedCount > prevTasksDoneRef.current) {
      setTaskPulse(true);
      const id = window.setTimeout(() => setTaskPulse(false), 1600);
      prevTasksDoneRef.current = tasksCompletedCount;
      return () => window.clearTimeout(id);
    }
    prevTasksDoneRef.current = tasksCompletedCount;
  }, [tasksCompletedCount]);

  // Ambient radio music inside shop when powered ON
  useEffect(() => {
    if (activeLoc === 'sua_loja' && state.radioOn && !muted) {
      startRadioMusic();
      const resumeOnGesture = () => {
        unlockAudioContext();
        startRadioMusic();
      };
      window.addEventListener('pointerdown', resumeOnGesture, { once: true });
      window.addEventListener('keydown', resumeOnGesture, { once: true });
      return () => {
        window.removeEventListener('pointerdown', resumeOnGesture);
        window.removeEventListener('keydown', resumeOnGesture);
        stopRadioMusic();
      };
    }
    stopRadioMusic();
    return undefined;
  }, [activeLoc, state.radioOn, muted]);

  // Periodic random underground news bulletins over the shop radio
  useEffect(() => {
    if (activeLoc !== 'sua_loja' || !state.radioOn) {
      setRadioNews(null);
      return;
    }

    let hideTimeout: number | null = null;
    let nextNewsTimeout: number | null = null;

    const scheduleNext = (delayMs: number) => {
      nextNewsTimeout = window.setTimeout(() => {
        const list = TRANSLATIONS[state.language].radioBroadcast.newsList;
        const msg = list[Math.floor(Math.random() * list.length)];
        setRadioNews(msg);
        playRadioNewsJingle();
        hideTimeout = window.setTimeout(() => {
          setRadioNews(null);
        }, 7200);
        scheduleNext(18000 + Math.floor(Math.random() * 11000));
      }, delayMs);
    };

    scheduleNext(9000 + Math.floor(Math.random() * 4000));

    return () => {
      if (hideTimeout !== null) window.clearTimeout(hideTimeout);
      if (nextNewsTimeout !== null) window.clearTimeout(nextNewsTimeout);
    };
  }, [activeLoc, state.radioOn, state.language]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
    engineRef.current?.setShopSign(state.shopName);
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handle = createDistrictEngine(canvas, {
      initialStamina: state.stamina,
      maxStamina: state.maxStamina,
      initialTired: state.tired,
      initialShopName: state.shopName,
      onNearbyChange: (locId) => setNearbyLoc(locId),
      onEnterLocation: (locId) => {
        playDoorEnter();
        if (locId === 'elevador' || locId === 'elevador_meio') {
          setElevatorStartDistrict(3);
        }
        setShowMap(false);
        setActiveLoc(locId);
      },
      onStaminaUpdate: (stamina, tired) => {
        setState((prev) => {
          if (Math.abs(prev.stamina - stamina) < 1 && prev.tired === tired) return prev;
          return { ...prev, stamina, tired };
        });
      },
      onTrainPass: () => {
        playTrainPassAudio();
      },
      onNearbyNpcChange: (npcId) => setNearbyStreetNpcId(npcId),
      onInteractStreetNpc: (npcId) => {
        const npc = STREET_NPCS.find((n) => n.id === npcId);
        if (npc) {
          playDoorEnter();
          setActiveStreetNpcId(npc.id);
          setStreetNpcNodeId(npc.rootNodeId);
        }
      },
    });

    engineRef.current = handle;
    return () => {
      stopTrainPassAudio();
      handle.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isPaused = Boolean(
      inMainMenu || activeDistrict !== 3 || activeLoc || showMap || activeStreetNpcId || !state.setupDone,
    );
    engineRef.current?.setPaused(isPaused);
    if (isPaused) {
      stopTrainPassAudio();
    }
  }, [inMainMenu, activeDistrict, activeLoc, showMap, activeStreetNpcId, state.setupDone]);

  const handleHotbarSlotAction = (slotIdx: number) => {
    const slotItem = state.backpackInventory[slotIdx];
    if (!slotItem) {
      playRepairClink();
      setShowBackpackModal(true);
      return;
    }
    if (activeLoc === 'sua_loja') {
      setState((prev) => ({
        ...prev,
        backpackInventory: prev.backpackInventory.filter((i) => i.id !== slotItem.id),
        inventory: [slotItem, ...prev.inventory],
      }));
      setSelectedWorkbenchId(slotItem.id);
      playRepairClink();
      notify(`Atalho [${slotIdx + 1}]: ${slotItem.name} enviado da Mochila para a loja.`);
      return;
    }
    playRepairClink();
    setShowBackpackModal(true);
    notify(
      `Slot [${slotIdx + 1}]: ${slotItem.name} · ${t.conditionLabels[slotItem.condition]} · Cr$ ${
        computeItemValue(slotItem, bulletin).total
      }`,
    );
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);

      if (
        !isTyping &&
        !inMainMenu &&
        state.setupDone &&
        !showLabelerModal &&
        !guardModal &&
        !interactiveBenchTool
      ) {
        if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
          e.preventDefault();
          handleHotbarSlotAction(Number(e.key) - 1);
          return;
        }
        if (e.key === 'b' || e.key === 'B' || e.key === 'i' || e.key === 'I') {
          e.preventDefault();
          playRepairClink();
          setShowBackpackModal((prev) => !prev);
          return;
        }
        if (e.key === 'Tab' && activeLoc === 'sua_loja' && shopMode !== 'terminal') {
          e.preventDefault();
          playRepairClink();
          setInspectorOpen((prev) => {
            const nextOpen = !prev;
            if (nextOpen) setShowClientModal(false);
            return nextOpen;
          });
          return;
        }
      }

      if (e.key !== 'Escape') return;
      if (guardModal) {
        setGuardModal(null);
        return;
      }
      if (interactiveBenchTool) {
        setInteractiveBenchTool(null);
        return;
      }
      if (showLabelerModal) {
        setShowLabelerModal(false);
        return;
      }
      if (showBackpackModal) {
        setShowBackpackModal(false);
        return;
      }
      if (activeStreetNpcId) {
        setActiveStreetNpcId(null);
        return;
      }
      if (showMap) {
        setShowMap(false);
        return;
      }
      if (activeLoc === 'sua_loja') {
        if (showClientModal) {
          setShowClientModal(false);
        } else if (shopMode === 'terminal') {
          setShopMode('balcao');
        } else if (panelFocus !== 'auto') {
          setPanelFocus('auto');
        } else if (shopMode === 'bancada') {
          setShopMode('balcao');
        } else {
          setActiveLoc(null);
        }
      } else if (activeLoc === 'elevador' || activeLoc === 'elevador_meio') {
        return;
      } else if (activeLoc) {
        setActiveLoc(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeLoc,
    shopMode,
    panelFocus,
    showMap,
    showBackpackModal,
    showLabelerModal,
    showClientModal,
    guardModal,
    interactiveBenchTool,
    activeStreetNpcId,
    inMainMenu,
    state.setupDone,
    state.backpackInventory,
  ]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSfxMuted(next);
  };

  const advanceTime = (hoursToAdd: number) => {
    setState((prev) => {
      const addedMins = Math.round(hoursToAdd * 60);
      const totalMins = Math.max(0, Math.round(prev.hour * 60 + prev.minute) + addedMins);
      const nextDay = prev.day + Math.floor(totalMins / 1440);
      const dayMins = totalMins % 1440;
      const nextHour = Math.floor(dayMins / 60);
      const nextMinute = dayMins % 60;
      const totalIncomePerHour = (prev.properties || []).filter((p) => p.owned).reduce((sum, p) => sum + p.incomePerHour * p.level, 0);
      const earnedEmpire = Math.round(totalIncomePerHour * hoursToAdd);
      if (earnedEmpire > 0) {
        notify(`Império comercial: +Cr$ ${earnedEmpire} gerados.`);
      }
      return {
        ...prev,
        day: nextDay,
        hour: nextHour,
        minute: nextMinute,
        money: prev.money + earnedEmpire,
      };
    });
  };

  const handleBuyProperty = (propertyId: string) => {
    const prop = state.properties.find((p) => p.id === propertyId);
    if (!prop || prop.owned) return;
    if (state.money < prop.cost) {
      playErrorBuzz();
      return notify('Caixa insuficiente para adquirir este imóvel.');
    }
    setState((prev) => ({
      ...prev,
      money: prev.money - prop.cost,
      properties: prev.properties.map((p) => (p.id === propertyId ? { ...p, owned: true } : p)),
    }));
    playCoinChime();
    notify(`Imóvel adquirido: ${prop.name}! Gerando renda passiva.`);
  };

  const handleUpgradeProperty = (propertyId: string) => {
    const prop = state.properties.find((p) => p.id === propertyId);
    if (!prop || !prop.owned) return;
    if (state.money < prop.upgradeCost) {
      playErrorBuzz();
      return notify('Caixa insuficiente para expandir este negócio.');
    }
    setState((prev) => ({
      ...prev,
      money: prev.money - prop.upgradeCost,
      properties: prev.properties.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              level: p.level + 1,
              upgradeCost: Math.round(p.upgradeCost * 1.5),
              incomePerHour: Math.round(p.incomePerHour * 1.35),
            }
          : p,
      ),
    }));
    playCoinChime();
    notify(`${prop.name} expandido para Nível ${prop.level + 1}!`);
  };

  const handleOpenLocation = (locId: LocationId) => {
    playDoorEnter();
    const onStreet = STREET_LOCATIONS.some((s) => s.id === locId);
    if (onStreet) {
      engineRef.current?.teleportTo(locId);
    }
    if (locId === 'elevador' || locId === 'elevador_meio') {
      setElevatorStartDistrict(3);
    }
    setActiveDistrict(3);
    setShowMap(false);
    setActiveLoc(locId);
    if (locId === 'sua_loja') {
      setShopMode('balcao');
      setPanelFocus('auto');
      setPcTab('geral');
      if (!selectedWorkbenchId && state.inventory.length > 0) {
        setSelectedWorkbenchId(state.inventory[0].id);
      }
    }
  };

  const handleSelectShopStation = (nextMode: ShopMode) => {
    setPanelFocus('auto');
    if (nextMode === 'terminal') {
      setPcTab('geral');
      setShopMode('terminal');
    } else if (nextMode === 'vitrine') {
      setPcTab('vitrine');
      setShopMode('terminal');
    } else if (nextMode === 'estoque') {
      setPcTab('estoque');
      setShopMode('terminal');
    } else {
      setShopMode(nextMode);
    }
  };

  // Active items currently resting on the inspection mat (either client's lot or workbench items)
  const workbenchItem =
    state.inventory.find((i) => i.id === selectedWorkbenchId) || state.inventory[0] || null;
  const bancadaItems = (() => {
    const valid = state.inventory.filter((i) => bancadaMatIds.includes(i.id));
    if (workbenchItem && !valid.some((i) => i.id === workbenchItem.id)) {
      return [workbenchItem, ...valid].slice(0, 4);
    }
    if (valid.length > 0) return valid.slice(0, 4);
    return workbenchItem ? [workbenchItem] : [];
  })();

  const selectedClientEntry = client
    ? client.items.find((e) => e.item.id === client.selectedItemId) ?? client.items[0] ?? null
    : null;

  const matItem: InventoryItem | null =
    shopMode === 'balcao'
      ? selectedClientEntry?.item ?? null
      : shopMode === 'bancada'
        ? workbenchItem
        : null;

  const updateMatItem = (updater: (item: InventoryItem) => InventoryItem) => {
    if (shopMode === 'balcao' && client && selectedClientEntry) {
      setClient({
        ...client,
        items: client.items.map((entry) =>
          entry.item.id === selectedClientEntry.item.id
            ? { ...entry, item: updater(entry.item) }
            : entry,
        ),
      });
      return;
    }
    if (workbenchItem) {
      setState((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) => (i.id === workbenchItem.id ? updater(i) : i)),
      }));
    }
  };

  const handleSelectMatItem = (itemId: string) => {
    playRepairClink();
    if (shopMode === 'balcao' && client) {
      setClient((prev) => (prev ? { ...prev, selectedItemId: itemId } : null));
      return;
    }
    if (shopMode === 'bancada') {
      setSelectedWorkbenchId(itemId);
    }
  };

  // Pure execution callbacks (used directly by interactive tool bench or quick-complete)
  const executeInspectLupa = () => {
    if (!matItem) return notify('Nenhum objeto no tapete de inspeção.');
    if (!state.tools.lupa) {
      playErrorBuzz();
      return notify('Lupa não equipada.');
    }
    const wasInspected = matItem.inspectedLupa;
    const repairEst = computeRepairEstimate(matItem, bulletin);
    playRepairClink();
    updateMatItem((item) => ({ ...item, inspectedLupa: true }));
    if (!wasInspected) {
      setState((prev) => ({
        ...prev,
        dailyStats: {
          ...prev.dailyStats,
          inspectedToday: prev.dailyStats.inspectedToday + 1,
        },
      }));
    }
    setPanelFocus('auto');
    const stolenWarn =
      matItem.isStolen && !matItem.forgedLegalLabel
        ? ` · ⚠️ ROUBADO! ${matItem.stolenClue ?? 'Origem suspeita.'}`
        : '';
    notify(
      (repairEst.needsRepair
        ? `Lupa: ${t.conditionLabels[matItem.condition]} · ${matItem.authentic ? 'Lacre íntegro' : 'Adulterado!'} · Vale agora Cr$ ${repairEst.currentValue} · Reparo est. Cr$ ${repairEst.repairCost} · Consertado Cr$ ${repairEst.repairedValue}`
        : `Lupa: ${t.conditionLabels[matItem.condition]} · ${matItem.authentic ? 'Lacre íntegro' : 'Adulterado!'} · Vale agora Cr$ ${repairEst.currentValue}`) +
        stolenWarn,
    );
  };

  const executeScan = () => {
    if (!matItem) return notify('Nenhum objeto no tapete.');
    if (!state.tools.scanner) {
      playErrorBuzz();
      return notify('Compre o Scanner na Oficina de Ferramentas.');
    }
    const wasScanned = matItem.scanned;
    setScanPulse(true);
    playRepairClink();
    updateMatItem((item) => ({ ...item, scanned: true }));
    if (!wasScanned) {
      setState((prev) => ({
        ...prev,
        dailyStats: {
          ...prev.dailyStats,
          inspectedToday: prev.dailyStats.inspectedToday + 1,
        },
      }));
    }
    setPanelFocus('auto');
    notify(
      matItem.internalFault
        ? `Scanner: defeito detectado — ${matItem.internalFault}.`
        : 'Scanner: circuito interno estável.',
    );
  };

  const executeClean = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para limpar.');
    if (shopMode === 'balcao') {
      return notify('Use a Bancada ou selecione o item na Bandeja para limpar.');
    }
    if (matItem.cleaned) return notify('Objeto já foi limpo.');
    if (state.supplies < 1) {
      playErrorBuzz();
      return notify('Sem suprimentos de limpeza.');
    }
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies - 1,
      dailyStats: {
        ...prev.dailyStats,
        preparedToday: prev.dailyStats.preparedToday + 1,
      },
    }));
    updateMatItem((item) => ({
      ...item,
      cleaned: true,
      serviceCost: (item.serviceCost ?? 0) + 10,
    }));
    playRepairClink();
    notify('Limpeza externa concluída (+10% no valor). Não conserta eletrônica.');
  };

  const executeSolder = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para soldar.');
    if (shopMode === 'balcao') {
      return notify('Envie o item para a Bancada para realizar soldagem.');
    }
    if (!state.tools.solda) {
      playErrorBuzz();
      return notify('Compre a Solda na Oficina de Ferramentas.');
    }
    if (state.supplies < 1) {
      playErrorBuzz();
      return notify('Precisa de 1 Suprimento para soldar.');
    }
    setState((prev) => ({
      ...prev,
      supplies: prev.supplies - 1,
      repairedCount: prev.repairedCount + 1,
      dailyStats: {
        ...prev.dailyStats,
        repairedToday: prev.dailyStats.repairedToday + 1,
      },
    }));
    updateMatItem((item) => ({
      ...item,
      repaired: true,
      condition: nextCondition(item.condition),
      internalFault: item.condition === 'worn' ? null : item.internalFault,
      serviceCost: (item.serviceCost ?? 0) + 10,
    }));
    playRepairClink();
    notify('Contatos ressoldados na bancada (-1 Suprimento).');
  };

  const executeReplacePart = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para trocar peça.');
    if (shopMode === 'balcao') {
      return notify('Envie o item para a Bancada para substituir componentes.');
    }
    if (!state.tools.kitReparo) {
      playErrorBuzz();
      return notify('Compre o Kit de Reparo na Oficina.');
    }
    if (state.parts < 1) {
      playErrorBuzz();
      return notify('Sem peças no estoque (compre na Doca ou Ferro-velho).');
    }
    setState((prev) => ({
      ...prev,
      parts: prev.parts - 1,
      repairedCount: prev.repairedCount + 1,
      dailyStats: {
        ...prev.dailyStats,
        repairedToday: prev.dailyStats.repairedToday + 1,
      },
    }));
    updateMatItem((item) => ({
      ...item,
      repaired: true,
      internalFault: null,
      condition: nextCondition(nextCondition(item.condition)),
      serviceCost: (item.serviceCost ?? 0) + 16,
    }));
    playRepairClink();
    notify('Componente substituído (-1 Peça). Estado avançou!');
  };

  // Tool actions (open tactile cursor-tool bench with the selected tool in hand)
  const handleInspectLupa = () => {
    if (!matItem) return notify('Nenhum objeto no tapete de inspeção.');
    if (!state.tools.lupa) {
      playErrorBuzz();
      return notify('Lupa não equipada.');
    }
    setShowExpandedMatModal(false);
    playRepairClink();
    setInteractiveBenchTool('lupa');
  };

  const handleScan = () => {
    if (!matItem) return notify('Nenhum objeto no tapete.');
    if (!state.tools.scanner) {
      playErrorBuzz();
      return notify('Compre o Scanner na Oficina de Ferramentas.');
    }
    setShowExpandedMatModal(false);
    playRepairClink();
    setInteractiveBenchTool('scanner');
  };

  const handleClean = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para limpar.');
    if (shopMode === 'balcao') {
      return notify('Use a Bancada ou selecione o item na Bandeja para limpar.');
    }
    if (matItem.cleaned) return notify('Objeto já foi limpo.');
    if (state.supplies < 1) {
      playErrorBuzz();
      return notify('Sem suprimentos de limpeza.');
    }
    playRepairClink();
    setInteractiveBenchTool('spray');
  };

  const handleSolder = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para soldar.');
    if (shopMode === 'balcao') {
      return notify('Envie o item para a Bancada para realizar soldagem.');
    }
    if (!state.tools.solda) {
      playErrorBuzz();
      return notify('Compre a Solda na Oficina de Ferramentas.');
    }
    if (state.supplies < 1) {
      playErrorBuzz();
      return notify('Precisa de 1 Suprimento para soldar.');
    }
    playRepairClink();
    setInteractiveBenchTool('solder');
  };

  const handleReplacePart = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para trocar peça.');
    if (shopMode === 'balcao') {
      return notify('Envie o item para a Bancada para substituir componentes.');
    }
    if (!state.tools.kitReparo) {
      playErrorBuzz();
      return notify('Compre o Kit de Reparo na Oficina.');
    }
    if (state.parts < 1) {
      playErrorBuzz();
      return notify('Sem peças no estoque (compre na Doca ou Ferro-velho).');
    }
    playRepairClink();
    setInteractiveBenchTool('screwdriver');
  };

  const handleLabel = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para etiquetar.');
    if (shopMode === 'balcao') {
      return notify('Envie o item para a Bancada para usar o Etiquetador.');
    }
    if (!state.tools.etiquetadora) {
      playErrorBuzz();
      return notify('Compre a Etiquetadora na Oficina.');
    }
    playRepairClink();
    setShowLabelerModal(true);
  };

  const handleConfirmLabeler = (mode: 'standard' | 'brand' | 'forge', customText?: string) => {
    if (!workbenchItem) {
      setShowLabelerModal(false);
      return;
    }
    const cost = LABELER_COSTS[mode];
    if (state.money < cost) {
      playErrorBuzz();
      return notify(`Caixa insuficiente (necessário Cr$ ${cost}).`);
    }
    const res = applyLabelerAction(workbenchItem, mode, customText);
    setState((prev) => ({
      ...prev,
      money: prev.money - cost,
      guardHeat: Math.min(100, (prev.guardHeat ?? 0) + res.heatDelta),
      dailyStats: {
        ...prev.dailyStats,
        preparedToday: prev.dailyStats.preparedToday + 1,
      },
      inventory: prev.inventory.map((item) =>
        item.id === workbenchItem.id ? res.updatedItem : item,
      ),
    }));
    setShowLabelerModal(false);
    playCoinChime();
    notify(res.toast);
  };

  const handleDismantleWorkbenchItem = () => {
    if (!workbenchItem) return notify('Selecione um item na Bancada para desmanchar.');
    const targetName = workbenchItem.name;
    const targetId = workbenchItem.id;
    const yieldRes = computeDismantleYield(workbenchItem);
    setState((prev) => ({
      ...prev,
      parts: prev.parts + yieldRes.partsGained,
      supplies: prev.supplies + yieldRes.suppliesGained,
      inventory: prev.inventory.filter((item) => item.id !== targetId),
      dailyStats: {
        ...prev.dailyStats,
        preparedToday: prev.dailyStats.preparedToday + 1,
      },
    }));
    setBancadaMatIds((prev) => prev.filter((id) => id !== targetId));
    setSelectedWorkbenchId(null);
    playRepairClink();
    notify(`${targetName} desmontado em sucata limpa: ${yieldRes.summary}`);
  };

  const handleUnlockHiddenStash = () => {
    if (state.hiddenStashUnlocked) return;
    if (state.money < HIDDEN_STASH_COST) {
      playErrorBuzz();
      return notify(`Caixa insuficiente para instalar o Fundo Falso (Cr$ ${HIDDEN_STASH_COST}).`);
    }
    setState((prev) => ({
      ...prev,
      money: prev.money - HIDDEN_STASH_COST,
      hiddenStashUnlocked: true,
    }));
    playCoinChime();
    notify(`Fundo Falso instalado sob o balcão (oculta até ${HIDDEN_STASH_CAPACITY} itens das vistorias).`);
  };

  const handleToggleHiddenStash = (itemId: string) => {
    const target = state.inventory.find((i) => i.id === itemId);
    if (!target) return;
    if (!state.hiddenStashUnlocked) {
      handleUnlockHiddenStash();
      return;
    }
    const willHide = !target.inHiddenStash;
    if (willHide) {
      const hiddenCount = state.inventory.filter((i) => i.inHiddenStash).length;
      if (hiddenCount >= HIDDEN_STASH_CAPACITY) {
        playErrorBuzz();
        return notify(`Fundo Falso lotado (${HIDDEN_STASH_CAPACITY}/${HIDDEN_STASH_CAPACITY} espaços).`);
      }
    }
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === itemId
          ? {
              ...i,
              inHiddenStash: willHide,
              inVitrine: willHide ? false : i.inVitrine,
            }
          : i,
      ),
    }));
    playRepairClink();
    notify(
      willHide
        ? `${target.name} ocultado no Fundo Falso (fora da vitrine).`
        : `${target.name} devolvido ao estoque visível.`,
    );
  };

  const handleWrap = () => {
    if (!matItem) return notify('Selecione um item na Bandeja ou Bancada para embalar.');
    if (shopMode === 'balcao') {
      return notify('Envie o item para a Bancada para embalar.');
    }
    if (!state.tools.embaladora) {
      playErrorBuzz();
      return notify('Compre a Embaladora na Oficina.');
    }
    if (matItem.wrapped) return notify('Item já está embalado.');
    setState((prev) => ({
      ...prev,
      dailyStats: {
        ...prev.dailyStats,
        preparedToday: prev.dailyStats.preparedToday + 1,
      },
    }));
    updateMatItem((item) => ({
      ...item,
      wrapped: true,
      serviceCost: (item.serviceCost ?? 0) + 3,
    }));
    playRepairClink();
    notify('Item embalado (+18% proteção e apelo comercial).');
  };

  const handleDrinkCoffee = () => {
    if (state.coffeeSipsToday >= COFFEE_CONFIG.maxSipsPerDay) {
      playErrorBuzz();
      return notify(t.coffee.empty);
    }
    if (state.stamina >= state.maxStamina) {
      return notify(t.coffee.fullStamina);
    }
    const nextStam = Math.min(state.maxStamina, state.stamina + COFFEE_CONFIG.staminaGain);
    setState((prev) => ({
      ...prev,
      stamina: nextStam,
      tired: false,
      coffeeSipsToday: prev.coffeeSipsToday + 1,
    }));
    engineRef.current?.setStaminaState(nextStam, false);
    playCoinChime();
    notify(`${t.coffee.drank} (+${COFFEE_CONFIG.staminaGain} ${t.stamina}).`);
  };

  const handleBenchToolAction = (toolKey: keyof ToolState) => {
    if (toolKey === 'lupa') return handleInspectLupa();
    if (toolKey === 'scanner') return handleScan();
    if (toolKey === 'limpador') return handleClean();
    if (toolKey === 'solda') return handleSolder();
    if (toolKey === 'kitReparo') return handleReplacePart();
    if (toolKey === 'etiquetadora') return handleLabel();
    if (toolKey === 'embaladora') return handleWrap();
  };

  const handleInteractBenchObject = (id: BenchObjectId) => {
    if (id === 'door_sign') {
      playRepairClink();
      const nextOpen = !state.shopOpen;
      setState((prev) => ({ ...prev, shopOpen: nextOpen }));
      notify(
        nextOpen
          ? `${t.benchObjects.doorOpen}: loja aberta para atendimento.`
          : `${t.benchObjects.doorClosed}: porta fechada para reparos e organização.`,
      );
    } else if (id === 'door') {
      arrivalTimersRef.current.forEach((idTimer) => window.clearTimeout(idTimer));
      arrivalTimersRef.current = [];
      setArrivingClient(null);
      setActiveLoc(null);
    } else if (id === 'armario') {
      playRepairClink();
      setShowClientModal(false);
      setPanelFocus((prev) => (prev === 'armario' ? 'auto' : 'armario'));
      setInspectorOpen((prev) => !(prev && panelFocus === 'armario'));
    } else if (id === 'pc') {
      setShowClientModal(false);
      handleSelectShopStation('terminal');
    } else if (id === 'vitrine') {
      setShowClientModal(false);
      handleSelectShopStation('vitrine');
    } else if (id === 'bancada') {
      setShowClientModal(false);
      handleSelectShopStation('bancada');
      setInspectorOpen(true);
    } else if (id === 'balcao') {
      handleSelectShopStation('balcao');
    } else if (id === 'mug') {
      handleDrinkCoffee();
    } else if (id === 'radio') {
      const nextRadio = !state.radioOn;
      playRadioStaticClick(nextRadio);
      setState((prev) => ({ ...prev, radioOn: nextRadio }));
      if (!nextRadio) {
        setRadioNews(null);
        notify(t.radioBroadcast.turnedOffMsg);
      } else {
        notify(t.radioBroadcast.turnedOnMsg);
      }
    } else if (id === 'clipboard') {
      playRepairClink();
      setShowClientModal(false);
      setPanelFocus((prev) => (prev === 'tasks' ? 'auto' : 'tasks'));
      setInspectorOpen((prev) => !(prev && panelFocus === 'tasks'));
    } else if (id === 'tray') {
      playRepairClink();
      setShowClientModal(false);
      setPanelFocus((prev) => (prev === 'tray' ? 'auto' : 'tray'));
      setInspectorOpen((prev) => !(prev && panelFocus === 'tray'));
    } else if (id === 'client') {
      if (!client) return;
      playRepairClink();
      setInspectorOpen(false);
      setPanelFocus('auto');
      setShowClientModal((prev) => !prev);
    } else if (id.startsWith('tool_')) {
      const toolKey = id.replace('tool_', '') as keyof ToolState;
      handleBenchToolAction(toolKey);
    }
  };

  const handleStartDialogueTopic = (topic: DialogueTopic) => {
    if (!client) return;
    const rootNode = getDialogueNode(topic.rootNodeId, client, bulletin);
    if (!rootNode) return;
    playRepairClink();
    setInspectorOpen(false);
    setShowClientModal(true);
    setClient({
      ...client,
      activeTopicId: topic.id,
      activeNodeId: rootNode.id,
      dialogue: rootNode.npcText,
      chatHistory: [
        { speaker: 'player', text: topic.openerText },
        { speaker: 'npc', text: rootNode.npcText },
      ],
    });
  };

  const handleSelectDialogueChoice = (choice: DialogueChoice) => {
    if (!client) return;
    const topicId = client.activeTopicId ?? '';
    const alreadyDone = (client.talkedTopics ?? []).includes(topicId);
    const history = client.chatHistory ?? [];

    // Check money cost if offering symbolic Cr$ for scrap parts
    if (choice.costMoney && state.money < choice.costMoney) {
      playErrorBuzz();
      notify(`Caixa insuficiente para pagar Cr$ ${choice.costMoney}.`);
      return;
    }

    // Check mood requirement (e.g. asking Coletor for free scrap parts)
    if (choice.minMood !== undefined && client.mood < choice.minMood) {
      const lowNode = getDialogueNode('collector_scrap_low_mood', client, bulletin);
      if (lowNode) {
        playErrorBuzz();
        setClient({
          ...client,
          activeNodeId: lowNode.id,
          dialogue: lowNode.npcText,
          chatHistory: [
            ...history,
            { speaker: 'player', text: choice.label },
            { speaker: 'npc', text: lowNode.npcText },
          ],
        });
        return;
      }
    }

    const moodDelta = alreadyDone ? 0 : choice.moodDelta ?? 0;
    const nextMood = Math.max(5, Math.min(100, client.mood + moodDelta));

    if (choice.grantParts || choice.costMoney) {
      setState((prev) => ({
        ...prev,
        money: prev.money - (choice.costMoney ?? 0),
        parts: prev.parts + (choice.grantParts ?? 0),
      }));
    }

    const nextNode = choice.nextNodeId
      ? getDialogueNode(
          choice.nextNodeId,
          { ...client, mood: nextMood, scrapClaimed: client.scrapClaimed || Boolean(choice.grantParts) },
          bulletin,
        )
      : null;

    if (choice.grantParts) {
      playCoinChime();
      notify(
        choice.costMoney
          ? `Recebeu +${choice.grantParts} Peças de sucata (-Cr$ ${choice.costMoney}).`
          : `${client.name} deu +${choice.grantParts} Peças de sucata para a bancada!`,
      );
    } else if (moodDelta > 0) {
      playCoinChime();
    } else {
      playRepairClink();
    }

    const updatedHistory = nextNode
      ? [
          ...history,
          { speaker: 'player' as const, text: choice.label },
          { speaker: 'npc' as const, text: nextNode.npcText },
        ]
      : [...history, { speaker: 'player' as const, text: choice.label }];

    const nextTalked =
      !nextNode && topicId && !alreadyDone
        ? [...(client.talkedTopics ?? []), topicId]
        : client.talkedTopics ?? [];

    setClient({
      ...client,
      mood: nextMood,
      scrapClaimed: client.scrapClaimed || Boolean(choice.grantParts),
      activeTopicId: nextNode ? topicId : null,
      activeNodeId: nextNode ? nextNode.id : null,
      dialogue: nextNode ? nextNode.npcText : client.dialogue,
      chatHistory: updatedHistory,
      talkedTopics: nextTalked,
    });
  };

  const handleInspectContextual = () => {
    if (!selectedClientEntry) return;
    if (!selectedClientEntry.item.inspectedLupa) {
      handleInspectLupa();
      return;
    }
    if (!selectedClientEntry.item.scanned) {
      handleScan();
      return;
    }
    notify('Inspeção completa já realizada neste objeto.');
  };

  // Counter Client Deal Logic (custom typed Cr$, up to 3 attempts, driven by client Mood)
  const handleSubmitCustomOffer = () => {
    if (!client) return;
    if (client.negotiationAttempts >= client.maxNegotiationAttempts) {
      playErrorBuzz();
      return notify(`Limite de ${client.maxNegotiationAttempts} negociações atingido com ${client.name}.`);
    }

    const proposed = Math.round(Number(offerInput));
    if (!Number.isFinite(proposed) || proposed <= 0) {
      playErrorBuzz();
      return notify('Digite um valor válido em Cr$ para negociar.');
    }

    const isLot = offerScope === 'lot' && client.items.length > 1;
    const selEntry = selectedClientEntry ?? client.items[0];
    if (!selEntry) return;

    const currentPrice = isLot
      ? client.items.reduce((sum, e) => sum + e.offerPrice, 0)
      : selEntry.offerPrice;
    const nextAttempts = client.negotiationAttempts + 1;

    const applyNewTotalToEntries = (newTotal: number) => {
      if (!isLot) {
        return client.items.map((entry) =>
          entry.item.id === selEntry.item.id ? { ...entry, offerPrice: Math.max(8, newTotal) } : entry,
        );
      }
      const oldTotal = Math.max(1, currentPrice);
      const scaled = client.items.map((entry) => ({
        ...entry,
        offerPrice: Math.max(8, Math.round((entry.offerPrice / oldTotal) * newTotal)),
      }));
      const diff = newTotal - scaled.reduce((s, e) => s + e.offerPrice, 0);
      if (scaled.length > 0 && diff !== 0) {
        scaled[0] = { ...scaled[0], offerPrice: Math.max(8, scaled[0].offerPrice + diff) };
      }
      return scaled;
    };

    const repBonus = getReputationBargainBonus(state.reputationStars ?? 1);

    if (client.mode === 'sell_to_shop') {
      // Better mood => client accepts steeper discounts (up to ~36% off at 100% mood vs ~9% at 10% mood) + Reputation bonus (+5% per star!)
      const maxDiscountPct = 0.06 + (client.mood / 100) * 0.30 + repBonus;
      const minAcceptable = Math.max(8, Math.round(currentPrice * (1 - maxDiscountPct)));

      if (proposed >= minAcceptable) {
        const closeness =
          currentPrice <= minAcceptable
            ? 1
            : Math.min(1, (proposed - minAcceptable) / (currentPrice - minAcceptable));
        const moodDelta = proposed >= currentPrice ? 10 : closeness >= 0.65 ? 4 : closeness >= 0.3 ? 0 : -6;
        const nextMood = Math.max(5, Math.min(100, client.mood + moodDelta));
        const nextItems = applyNewTotalToEntries(proposed);
        playCoinChime();
        setClient({
          ...client,
          mood: nextMood,
          negotiationAttempts: nextAttempts,
          patience: Math.max(0, client.maxNegotiationAttempts - nextAttempts),
          items: nextItems,
          dialogue: `Fechado! Aceito Cr$ ${proposed} ${isLot ? 'pelo lote' : `por ${selEntry.item.name}`}.`,
        });
        notify(`${client.name} aceitou sua oferta de Cr$ ${proposed}!`);
      } else {
        const harsh = proposed < minAcceptable * 0.78;
        const moodDrop = harsh ? 28 : 16;
        const nextMood = Math.max(0, client.mood - moodDrop);
        if (nextMood <= 0) {
          playErrorBuzz();
          const repUpdate = applyReputationDelta(state.reputationStars ?? 1, state.reputationPoints ?? 0, -10);
          setState((prev) => ({
            ...prev,
            reputationStars: repUpdate.nextStars,
            reputationPoints: repUpdate.nextPoints,
            reputationPointsToNext: repUpdate.pointsToNext,
          }));
          setClient(null);
          notify(`${client.name} perdeu o humor com a oferta baixa e foi embora. (${repUpdate.log})`);
          return;
        }
        const counterPrice = harsh
          ? currentPrice
          : Math.max(minAcceptable, Math.round((currentPrice + minAcceptable) / 2));
        const nextItems = applyNewTotalToEntries(counterPrice);
        playErrorBuzz();
        setClient({
          ...client,
          mood: nextMood,
          negotiationAttempts: nextAttempts,
          patience: Math.max(0, client.maxNegotiationAttempts - nextAttempts),
          items: nextItems,
          dialogue:
            nextAttempts >= client.maxNegotiationAttempts
              ? `Recuso Cr$ ${proposed}. Já foram 3 tentativas — meu preço final fica em Cr$ ${counterPrice}.`
              : harsh
                ? `Cr$ ${proposed} está baixo demais! Só consigo manter Cr$ ${counterPrice}.`
                : `Cr$ ${proposed} não dá, mas abaixo para Cr$ ${counterPrice}.`,
        });
        notify(`${client.name} recusou Cr$ ${proposed} (${nextAttempts}/${client.maxNegotiationAttempts}).`);
      }
      return;
    }

    // buy_from_vitrine: player asks for MORE money; better mood + shop reputation => client pays more
    const maxIncreasePct = 0.06 + (client.mood / 100) * 0.30 + repBonus;
    const maxAcceptable = Math.round(currentPrice * (1 + maxIncreasePct));

    if (proposed <= maxAcceptable) {
      const stretch =
        maxAcceptable <= currentPrice
          ? 0
          : Math.max(0, (proposed - currentPrice) / (maxAcceptable - currentPrice));
      const moodDelta = proposed <= currentPrice ? 8 : stretch <= 0.4 ? 2 : -5;
      const nextMood = Math.max(5, Math.min(100, client.mood + moodDelta));
      const nextItems = applyNewTotalToEntries(proposed);
      playCoinChime();
      setClient({
        ...client,
        mood: nextMood,
        negotiationAttempts: nextAttempts,
        patience: Math.max(0, client.maxNegotiationAttempts - nextAttempts),
        items: nextItems,
        dialogue: `Tudo bem, pago Cr$ ${proposed} ${isLot ? 'por tudo' : `por ${selEntry.item.name}`}.`,
      });
      notify(`${client.name} aceitou pagar Cr$ ${proposed}!`);
    } else {
      const harsh = proposed > maxAcceptable * 1.24;
      const moodDrop = harsh ? 28 : 16;
      const nextMood = Math.max(0, client.mood - moodDrop);
      if (nextMood <= 0) {
        playErrorBuzz();
        const repUpdate = applyReputationDelta(state.reputationStars ?? 1, state.reputationPoints ?? 0, -10);
        setState((prev) => ({
          ...prev,
          reputationStars: repUpdate.nextStars,
          reputationPoints: repUpdate.nextPoints,
          reputationPointsToNext: repUpdate.pointsToNext,
        }));
        setClient(null);
        notify(`${client.name} perdeu o humor com a contraproposta e desistiu. (${repUpdate.log})`);
        return;
      }
      const counterPrice = harsh
        ? currentPrice
        : Math.min(maxAcceptable, Math.round((currentPrice + maxAcceptable) / 2));
      const nextItems = applyNewTotalToEntries(counterPrice);
      playErrorBuzz();
      setClient({
        ...client,
        mood: nextMood,
        negotiationAttempts: nextAttempts,
        patience: Math.max(0, client.maxNegotiationAttempts - nextAttempts),
        items: nextItems,
        dialogue:
          nextAttempts >= client.maxNegotiationAttempts
            ? `Recuso Cr$ ${proposed}. Última oferta após 3 tentativas: Cr$ ${counterPrice}.`
            : harsh
              ? `Cr$ ${proposed} é caro demais! Fico em Cr$ ${counterPrice}.`
              : `Cr$ ${proposed} passa do meu orçamento, subo para Cr$ ${counterPrice}.`,
      });
      notify(`${client.name} recusou Cr$ ${proposed} (${nextAttempts}/${client.maxNegotiationAttempts}).`);
    }
  };

  const handleAcceptSingleClientItem = (targetItemId?: string) => {
    if (!client) return;
    const entry =
      (targetItemId ? client.items.find((e) => e.item.id === targetItemId) : selectedClientEntry) ??
      client.items[0];
    if (!entry) return;

    if (client.mode === 'buy_from_vitrine') {
      setState((prev) => ({
        ...prev,
        money: prev.money + entry.offerPrice,
        soldCount: prev.soldCount + 1,
        dailyStats: {
          ...prev.dailyStats,
          soldToday: prev.dailyStats.soldToday + 1,
        },
        inventory: prev.inventory.filter((i) => i.id !== entry.item.id),
      }));
      playCoinChime();
      notify(`Vendido para ${client.name}: ${entry.item.name} (+Cr$ ${entry.offerPrice})`);
    } else {
      if (state.money < entry.offerPrice) {
        playErrorBuzz();
        return notify('Caixa insuficiente para comprar este objeto.');
      }
      const acquiredItem: InventoryItem = {
        ...entry.item,
        acquisitionCost: entry.offerPrice,
        serviceCost: entry.item.serviceCost ?? 0,
      };
      setState((prev) => ({
        ...prev,
        money: prev.money - entry.offerPrice,
        inventory: [acquiredItem, ...prev.inventory],
      }));
      setSelectedWorkbenchId(acquiredItem.id);
      playCoinChime();
      notify(`Comprado: ${acquiredItem.name} (-Cr$ ${entry.offerPrice})`);
    }

    const remaining = client.items.filter((e) => e.item.id !== entry.item.id);

    // Reputation reward for individual trade
    const repDelta = client.mood >= 70 ? 8 : client.mood >= 45 ? 5 : 2;
    const repUpdate = applyReputationDelta(state.reputationStars ?? 1, state.reputationPoints ?? 0, repDelta);
    setState((prev) => ({
      ...prev,
      reputationStars: repUpdate.nextStars,
      reputationPoints: repUpdate.nextPoints,
      reputationPointsToNext: repUpdate.pointsToNext,
    }));
    if (repUpdate.leveledUp) {
      notify(repUpdate.log);
    }

    if (remaining.length === 0) {
      const affinityBoost = client.mood >= 70 ? 10 : 5;
      const mem =
        client.mode === 'buy_from_vitrine'
          ? `Comprou ${entry.item.name} da vitrine por Cr$ ${entry.offerPrice}.`
          : `Vendeu ${entry.item.name} na bancada por Cr$ ${entry.offerPrice}.`;
      setState((prev) => {
        const relRes = client.relId
          ? recordNpcRelationshipMemory(prev.npcRelationships || {}, client.relId, affinityBoost, mem, {
              dealAmount: entry.offerPrice,
            })
          : null;
        return {
          ...prev,
          dealsSinceInspection: (prev.dealsSinceInspection ?? 0) + 1,
          npcRelationships: relRes ? relRes.updatedRelationships : prev.npcRelationships,
        };
      });
      advanceTime(1);
      setClient(null);
    } else {
      setClient({
        ...client,
        items: remaining,
        selectedItemId: remaining[0].item.id,
      });
    }
  };

  const handleAcceptAllClientItems = () => {
    if (!client || client.items.length === 0) return;
    const totalOffer = client.items.reduce((sum, e) => sum + e.offerPrice, 0);

    if (client.mode === 'buy_from_vitrine') {
      const soldIds = new Set(client.items.map((e) => e.item.id));
      setState((prev) => ({
        ...prev,
        money: prev.money + totalOffer,
        soldCount: prev.soldCount + client.items.length,
        dailyStats: {
          ...prev.dailyStats,
          soldToday: prev.dailyStats.soldToday + client.items.length,
        },
        inventory: prev.inventory.filter((i) => !soldIds.has(i.id)),
      }));
      playCoinChime();
      notify(
        `Vendido para ${client.name} (${client.items.length} ${client.items.length === 1 ? 'item' : 'itens'}): +Cr$ ${totalOffer}`,
      );
    } else {
      if (state.money < totalOffer) {
        playErrorBuzz();
        return notify(
          `Caixa insuficiente para tudo (Cr$ ${totalOffer}). Selecione um objeto individual na bancada.`,
        );
      }
      const acquiredItems: InventoryItem[] = client.items.map((entry) => ({
        ...entry.item,
        acquisitionCost: entry.offerPrice,
        serviceCost: entry.item.serviceCost ?? 0,
      }));
      setState((prev) => ({
        ...prev,
        money: prev.money - totalOffer,
        inventory: [...acquiredItems, ...prev.inventory],
      }));
      setSelectedWorkbenchId(acquiredItems[0].id);
      playCoinChime();
      notify(
        `Registrado no estoque (${acquiredItems.length} ${acquiredItems.length === 1 ? 'item' : 'itens'}): -Cr$ ${totalOffer}`,
      );
    }
    advanceTime(1);

    const affinityBoost = client.mood >= 70 ? 14 : 7;
    const mem =
      client.mode === 'buy_from_vitrine'
        ? `Comprou lote de ${client.items.length} itens da vitrine por Cr$ ${totalOffer}.`
        : `Vendeu lote de ${client.items.length} peças na bancada por Cr$ ${totalOffer}.`;
    setState((prev) => {
      const relRes = client.relId
        ? recordNpcRelationshipMemory(prev.npcRelationships || {}, client.relId, affinityBoost, mem, {
            dealAmount: totalOffer,
          })
        : null;
      return {
        ...prev,
        dealsSinceInspection: (prev.dealsSinceInspection ?? 0) + 1,
        npcRelationships: relRes ? relRes.updatedRelationships : prev.npcRelationships,
      };
    });

    // Reputation reward based on client satisfaction & fair dealing
    const repDelta = client.mood >= 70 ? 12 : client.mood >= 45 ? 7 : 3;
    const repUpdate = applyReputationDelta(state.reputationStars ?? 1, state.reputationPoints ?? 0, repDelta);
    setState((prev) => ({
      ...prev,
      reputationStars: repUpdate.nextStars,
      reputationPoints: repUpdate.nextPoints,
      reputationPointsToNext: repUpdate.pointsToNext,
    }));
    if (repUpdate.leveledUp) {
      notify(repUpdate.log);
    }

    setClient(null);
  };

  const handleDeclineSingleClientItem = (targetItemId?: string) => {
    if (!client) return;
    const entry =
      (targetItemId ? client.items.find((e) => e.item.id === targetItemId) : selectedClientEntry) ??
      client.items[0];
    if (!entry) return;
    const remaining = client.items.filter((e) => e.item.id !== entry.item.id);

    if (remaining.length === 0) {
      setClient(null);
      notify(`Negociação encerrada com ${client.name}.`);
      return;
    }
    playRepairClink();
    setClient({
      ...client,
      items: remaining,
      selectedItemId: remaining[0].item.id,
    });
    notify(`${entry.item.name} retirado da bancada.`);
  };

  const handleEndShift = () => {
    const nextBulletin = BULLETINS[state.day % BULLETINS.length];
    const paidMoney = Math.max(0, state.money - state.rentPerDay);
    const rentMsg =
      state.money >= state.rentPerDay
        ? `Aluguel de Cr$ ${state.rentPerDay} pago. Novo boletim ativo: "${nextBulletin.headline}".`
        : `Caixa não cobriu todo o aluguel (Cr$ ${state.rentPerDay}); saldo zerado para o próximo dia.`;

    setState((prev) => ({
      ...prev,
      day: prev.day + 1,
      hour: 8,
      minute: 0,
      money: paidMoney,
      stamina: prev.maxStamina,
      tired: false,
      coffeeSipsToday: 0,
      dailyStats: { ...DEFAULT_DAILY_STATS },
      activeBulletinId: nextBulletin.id,
      guardHeat: Math.max(0, (prev.guardHeat ?? 0) - 15),
      lastSummary: rentMsg,
    }));
    engineRef.current?.setStaminaState(state.maxStamina, false);
    setClient(null);
    setPanelFocus('auto');
    playDoorEnter();
    notify(`Expediente encerrado. Dia ${state.day + 1} iniciado.`);
  };

  const handleReportSuspectToGuard = () => {
    if (!client || client.mode !== 'sell_to_shop') return;
    const outcome = computeSuspectReportReward(client, state.wantedAlert);
    if (outcome.stolenNames.length === 0) {
      playErrorBuzz();
      return notify('Passe a Lupa para comprovar item roubado antes de acionar a Guarda.');
    }
    const repUpdate = applyReputationDelta(
      state.reputationStars ?? 1,
      state.reputationPoints ?? 0,
      outcome.rewardReputation,
    );
    setState((prev) => {
      const relRes = recordNpcRelationshipMemory(
        prev.npcRelationships || {},
        'guarda_distrito',
        10,
        `Delatou suspeito com carga roubada (${outcome.stolenNames.join(', ')}) no Box 07.`,
      );
      return {
        ...prev,
        money: prev.money + outcome.rewardMoney,
        guardHeat: Math.max(0, (prev.guardHeat ?? 0) + outcome.heatDelta),
        wantedAlert: outcome.matchedAlert ? null : prev.wantedAlert,
        reputationStars: repUpdate.nextStars,
        reputationPoints: repUpdate.nextPoints,
        reputationPointsToNext: repUpdate.pointsToNext,
        npcRelationships: relRes.updatedRelationships,
      };
    });
    setClient(null);
    playCoinChime();
    notify(
      `Sgt. Braga recolheu ${outcome.stolenNames.join(', ')}! Recompensa: +Cr$ ${outcome.rewardMoney} (+${outcome.rewardReputation} pts Reputação).`,
    );
  };

  const startClientArrival = (nextClient: ClientEncounter) => {
    arrivalTimersRef.current.forEach((idTimer) => window.clearTimeout(idTimer));
    arrivalTimersRef.current = [];
    setShopMode('balcao');
    setPanelFocus('auto');
    setShowClientModal(false);
    setInspectorOpen(false);
    setArrivingClient(nextClient);
    playDoorEnter();

    [260, 500, 740, 980].forEach((ms) => {
      const tId = window.setTimeout(() => playStepClick(), ms);
      arrivalTimersRef.current.push(tId);
    });

    const arriveId = window.setTimeout(() => {
      arrivalTimersRef.current = [];
      setArrivingClient(null);
      setClientState(nextClient);
      playRepairClink();
      notify(`${nextClient.name} chegou ao balcão.`);
    }, 1350);
    arrivalTimersRef.current.push(arriveId);
  };

  const handleCallNextClient = () => {
    if (!state.shopOpen) {
      playErrorBuzz();
      return notify('Abra a porta da loja primeiro para atender clientes.');
    }
    if (client !== null || arrivingClient !== null) {
      playErrorBuzz();
      return notify('Já há um cliente entrando ou no balcão.');
    }

    const guardEvent = shouldTriggerGuardEvent(state);
    if (guardEvent === 'wanted_alert') {
      const alert = generateWantedAlert(state.day);
      setState((prev) => ({ ...prev, wantedAlert: alert, dealsSinceInspection: 0 }));
      setGuardModal({ kind: 'alert', alert });
      playDoorEnter();
      notify('Sgt. Braga passou no Box 07 com um informe policial.');
      return;
    }

    if (guardEvent === 'inspection') {
      const outcome = evaluateGuardInspection(state, (item) => computeItemValue(item, bulletin).total);
      const repUpdate = applyReputationDelta(
        state.reputationStars ?? 1,
        state.reputationPoints ?? 0,
        outcome.report.reputationDelta,
      );
      const confiscatedSet = new Set(outcome.confiscatedIds);
      const stripSet = new Set(outcome.stripFromVitrineIds);

      setState((prev) => ({
        ...prev,
        money: Math.max(0, prev.money - outcome.report.totalFine),
        inventory: prev.inventory
          .filter((i) => !confiscatedSet.has(i.id))
          .map((i) => (stripSet.has(i.id) ? { ...i, inVitrine: false } : i)),
        guardHeat: outcome.nextHeat,
        lastInspectionDay: prev.day,
        dealsSinceInspection: 0,
        reputationStars: repUpdate.nextStars,
        reputationPoints: repUpdate.nextPoints,
        reputationPointsToNext: repUpdate.pointsToNext,
      }));
      if (selectedWorkbenchId && confiscatedSet.has(selectedWorkbenchId)) {
        setSelectedWorkbenchId(null);
      }
      setBancadaMatIds((prev) => prev.filter((id) => !confiscatedSet.has(id)));
      setGuardModal({ kind: 'inspection', report: outcome.report });
      if (outcome.report.cleanPass) {
        playCoinChime();
        notify('Vistoria da Guarda concluída sem irregularidades!');
      } else {
        playErrorBuzz();
        notify(`Vistoria UV aplicou multa de Cr$ ${outcome.report.totalFine}.`);
      }
      return;
    }

    startClientArrival(generateClientEncounter(state));
  };

  const handleScavengeDump = () => {
    if (state.stamina < 18) {
      playErrorBuzz();
      return notify('Fôlego baixo. Descanse no Bar dos Coletores.');
    }
    const nextStam = Math.max(0, state.stamina - 18);
    const nextTired = nextStam < 10;
    engineRef.current?.setStaminaState(nextStam, nextTired);

    const foundParts = Math.random() < 0.7 ? 2 : 1;
    const foundSup = Math.random() < 0.5 ? 1 : 0;
    const capacity = BACKPACK_CONFIG[state.backpackTier].capacity;
    const isBackpackFull = state.backpackInventory.length >= capacity;

    const foundTpl =
      !isBackpackFull && Math.random() < 0.55 ? DUMP_FINDS[Math.floor(Math.random() * DUMP_FINDS.length)] : null;
    const item: InventoryItem | null = foundTpl
      ? {
          ...foundTpl,
          id: `dump-${Date.now()}`,
          inVitrine: false,
          listedPrice: foundTpl.baseValue,
          acquisitionCost: 0,
          serviceCost: 0,
          inspectedLupa: false,
          scanned: false,
          cleaned: false,
          repaired: false,
          labeled: false,
          wrapped: false,
        }
      : null;

    setState((prev) => ({
      ...prev,
      stamina: nextStam,
      tired: nextTired,
      parts: prev.parts + foundParts,
      supplies: prev.supplies + foundSup,
      backpackInventory: item ? [item, ...prev.backpackInventory] : prev.backpackInventory,
    }));
    advanceTime(1);
    playRepairClink();
    notify(
      item
        ? `Coletado no Lixão: +${foundParts} peças e ${item.name} (guardado na Mochila).`
        : isBackpackFull && foundTpl
          ? `Coletado no Lixão: +${foundParts} peças (Mochila cheia, item descartado!).`
          : `Coletado no Lixão: +${foundParts} peças${foundSup ? ' e +1 suprimento' : ''}.`,
    );
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `undermarket_setor07_dia${state.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as GameState;
        if (typeof parsed.money === 'number' && Array.isArray(parsed.inventory)) {
          setState(parsed);
          engineRef.current?.setStaminaState(parsed.stamina ?? 100, Boolean(parsed.tired));
          playCoinChime();
          notify('Save importado.');
        }
      } catch {
        playErrorBuzz();
        notify('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetSave = () => {
    const fresh = createDefaultState();
    setState(fresh);
    setClient(null);
    engineRef.current?.setStaminaState(fresh.stamina, false);
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
    notify('Novo save iniciado.');
  };

  const conditionClass = (c: InventoryItem['condition']) => {
    if (c === 'broken') return 'um-state-broken';
    if (c === 'worn') return 'um-state-worn';
    if (c === 'good') return 'um-state-good';
    return 'um-state-mint';
  };

  const vitrineItems = state.inventory.filter((i) => i.inVitrine && !i.inHiddenStash);
  const hiddenStashCount = state.inventory.filter((i) => i.inHiddenStash).length;
  const guardHeat = state.guardHeat ?? 0;
  const staminaPct = Math.max(0, Math.min(100, Math.round((state.stamina / state.maxStamina) * 100)));
  const staminaColor = state.tired ? '#A84742' : staminaPct < 35 ? '#E29A3C' : '#79883D';
  const matAppraisal = matItem ? computeItemValue(matItem, bulletin) : null;
  const matRepairEstimate = matItem ? computeRepairEstimate(matItem, bulletin) : null;

  return (
    <div className={`um-shell ${state.blackoutActive ? 'is-blackout' : ''}`}>
      {inMainMenu && (
        <MainMenu
          onContinue={() => {
            setInMainMenu(false);
          }}
          onNewGame={() => {
            const fresh = createDefaultState();
            window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(fresh));
            setState(fresh);
            setClient(null);
            setInMainMenu(false);
          }}
          onLoadGame={(loadedState) => {
            setState((prev) => ({ ...prev, ...loadedState }));
            setInMainMenu(false);
          }}
          currentLanguage={state.language}
          onLanguageChange={(lang) => {
            setState((prev) => ({ ...prev, language: lang }));
          }}
        />
      )}
      {/* Clean Minimal Single-Row Top Bar: Avatar Left · Core Vitals Center · Map & System Menu Right */}
      <header className="um-topbar">
        <div className="um-topbar-brand" ref={profileMenuRef}>
          <button
            type="button"
            className={`um-avatar-btn ${showProfileMenu ? 'is-active' : ''}`}
            aria-label="Ficha do personagem"
            title={`${state.playerName || 'Ficha do personagem'} · Ver status ou renomear`}
            onClick={() => {
              setShowSettingsMenu(false);
              setShowProfileMenu((prev) => {
                if (prev) setEditingProfileNames(false);
                return !prev;
              });
            }}
          >
            <PixelPlayerAvatar size={32} name={state.playerName} appearance={state.playerAppearance} />
          </button>

          {showProfileMenu && (
            <div className="um-dropdown-panel is-left" role="dialog" aria-label="Ficha do Personagem">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 4,
                    overflow: 'hidden',
                    flexShrink: 0,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.7)',
                  }}
                  title="Retrato em moldura de madeira de demolição (Carvalho Jr.)"
                >
                  <PixelPlayerPortrait size={58} name={state.playerName} showFrame={true} appearance={state.playerAppearance} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <span className="um-ctx-kicker" style={{ color: '#57C8C5' }}>
                    Ficha do Jogador
                  </span>
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: 'var(--text-main)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {state.playerName || 'Jovem Herdeiro'}
                  </div>
                  <div className="um-meta-line" style={{ marginTop: 1 }}>
                    {state.shopName}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  padding: '8px 10px',
                  background: 'var(--bg-void)',
                  border: '1px solid var(--border-steel)',
                  borderRadius: 2,
                }}
              >
                <div className="um-ctx-kv" style={{ fontSize: 12 }}>
                  <span>Idade</span>
                  <span className="um-ctx-kv-val">{state.playerAge ?? 19} anos</span>
                </div>
                <div className="um-ctx-kv" style={{ fontSize: 12 }}>
                  <span>Dinheiro</span>
                  <span className="um-ctx-kv-val" style={{ color: '#E29A3C' }}>
                    Cr$ {state.money}
                  </span>
                </div>
                <div className="um-ctx-kv" style={{ fontSize: 12 }}>
                  <span>Energia ({t.stamina})</span>
                  <span className="um-ctx-kv-val" style={{ color: staminaColor }}>
                    {staminaPct}%
                  </span>
                </div>
                <div className="um-stamina-track" style={{ width: '100%', height: 7 }}>
                  <div
                    className="um-stamina-fill"
                    style={{ width: `${staminaPct}%`, backgroundColor: staminaColor }}
                  />
                </div>
                <div className="um-ctx-kv" style={{ fontSize: 11, marginTop: 2 }}>
                  <span>Estoque de reparo</span>
                  <span className="um-ctx-kv-val">
                    {state.parts} Peças · {state.supplies} Supr.
                  </span>
                </div>
                <div className="um-ctx-kv" style={{ fontSize: 11, marginTop: 2 }}>
                  <span>Reputação da Loja</span>
                  <span className="um-ctx-kv-val" style={{ color: '#FCD34D' }}>
                    {'★'.repeat(state.reputationStars ?? 1)}{'☆'.repeat(5 - (state.reputationStars ?? 1))} ({state.reputationStars ?? 1}/5)
                  </span>
                </div>
                <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                  <span>Bônus de Barganha</span>
                  <span className="um-ctx-kv-val" style={{ color: '#58E088' }}>
                    +{((state.reputationStars ?? 1) - 1) * 5}%
                  </span>
                </div>
                <div className="um-ctx-kv" style={{ fontSize: 10 }}>
                  <span>Progresso da Estrela</span>
                  <span className="um-ctx-kv-val">
                    {state.reputationPoints ?? 0} / {state.reputationPointsToNext ?? 100} pts
                  </span>
                </div>
              </div>

              {!editingProfileNames ? (
                <button
                  type="button"
                  className="um-btn"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => {
                    setDraftPlayerName(state.playerName);
                    setDraftShopName(state.shopName);
                    setEditingProfileNames(true);
                  }}
                >
                  <PencilLine size={13} />
                  <span>Editar nome / loja</span>
                </button>
              ) : (
                <form
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    padding: '8px 10px',
                    background: 'var(--bg-void)',
                    border: '1px solid var(--accent-cyan)',
                    borderRadius: 2,
                  }}
                  onKeyDown={(e) => e.stopPropagation()}
                  onKeyUp={(e) => e.stopPropagation()}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanPlayer = draftPlayerName.trim() || 'Davi';
                    const cleanShop = draftShopName.trim() || 'SUA LOJA · BOX 07';
                    setState((p) => ({
                      ...p,
                      playerName: cleanPlayer,
                      shopName: cleanShop,
                    }));
                    setEditingProfileNames(false);
                    playStepClick();
                    notify(`Atualizado: ${cleanPlayer} · "${cleanShop}"`);
                  }}
                >
                  <label htmlFor="edit-player-name" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Nome do personagem
                  </label>
                  <input
                    id="edit-player-name"
                    className="um-input"
                    maxLength={28}
                    value={draftPlayerName}
                    onChange={(e) => setDraftPlayerName(e.target.value)}
                  />
                  <label htmlFor="edit-shop-name" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Letreiro / nome da loja
                  </label>
                  <input
                    id="edit-shop-name"
                    className="um-input"
                    maxLength={36}
                    value={draftShopName}
                    onChange={(e) => setDraftShopName(e.target.value)}
                  />
                  <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', marginTop: 2 }}>
                    <button
                      type="button"
                      className="um-btn"
                      style={{ padding: '4px 9px', fontSize: 11 }}
                      onClick={() => setEditingProfileNames(false)}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="um-btn um-btn-primary"
                      style={{ padding: '4px 10px', fontSize: 11 }}
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>

        <div className="um-hud-strip" aria-label="Status">
          <span className="um-hud-pill">
            <strong>{t.day} {state.day}</strong>
            <span style={{ color: 'var(--text-muted)' }}>·</span>
            <span>{formatClock(state.hour, state.minute)}</span>
          </span>

          <span className="um-hud-pill is-money">
            {t.money} {state.money}
          </span>

          <span
            className="um-hud-pill um-hud-metric"
            title={`${t.stamina}: ${staminaPct}%`}
          >
            <span style={{ color: state.tired ? '#DF7B75' : 'var(--text-muted)', fontSize: 11 }}>
              {state.tired ? t.tired : t.stamina}
            </span>
            <span className="um-stamina-track" aria-hidden="true">
              <span
                className="um-stamina-fill"
                style={{ display: 'block', width: `${staminaPct}%`, backgroundColor: staminaColor }}
              />
            </span>
            <strong style={{ fontSize: 11, color: staminaColor }}>{staminaPct}%</strong>
          </span>

          <span
            className="um-hud-pill"
            title={`Reputação: ${state.reputationStars ?? 1}/5 Estrelas (+${((state.reputationStars ?? 1) - 1) * 5}% barganha) · Peças: ${state.parts} · Supr.: ${state.supplies}`}
            style={{ color: '#FCD34D', cursor: 'help' }}
          >
            <span>★ {state.reputationStars ?? 1}</span>
          </span>
        </div>

        <div className="um-actions">
          {activeLoc === 'sua_loja' && (
            <button type="button" className="um-btn" onClick={() => setActiveLoc(null)}>
              <X size={14} />
              <span>Rua</span>
            </button>
          )}
          <button
            type="button"
            className="um-btn um-btn-cyan"
            onClick={handleEndShift}
            title={`Encerrar o dia, pagar aluguel diário (Cr$ ${state.rentPerDay}) e iniciar o Dia ${state.day + 1} às 08:00`}
          >
            <Moon size={14} />
            <span>Encerrar Dia</span>
          </button>
          <button
            type="button"
            className={`um-btn ${showQuickGuide ? 'um-btn-cyan' : ''}`}
            onClick={() => {
              setShowProfileMenu(false);
              setShowSettingsMenu(false);
              setShowQuickGuide(true);
            }}
            title="Abrir Guia Rápido: onde fica cada coisa, história e controles"
          >
            <HelpCircle size={14} />
            <span>Guia</span>
          </button>
          <button
            type="button"
            className="um-btn um-btn-primary"
            onClick={() => setShowMap(true)}
            title={t.mapLocal}
          >
            <MapPin size={14} />
            <span>Mapa</span>
          </button>

          <div className="um-dropdown-anchor" ref={settingsMenuRef}>
            <button
              type="button"
              className={`um-btn ${showSettingsMenu ? 'um-btn-cyan' : ''}`}
              aria-label="Menu e Configurações"
              title="Menu e Configurações"
              onClick={() => {
                setShowProfileMenu(false);
                setShowSettingsMenu((prev) => !prev);
              }}
            >
              <Settings size={15} />
              <span>Menu</span>
            </button>

            {showSettingsMenu && (
              <div className="um-dropdown-panel is-right" role="dialog" aria-label="Menu do Sistema">
                <span className="um-ctx-kicker" style={{ color: '#57C8C5' }}>
                  Menu &amp; Sistema
                </span>

                <button
                  type="button"
                  className="um-btn um-btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => {
                    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
                    playCoinChime();
                    notify('Jogo salvo localmente.');
                    setShowSettingsMenu(false);
                  }}
                >
                  <Save size={14} />
                  {t.save}
                </button>

                <button
                  type="button"
                  className={`um-btn ${state.blackoutActive ? 'um-btn-primary' : ''}`}
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => {
                    const next = !state.blackoutActive;
                    setState((p) => ({
                      ...p,
                      blackoutActive: next,
                      activeBulletinId: next ? 'bol-blackout' : BULLETINS[0].id,
                    }));
                    playRadioStaticClick(next);
                    notify(next ? '⚡ APAGÃO GERAL ATIVADO! Refletores apagados no Distrito 3.' : 'Energia normalizada na subestação.');
                    setShowSettingsMenu(false);
                  }}
                >
                  {state.blackoutActive ? '⚡ Desativar Apagão' : '⚡ Simular Apagão D03'}
                </button>

                <button
                  type="button"
                  className={`um-btn ${forceTouchControls ? 'um-btn-cyan' : ''}`}
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => {
                    const next = !forceTouchControls;
                    setForceTouchControls(next);
                    notify(next ? 'Controles touch exibidos na tela.' : 'Controles touch no modo automático (celular/tablet).');
                    setShowSettingsMenu(false);
                  }}
                >
                  {forceTouchControls ? '📱 Controles Touch: Visível' : '📱 Controles Touch: Auto'}
                </button>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    padding: '8px 10px',
                    background: 'var(--bg-void)',
                    border: '1px solid var(--border-steel)',
                    borderRadius: 2,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-main)' }}>
                      Som &amp; Volume
                    </span>
                    <button
                      type="button"
                      className="um-btn"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                      onClick={toggleMute}
                    >
                      {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                      {muted ? 'Mudo' : 'Ativo'}
                    </button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={muted ? 0 : volume}
                      aria-label="Volume do áudio"
                      className="um-range"
                      onChange={(e) => {
                        const nextVol = Number(e.target.value);
                        setVolume(nextVol);
                        setMasterVolume(nextVol / 100);
                        if (nextVol > 0 && muted) {
                          setMuted(false);
                          setSfxMuted(false);
                        } else if (nextVol === 0 && !muted) {
                          setMuted(true);
                          setSfxMuted(true);
                        }
                      }}
                    />
                    <span className="um-meta-line" style={{ marginTop: 0, minWidth: 34, textAlign: 'right' }}>
                      {muted ? 0 : volume}%
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-main)' }}>
                    Linguagem
                  </span>
                  <select
                    aria-label="Language"
                    className="um-select"
                    value={state.language}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, language: e.target.value as Language }))
                    }
                  >
                    <option value="pt-BR">PT-BR</option>
                    <option value="en">EN</option>
                    <option value="es">ES</option>
                    <option value="de">DE</option>
                    <option value="zh-CN">中文</option>
                  </select>
                </div>

                <div style={{ marginTop: 4, paddingTop: 6, borderTop: '1px solid var(--border-steel)' }}>
                  <button
                    type="button"
                    className="um-btn"
                    style={{
                      width: '100%',
                      justifyContent: 'center',
                      borderColor: '#E29A3C',
                      color: '#E29A3C',
                      fontWeight: 600,
                    }}
                    onClick={() => {
                      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
                      playCoinChime();
                      setShowSettingsMenu(false);
                      setInMainMenu(true);
                    }}
                  >
                    🏠 Menu Principal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Exploration Stage */}
      <main className="um-stage">
        <canvas ref={canvasRef} className="um-canvas" />

        {nearbyLoc && !activeLoc && !showMap && state.setupDone && (
          <div className="um-enter-banner">
            <span>
              {t.enterPrompt} <strong>{t.locationNames[nearbyLoc]}</strong>
            </span>
            <button
              type="button"
              className="um-btn um-btn-primary"
              onClick={() => handleOpenLocation(nearbyLoc)}
            >
              {t.enterBtn}
            </button>
          </div>
        )}

        <MobileStreetControls
          visible={
            activeDistrict === 3 &&
            !inMainMenu &&
            !activeLoc &&
            !showMap &&
            !showBackpackModal &&
            !activeStreetNpcId &&
            state.setupDone
          }
          forceShow={forceTouchControls}
          onMoveChange={(dir, running) => engineRef.current?.setMoveInput(dir, running)}
          onInteract={() => engineRef.current?.triggerInteract()}
          interactLabel={
            nearbyLoc
              ? t.locationNames[nearbyLoc]
              : nearbyStreetNpcId
                ? (STREET_NPCS.find((n) => n.id === nearbyStreetNpcId)?.name ?? 'Conversar')
                : null
          }
          interactKind={nearbyLoc ? 'location' : nearbyStreetNpcId ? 'npc' : null}
          tired={state.tired}
        />

        {/* First-run Short Story Intro + Player Name & Shop Sign Setup */}
        {!state.setupDone && (
          <StoryIntroOnboarding
            playerName={state.playerName}
            playerAge={state.playerAge ?? 19}
            shopName={state.shopName}
            rentPerDay={state.rentPerDay}
            playerAppearance={state.playerAppearance}
            onChangePlayerName={(name) => setState((p) => ({ ...p, playerName: name }))}
            onChangePlayerAge={(age) => setState((p) => ({ ...p, playerAge: age }))}
            onChangeShopName={(shop) => setState((p) => ({ ...p, shopName: shop }))}
            onComplete={(openGuideAfter) => {
              playDoorEnter();
              setState((p) => ({
                ...p,
                playerName: p.playerName.trim() || 'Davi',
                shopName: p.shopName.trim() || 'SUA LOJA · BOX 07',
                setupDone: true,
              }));
              if (openGuideAfter) {
                setShowQuickGuide(true);
              }
            }}
          />
        )}

        {/* Subterranean Map (Nova Liberdade Cavern Network) */}
        <SubterraneanMapModal
          isOpen={showMap}
          mode={activeLoc === null && nearbyLoc === null ? 'elevator' : 'query'}
          currentDistrictNumber={activeDistrict}
          onClose={() => setShowMap(false)}
          onTravel={(targetNum) => {
            setShowMap(false);
            if (targetNum === 4) {
              setActiveLoc(null);
              setD04SpawnAt('elevador_d04');
              setActiveDistrict(4);
              notify('Você chegou ao Distrito 04 · Convivência e Moradias!');
            } else if (targetNum === 3) {
              setActiveLoc(null);
              setActiveDistrict(3);
              engineRef.current?.teleportTo('elevador_meio');
              notify('Você retornou ao Distrito 03 · Comércio e Serviços.');
            } else {
              notify(`Viajando para o Distrito ${targetNum}...`);
            }
          }}
        />

        <BackpackModal
          isOpen={showBackpackModal}
          state={state}
          onClose={() => setShowBackpackModal(false)}
          onUpgradeBackpack={handleUpgradeBackpack}
          onTransferToShop={handleTransferToBackpackShop}
          onTransferAllToShop={handleTransferAllBackpackToShop}
          onDiscardItem={handleDiscardBackpackItem}
          computeValue={(it) => computeItemValue(it, bulletin)}
          conditionLabel={(c) => t.conditionLabels[c]}
        />

        {activeStreetNpcId && (
          <StreetDialogueModal
            npc={STREET_NPCS.find((n) => n.id === activeStreetNpcId) || null}
            relationship={state.npcRelationships?.[activeStreetNpcId] || null}
            currentNodeId={streetNpcNodeId}
            onSelectChoice={(ch) => {
              if (ch.costMoney && state.money < ch.costMoney) {
                playErrorBuzz();
                notify(`Dinheiro insuficiente (requer Cr$ ${ch.costMoney}).`);
                return;
              }
              if (ch.costMoney) {
                setState((prev) => ({ ...prev, money: prev.money - (ch.costMoney ?? 0) }));
              }
              if (ch.grantParts) {
                setState((prev) => ({ ...prev, parts: prev.parts + (ch.grantParts ?? 0) }));
              }
              if (ch.repBonus || ch.id === 'mendigo_give') {
                const bonus = ch.repBonus || 12;
                const repUpdate = applyReputationDelta(state.reputationStars ?? 1, state.reputationPoints ?? 0, bonus);
                setState((prev) => ({
                  ...prev,
                  reputationStars: repUpdate.nextStars,
                  reputationPoints: repUpdate.nextPoints,
                  reputationPointsToNext: repUpdate.pointsToNext,
                }));
                notify(repUpdate.log);
              }

              // Update relationship, social memories, and shop invitation
              if (activeStreetNpcId && (ch.affinityDelta || ch.inviteToShop || ch.memoryNote)) {
                setState((prev) => {
                  const relRes = recordNpcRelationshipMemory(
                    prev.npcRelationships || {},
                    activeStreetNpcId,
                    ch.affinityDelta || 0,
                    ch.memoryNote || '',
                    {
                      invitedToShop: ch.inviteToShop,
                      metOnStreet: true,
                    }
                  );
                  return {
                    ...prev,
                    npcRelationships: relRes.updatedRelationships,
                  };
                });
                if (ch.inviteToShop) {
                  notify('★ Morador Convidado: Prometeu visitar sua vitrine e bancada!');
                }
              }

              if (!ch.nextNodeId) {
                setActiveStreetNpcId(null);
                playRepairClink();
              } else {
                setStreetNpcNodeId(ch.nextNodeId);
                playRepairClink();
              }
            }}
            onClose={() => setActiveStreetNpcId(null)}
          />
        )}

        {/* UNIFIED SUA LOJA 1ST-PERSON WORKSPACE */}
        {activeLoc === 'sua_loja' && (() => {
          const coffeeSipsLeft = Math.max(0, COFFEE_CONFIG.maxSipsPerDay - state.coffeeSipsToday);
          const trayItems = state.inventory.filter(
            (i) =>
              !i.inVitrine &&
              (!i.inspectedLupa || !i.scanned || !i.cleaned || i.condition === 'broken' || i.condition === 'worn'),
          );

          return (
          <div className="um-shop-workspace">
            <div className={`um-shop-main ${inspectorOpen ? 'has-inspector' : ''}`}>
              {/* Center full-frame interactive pixel-art interior viewport */}
              <div className="um-shop-viewport">
                <ShopInteriorCanvas
                  power={state.blackoutActive ? 'apagao' : 'normal'}
                  shopName={state.shopName}
                  shopOpen={state.shopOpen}
                  radioOn={state.radioOn}
                  radioNews={radioNews}
                  mode={shopMode}
                  panelFocus={panelFocus}
                  tools={state.tools}
                  vitrineItems={vitrineItems}
                  matItems={
                    shopMode === 'balcao'
                      ? (client?.items ?? []).map((entry) => ({
                          item: entry.item,
                          price: entry.offerPrice,
                        }))
                      : shopMode === 'bancada'
                        ? bancadaItems.map((item) => ({ item }))
                        : []
                  }
                  selectedMatItemId={
                    shopMode === 'balcao'
                      ? selectedClientEntry?.item.id ?? null
                      : shopMode === 'bancada'
                        ? workbenchItem?.id ?? null
                        : null
                  }
                  client={client}
                  arrivingClient={arrivingClient}
                  stockCount={state.inventory.length}
                  partsCount={state.parts}
                  suppliesCount={state.supplies}
                  pendingTrayCount={trayItems.length}
                  coffeeSipsLeft={coffeeSipsLeft}
                  tasksCompleted={tasksCompletedCount}
                  tasksTotal={dailyTasks.length}
                  scanPulse={scanPulse}
                  taskPulse={taskPulse}
                  labels={{
                    ...t.benchObjects,
                    tools: t.tools,
                    lockedTag: 'BLOQ.',
                    radioOnTag: t.radioBroadcast.onTag,
                    radioOffTag: t.radioBroadcast.offTag,
                    radioStation: t.radioBroadcast.stationName,
                    radioNewsPrefix: t.radioBroadcast.newsPrefix,
                  }}
                  onInteractObject={handleInteractBenchObject}
                  onSelectMatItem={handleSelectMatItem}
                  onExpandMat={() => setShowExpandedMatModal(true)}
                />

                {/* CINEMATIC COUNTER DIALOGUE (Exact visual and layout from reference image) */}
                {client && shopMode === 'balcao' && showClientModal && (
                  <ClientDialogueModal
                    client={client}
                    bulletin={bulletin}
                    relationship={client?.relId ? (state.npcRelationships?.[client.relId] || null) : null}
                    reputationStars={state.reputationStars ?? 1}
                    reputationPoints={state.reputationPoints ?? 0}
                    reputationPointsToNext={state.reputationPointsToNext ?? 100}
                    onClose={() => setShowClientModal(false)}
                    onExpandMat={() => setShowExpandedMatModal(true)}
                    onSelectChoice={(ch) => handleSelectDialogueChoice(ch)}
                    onStartTopic={(top) => handleStartDialogueTopic(top)}
                    onResetTopic={() =>
                      setClient((prev) =>
                        prev ? { ...prev, activeTopicId: null, activeNodeId: null } : null,
                      )
                    }
                    onAccept={handleAcceptAllClientItems}
                    onDecline={() => setClient(null)}
                  />
                )}

                {/* EXPANDED INSPECTION MAT MODAL (Full grid view of multiple items brought by client) */}
                {client && (
                  <ExpandedMatModal
                    isOpen={showExpandedMatModal}
                    client={client}
                    bulletin={bulletin}
                    selectedItemId={selectedClientEntry?.item.id ?? null}
                    hasLupa={state.tools.lupa}
                    hasScanner={state.tools.scanner}
                    onClose={() => setShowExpandedMatModal(false)}
                    onSelectItem={handleSelectMatItem}
                    onInspectLupa={handleInspectLupa}
                    onScan={handleScan}
                    onBuySingle={handleAcceptSingleClientItem}
                    onBuyAll={handleAcceptAllClientItems}
                  />
                )}

                <ClientArrivalAnimation client={arrivingClient} />

                <button
                  type="button"
                  className="um-inspector-edge-toggle"
                  onClick={() => {
                    playRepairClink();
                    setInspectorOpen((prev) => {
                      const next = !prev;
                      if (next) setShowClientModal(false);
                      return next;
                    });
                  }}
                  title={inspectorOpen ? 'Recolher painel lateral (Tab)' : 'Abrir ficha / painel (Tab)'}
                >
                  {inspectorOpen ? (
                    <PanelRightClose size={13} color="#E29A3C" />
                  ) : (
                    <PanelRightOpen size={13} color="#57C8C5" />
                  )}
                  <span>{inspectorOpen ? 'Recolher' : 'Painel [Tab]'}</span>
                </button>

                {/* Non-intrusive bottom ribbon when client is at the counter */}
                {client && shopMode === 'balcao' && !showClientModal && (
                  <CounterClientRibbon
                    client={client}
                    selectedItem={selectedClientEntry?.item ?? null}
                    inspectorOpen={inspectorOpen}
                    onInspectLupa={handleInspectLupa}
                    onOpenDialogue={() => {
                      playRepairClink();
                      setInspectorOpen(false);
                      setShowClientModal(true);
                    }}
                    onToggleNegotiate={() => {
                      playRepairClink();
                      setShowClientModal(false);
                      setPanelFocus('auto');
                      setInspectorOpen((prev) => !prev);
                    }}
                    onDismiss={() => setClient(null)}
                  />
                )}
              </div>

              {/* Right Dynamic Contextual Inspector (changes automatically with center scene & interaction) */}
              <aside className="um-shop-inspector" aria-live="polite">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                    FICHA BOX 07 · [Tab]
                  </span>
                  <button
                    type="button"
                    className="um-btn"
                    style={{ padding: '2px 8px', fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                    onClick={() => {
                      playRepairClink();
                      setInspectorOpen(false);
                    }}
                    title="Recolher ficha lateral (Tab)"
                  >
                    <PanelRightClose size={12} />
                    <span>Recolher</span>
                  </button>
                </div>
                {(guardHeat > 0 || state.wantedAlert || state.hiddenStashUnlocked) && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                      padding: '6px 9px',
                      marginBottom: 8,
                      background: 'var(--bg-void)',
                      border: state.wantedAlert ? '1px solid #E29A3C' : '1px solid var(--border-steel)',
                      borderRadius: 2,
                      fontSize: 11,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: guardHeat >= 50 ? '#EF4444' : '#E29A3C', fontWeight: 700 }}>
                        <ShieldAlert size={13} />
                        Atenção Guarda: {guardHeat}%
                      </span>
                      {state.hiddenStashUnlocked && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#57C8C5' }}>
                          <EyeOff size={12} />
                          Fundo Falso {hiddenStashCount}/{HIDDEN_STASH_CAPACITY}
                        </span>
                      )}
                    </div>
                    {state.wantedAlert && (
                      <div style={{ color: '#FEF3C7', fontSize: 11, lineHeight: 1.35 }}>
                        <strong style={{ color: '#E29A3C' }}>Procurado ({state.wantedAlert.category}):</strong>{' '}
                        {state.wantedAlert.originDistrict} · Bônus Cr$ {state.wantedAlert.rewardMoney}
                      </div>
                    )}
                  </div>
                )}
                {panelFocus === 'tasks' ? (
                  /* ESTADO E — Prancheta "TAREFAS DO DIA" */
                  <>
                    <div className="um-inspector-header">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span className="um-ctx-kicker">{t.tasksPanel.kicker}</span>
                        <button
                          type="button"
                          className="um-btn"
                          style={{ padding: '3px 8px', fontSize: 11 }}
                          onClick={() => setPanelFocus('auto')}
                        >
                          {t.tasksPanel.back}
                        </button>
                      </div>
                      <span className="um-inspector-name">{t.tasksPanel.title}</span>
                      <span className="um-inspector-role">
                        {tasksCompletedCount}/{dailyTasks.length} {t.tasksPanel.statusCompleted.toLowerCase()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', flex: 1 }}>
                      {dailyTasks.map((tk) => {
                        const pct = Math.min(100, Math.round((tk.progress / Math.max(1, tk.target)) * 100));
                        const statusLabel =
                          tk.status === 'completed'
                            ? t.tasksPanel.statusCompleted
                            : tk.status === 'in_progress'
                              ? t.tasksPanel.statusInProgress
                              : t.tasksPanel.statusPending;
                        const badgeCls =
                          tk.status === 'completed'
                            ? 'is-done'
                            : tk.status === 'in_progress'
                              ? 'is-progress'
                              : '';

                        return (
                          <div
                            key={tk.id}
                            className={`um-task-card ${tk.status === 'completed' ? 'is-completed' : ''}`}
                          >
                            <div className="um-task-header">
                              <span className="um-task-title">{tk.title}</span>
                              <span className={`um-task-badge ${badgeCls}`}>
                                {statusLabel} ({tk.progress}/{tk.target})
                              </span>
                            </div>
                            <div className="um-inspector-clue">{tk.description}</div>
                            <div className="um-task-track" aria-hidden="true">
                              <div className="um-task-fill" style={{ width: `${pct}%` }} />
                            </div>
                            {tk.requirement && (
                              <div className="um-meta-line">
                                {t.tasksPanel.requirementPrefix}: {tk.requirement}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : panelFocus === 'tray' ? (
                  /* ESTADO F — Bandeja "RECEPÇÃO DE ITENS" */
                  <>
                    <div className="um-inspector-header">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span className="um-ctx-kicker">{t.trayPanel.kicker}</span>
                        <button
                          type="button"
                          className="um-btn"
                          style={{ padding: '3px 8px', fontSize: 11 }}
                          onClick={() => setPanelFocus('auto')}
                        >
                          {t.tasksPanel.back}
                        </button>
                      </div>
                      <span className="um-inspector-name">{t.trayPanel.title}</span>
                      <span className="um-inspector-role">{t.trayPanel.subtitle}</span>
                    </div>

                    {state.inventory.length === 0 ? (
                      <div className="um-inspector-clue">{t.trayPanel.empty}</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', flex: 1 }}>
                        {state.inventory.map((it) => {
                          const needsTriage = !it.inspectedLupa || !it.cleaned || it.condition === 'broken';
                          return (
                            <div key={it.id} className="um-task-card">
                              <div className="um-ctx-item-row">
                                <div className="um-ctx-item-thumb">
                                  <PixelCounterItem item={it} category={it.category} showSlotBadge={true} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div className="um-task-title">{it.name}</div>
                                  <div className="um-meta-line">
                                    <span className={conditionClass(it.condition)}>
                                      {t.conditionLabels[it.condition]}
                                    </span>{' '}
                                    · {needsTriage ? t.trayPanel.needsReview : t.trayPanel.readyLabel}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="um-btn um-btn-primary"
                                  style={{ padding: '5px 8px', fontSize: 11 }}
                                  onClick={() => {
                                    setSelectedWorkbenchId(it.id);
                                    setShopMode('bancada');
                                    setPanelFocus('auto');
                                    notify(`${it.name} colocado no tapete de inspeção.`);
                                  }}
                                >
                                  {t.trayPanel.inspectBtn}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : panelFocus === 'armario' ? (
                  /* ESTADO G — Armário de Peças & Estoque */
                  <>
                    <div className="um-inspector-header">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <span className="um-ctx-kicker">{t.armarioPanel.kicker}</span>
                        <button
                          type="button"
                          className="um-btn"
                          style={{ padding: '3px 8px', fontSize: 11 }}
                          onClick={() => setPanelFocus('auto')}
                        >
                          {t.tasksPanel.back}
                        </button>
                      </div>
                      <span className="um-inspector-name">{t.armarioPanel.title}</span>
                      <span className="um-inspector-role">
                        {t.parts}: {state.parts} · {t.supplies}: {state.supplies} · {t.armarioPanel.subtitle}
                      </span>
                    </div>

                    <div className="um-inspector-block" style={{ borderTop: 'none', paddingTop: 0 }}>
                      <div className="um-ctx-kv">
                        <span>{t.parts}</span>
                        <span className="um-ctx-kv-val" style={{ color: '#E29A3C' }}>
                          {state.parts}
                        </span>
                      </div>
                      <div className="um-ctx-kv">
                        <span>{t.supplies}</span>
                        <span className="um-ctx-kv-val" style={{ color: '#57C8C5' }}>
                          {state.supplies}
                        </span>
                      </div>
                      <div className="um-ctx-kv">
                        <span>Fundo Falso do Balcão</span>
                        {state.hiddenStashUnlocked ? (
                          <span className="um-ctx-kv-val" style={{ color: '#57C8C5' }}>
                            {hiddenStashCount}/{HIDDEN_STASH_CAPACITY} ocultos
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="um-btn um-btn-cyan"
                            style={{ padding: '2px 7px', fontSize: 10 }}
                            onClick={handleUnlockHiddenStash}
                          >
                            Instalar (Cr$ {HIDDEN_STASH_COST})
                          </button>
                        )}
                      </div>
                    </div>

                    {state.inventory.length === 0 ? (
                      <div className="um-inspector-clue">{t.armarioPanel.empty}</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto', flex: 1 }}>
                        {state.inventory.map((it) => {
                          const refVal = computeItemValue(it, bulletin).total;
                          const legality = getItemLegalityStatus(it, state.licenses, true);
                          return (
                            <div key={it.id} className="um-task-card">
                              <div className="um-ctx-item-row">
                                <div className="um-ctx-item-thumb">
                                  <PixelCounterItem item={it} category={it.category} showSlotBadge={true} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div className="um-task-title">{it.name}</div>
                                  <div className="um-meta-line">
                                    <span className={conditionClass(it.condition)}>
                                      {t.conditionLabels[it.condition]}
                                    </span>{' '}
                                    · Cr$ {refVal}
                                  </div>
                                  <div className="um-meta-line" style={{ color: legality.color, fontWeight: 700 }}>
                                    [{legality.label}]{it.inHiddenStash ? ' · [FUNDO FALSO]' : ''}
                                  </div>
                                </div>
                              </div>
                              <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  className="um-btn um-btn-primary"
                                  style={{ flex: 1, padding: '4px 8px', fontSize: 11 }}
                                  onClick={() => {
                                    setSelectedWorkbenchId(it.id);
                                    setShopMode('bancada');
                                    setPanelFocus('auto');
                                    notify(`${it.name} levado para a bancada.`);
                                  }}
                                >
                                  {t.armarioPanel.toWorkbench}
                                </button>
                                <button
                                  type="button"
                                  className={`um-btn ${it.inVitrine ? 'um-btn-cyan' : ''}`}
                                  style={{ flex: 1, padding: '4px 8px', fontSize: 11 }}
                                  onClick={() => {
                                    playRepairClink();
                                    setState((p) => ({
                                      ...p,
                                      inventory: p.inventory.map((row) =>
                                        row.id === it.id
                                          ? {
                                              ...row,
                                              inVitrine: !row.inVitrine,
                                              inHiddenStash: !row.inVitrine ? false : row.inHiddenStash,
                                            }
                                          : row,
                                      ),
                                    }));
                                  }}
                                >
                                  {it.inVitrine ? t.removeFromVitrine : t.putInVitrine}
                                </button>
                                {state.hiddenStashUnlocked && (
                                  <button
                                    type="button"
                                    className={`um-btn ${it.inHiddenStash ? 'um-btn-cyan' : ''}`}
                                    style={{ padding: '4px 7px', fontSize: 10 }}
                                    onClick={() => handleToggleHiddenStash(it.id)}
                                    title="Esconder ou retirar do Fundo Falso (protege contra vistorias)"
                                  >
                                    {it.inHiddenStash ? 'Revelar' : 'Esconder'}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : panelFocus === 'client_chat' && client ? (
                  /* ESTADO H — Conversa Desenrolada com Respostas Pré-Prontas */
                  (() => {
                    const moodPct = Math.max(0, Math.min(100, Math.round(client.mood)));
                    const moodColor = moodPct >= 70 ? '#79883D' : moodPct >= 35 ? '#E29A3C' : '#A84742';
                    const moodLabel =
                      moodPct >= 75
                        ? 'Receptivo'
                        : moodPct >= 50
                          ? 'Neutro'
                          : moodPct >= 25
                            ? 'Desconfiado'
                            : 'Irritado';
                    const talked = client.talkedTopics ?? [];
                    const topics = getDialogueTopics(client);
                    const activeNode = client.activeNodeId
                      ? getDialogueNode(client.activeNodeId, client, bulletin)
                      : null;
                    const collector = isCollectorClient(client);
                    const chatLog = client.chatHistory ?? [];

                    return (
                      <>
                        <div className="um-inspector-header">
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <span className="um-ctx-kicker" style={{ color: '#57C8C5' }}>
                              Conversa no Balcão{collector ? ' · Coletor' : ''}
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                              {!showClientModal && (
                                <button
                                  type="button"
                                  className="um-btn um-btn-cyan"
                                  style={{ padding: '3px 8px', fontSize: 11 }}
                                  onClick={() => setShowClientModal(true)}
                                  title="Abrir a caixa de diálogo no centro do balcão"
                                >
                                  Ver no Balcão
                                </button>
                              )}
                              <button
                                type="button"
                                className="um-btn um-btn-primary"
                                style={{ padding: '3px 8px', fontSize: 11 }}
                                onClick={() => setPanelFocus('auto')}
                              >
                                Negociação
                              </button>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
                            <div
                              style={{
                                width: 42,
                                height: 42,
                                background: 'var(--bg-void)',
                                border: '1px solid var(--border-steel)',
                                borderRadius: 2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden',
                              }}
                            >
                              <PixelClientBust
                                coatColor={client.coatColor}
                                skinColor={client.skinColor}
                                name={client.name}
                              />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div className="um-inspector-name">{client.name}</div>
                              <div className="um-inspector-role">
                                {client.archetype} · Peças na loja: {state.parts}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 5,
                            padding: '8px 10px',
                            background: 'var(--bg-void)',
                            border: '1px solid var(--border-steel)',
                            borderRadius: 2,
                          }}
                        >
                          <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                            <span>Humor atual</span>
                            <span className="um-ctx-kv-val" style={{ color: moodColor }}>
                              {moodPct}% · {moodLabel}
                            </span>
                          </div>
                          <div className="um-stamina-track" style={{ width: '100%', height: 7 }}>
                            <div
                              className="um-stamina-fill"
                              style={{ width: `${moodPct}%`, backgroundColor: moodColor }}
                            />
                          </div>
                        </div>

                        {activeNode ? (
                          <div className="um-inspector-block" style={{ flex: 1, overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                              <span className="um-ctx-kicker" style={{ color: '#E29A3C' }}>
                                Diálogo em andamento
                              </span>
                              <button
                                type="button"
                                className="um-btn"
                                style={{ padding: '2px 7px', fontSize: 10 }}
                                onClick={() =>
                                  setClient({
                                    ...client,
                                    activeTopicId: null,
                                    activeNodeId: null,
                                  })
                                }
                              >
                                Trocar assunto
                              </button>
                            </div>

                            {/* Histórico recente da conversa */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {chatLog.slice(-4).map((msg, i) => (
                                <div
                                  key={i}
                                  style={{
                                    padding: '6px 8px',
                                    background: msg.speaker === 'player' ? 'rgba(87, 200, 197, 0.08)' : 'var(--bg-void)',
                                    borderLeft: `2px solid ${msg.speaker === 'player' ? '#57C8C5' : '#E29A3C'}`,
                                    borderRadius: 2,
                                    fontSize: 12,
                                    lineHeight: 1.4,
                                    color: 'var(--text-main)',
                                  }}
                                >
                                  <span
                                    style={{
                                      fontWeight: 700,
                                      color: msg.speaker === 'player' ? '#57C8C5' : '#E29A3C',
                                      marginRight: 5,
                                    }}
                                  >
                                    {msg.speaker === 'player' ? 'Você:' : `${client.name}:`}
                                  </span>
                                  {msg.text}
                                </div>
                              ))}
                            </div>

                            <span className="um-ctx-kicker" style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                              Respostas pré-prontas
                            </span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {activeNode.choices.map((ch) => (
                                <button
                                  key={ch.id}
                                  type="button"
                                  className="um-task-card"
                                  onClick={() => handleSelectDialogueChoice(ch)}
                                  style={{
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    borderColor: ch.grantParts ? '#9DB358' : '#57C8C5',
                                  }}
                                >
                                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.35 }}>
                                    “{ch.label}”
                                  </div>
                                  {ch.hint && (
                                    <div
                                      className="um-meta-line"
                                      style={{
                                        marginTop: 4,
                                        color: ch.grantParts ? '#9DB358' : '#E29A3C',
                                      }}
                                    >
                                      {ch.hint}
                                    </div>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="um-inspector-speech">“{client.dialogue}”</p>

                            <div className="um-inspector-block" style={{ flex: 1, overflowY: 'auto' }}>
                              <span className="um-ctx-kicker" style={{ color: 'var(--text-muted)' }}>
                                Abordar um assunto
                              </span>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                                {topics.map((topic) => {
                                  const already = talked.includes(topic.id);
                                  const scrapDone = topic.id === 'collector_scrap' && client.scrapClaimed;
                                  return (
                                    <button
                                      key={topic.id}
                                      type="button"
                                      className="um-task-card"
                                      onClick={() => handleStartDialogueTopic(topic)}
                                      style={{
                                        textAlign: 'left',
                                        cursor: 'pointer',
                                        borderColor: topic.collectorOnly
                                          ? '#9DB358'
                                          : already
                                            ? 'var(--border-steel)'
                                            : '#57C8C5',
                                        opacity: already || scrapDone ? 0.8 : 1,
                                      }}
                                    >
                                      <div className="um-task-header">
                                        <span className="um-task-title">{topic.title}</span>
                                        <span
                                          className={`um-task-badge ${
                                            already || scrapDone ? 'is-done' : 'is-progress'
                                          }`}
                                        >
                                          {scrapDone
                                            ? 'Obtido'
                                            : topic.badge
                                              ? topic.badge
                                              : already
                                                ? 'Conversado'
                                                : 'Abordar'}
                                        </span>
                                      </div>
                                      <div className="um-meta-line">{topic.subtitle}</div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </>
                        )}
                      </>
                    );
                  })()
                ) : shopMode === 'bancada' ? (
                  /* ESTADO D — Bancada de Reparo & Inspeção */
                  <>
                    <div className="um-inspector-header">
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                        <span className="um-ctx-kicker">Bancada de Reparo</span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {workbenchItem && (
                            <button
                              type="button"
                              className="um-btn um-btn-cyan"
                              style={{ padding: '3px 8px', fontSize: 11 }}
                              onClick={() => {
                                playRepairClink();
                                setInteractiveBenchTool(!workbenchItem.cleaned ? 'spray' : 'lupa');
                              }}
                              title="Pegar ferramentas reais com o cursor na Mesa Tátil"
                            >
                              Mesa Tátil
                            </button>
                          )}
                          <button
                            type="button"
                            className="um-btn"
                            style={{ padding: '3px 8px', fontSize: 11 }}
                            onClick={() => setShopMode('balcao')}
                          >
                            Voltar ao Balcão
                          </button>
                        </div>
                      </div>
                      <span className="um-inspector-role">
                        Peças: {state.parts} · Suprimentos: {state.supplies}
                      </span>
                    </div>

                    {workbenchItem ? (
                      <>
                        {(() => {
                          const benchLegality = getItemLegalityStatus(workbenchItem, state.licenses, true);
                          return (
                            <div className="um-ctx-item-row">
                              <div className="um-ctx-item-thumb">
                                <PixelCounterItem item={workbenchItem} category={workbenchItem.category} showSlotBadge={true} />
                              </div>
                              <div>
                                <div className="um-inspector-item-title">{workbenchItem.name}</div>
                                <div className="um-meta-line">
                                  <span className={conditionClass(workbenchItem.condition)}>
                                    {t.conditionLabels[workbenchItem.condition]}
                                  </span>{' '}
                                  · {workbenchItem.category}
                                </div>
                                <div className="um-meta-line" style={{ color: benchLegality.color, fontWeight: 700 }}>
                                  [{benchLegality.label}]{workbenchItem.inHiddenStash ? ' · [FUNDO FALSO]' : ''}
                                </div>
                              </div>
                            </div>
                          );
                        })()}

                        <div className="um-inspector-block">
                          {!workbenchItem.inspectedLupa ? (
                            <button
                              type="button"
                              className="um-btn um-btn-cyan"
                              onClick={handleInspectLupa}
                            >
                              Avaliar com Lupa (Estado e Preço Atual)
                            </button>
                          ) : (
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 3,
                                padding: '6px 8px',
                                background: 'var(--bg-void)',
                                border: '1px solid var(--border-steel)',
                                borderRadius: 2,
                              }}
                            >
                              <div className="um-inspector-clue">
                                <strong className={conditionClass(workbenchItem.condition)}>{t.conditionLabels[workbenchItem.condition]}</strong> ·{' '}
                                {workbenchItem.authentic ? 'Lacre íntegro' : 'Adulteração!'}
                              </div>
                              <div className="um-inspector-clue">{workbenchItem.externalWear}</div>
                            </div>
                          )}

                          <div className="um-metric-grid">
                            <div className="um-metric-cell">
                              <span className="um-metric-label">Vale Agora</span>
                              <span className="um-metric-val" style={{ color: '#E29A3C' }}>
                                Cr$ {matAppraisal?.total ?? workbenchItem.listedPrice}
                              </span>
                            </div>
                            <div className="um-metric-cell">
                              <span className="um-metric-label">Reparo Est.</span>
                              <span className="um-metric-val" style={{ color: matRepairEstimate?.needsRepair ? '#DF7B75' : '#9DB358' }}>
                                {matRepairEstimate?.needsRepair ? `Cr$ ${matRepairEstimate.repairCost}` : 'OK'}
                              </span>
                            </div>
                            <div className="um-metric-cell">
                              <span className="um-metric-label">Consertado</span>
                              <span className="um-metric-val" style={{ color: '#57C8C5' }}>
                                Cr$ {matRepairEstimate?.repairedValue ?? (matAppraisal?.total ?? workbenchItem.listedPrice)}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="um-btn"
                            style={{
                              padding: '3px 8px',
                              fontSize: 10,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                            }}
                            onClick={() => setShowBenchDetails((prev) => !prev)}
                          >
                            <span>{showBenchDetails ? 'Ocultar custos e detalhes' : 'Ver custos e detalhes'}</span>
                            {showBenchDetails ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                          </button>

                          {showBenchDetails && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 2 }}>
                              <div className="um-ctx-kv">
                                <span>Defeito interno</span>
                                <span className="um-ctx-kv-val" style={{ color: workbenchItem.scanned ? '#57C8C5' : 'var(--text-muted)' }}>
                                  {workbenchItem.scanned
                                    ? workbenchItem.internalFault ?? 'Circuito estável'
                                    : state.tools.scanner
                                      ? 'Usar Scanner'
                                      : 'Sem Scanner'}
                                </span>
                              </div>
                              <div className="um-ctx-kv">
                                <span>Custo aquisição / preparo</span>
                                <span className="um-ctx-kv-val">
                                  Cr$ {workbenchItem.acquisitionCost ?? 0} / Cr$ {workbenchItem.serviceCost ?? 0}
                                </span>
                              </div>
                              {matRepairEstimate && matRepairEstimate.needsRepair && (() => {
                                const projectedBenchProfit =
                                  matRepairEstimate.repairedValue -
                                  ((workbenchItem.acquisitionCost ?? 0) +
                                    (workbenchItem.serviceCost ?? 0) +
                                    matRepairEstimate.repairCost);
                                return (
                                  <div className="um-ctx-kv">
                                    <span>Lucro previsto ({matRepairEstimate.repairActionLabel})</span>
                                    <span
                                      className={`um-ctx-kv-val ${
                                        projectedBenchProfit >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                      }`}
                                    >
                                      {projectedBenchProfit >= 0 ? '+' : '-'}Cr$ {Math.abs(projectedBenchProfit)}
                                    </span>
                                  </div>
                                );
                              })()}
                              {matAppraisal && matAppraisal.reasons.length > 0 && (
                                <div className="um-meta-line" style={{ marginTop: 0 }}>
                                  {matAppraisal.reasons.join(' · ')}
                                </div>
                              )}
                            </div>
                          )}
                          <div className="um-step-chips">
                            <span className={`um-step-chip ${workbenchItem.inspectedLupa ? 'done' : ''}`}>Lupa</span>
                            <span className={`um-step-chip ${workbenchItem.scanned ? 'done' : ''}`}>Scanner</span>
                            <span className={`um-step-chip ${workbenchItem.cleaned ? 'done' : ''}`}>Limpeza</span>
                            <span className={`um-step-chip ${workbenchItem.repaired ? 'done' : ''}`}>Reparo</span>
                            <span className={`um-step-chip ${workbenchItem.labeled ? 'done' : ''}`}>Etiqueta</span>
                            <span className={`um-step-chip ${workbenchItem.wrapped ? 'done' : ''}`}>Embalagem</span>
                          </div>
                          {(() => {
                            const dismantleEst = computeDismantleYield(workbenchItem);
                            return (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                                <button
                                  type="button"
                                  className="um-btn um-btn-cyan"
                                  style={{ padding: '4px 8px', fontSize: 11, flex: 1 }}
                                  onClick={handleLabel}
                                  title={state.tools.etiquetadora ? 'Abrir Etiquetador (preço, marca ou selo falso)' : 'Compre a Etiquetadora na Oficina'}
                                >
                                  Etiquetador
                                </button>
                                <button
                                  type="button"
                                  className="um-btn um-btn-danger"
                                  style={{ padding: '4px 8px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                  onClick={handleDismantleWorkbenchItem}
                                  title={`Desmanchar item em peças limpas (${dismantleEst.summary})`}
                                >
                                  <Hammer size={12} />
                                  Desmanchar (+{dismantleEst.partsGained}P)
                                </button>
                                {state.hiddenStashUnlocked ? (
                                  <button
                                    type="button"
                                    className={`um-btn ${workbenchItem.inHiddenStash ? 'um-btn-cyan' : ''}`}
                                    style={{ padding: '4px 8px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                    onClick={() => handleToggleHiddenStash(workbenchItem.id)}
                                    title="Esconder ou retirar do Fundo Falso do balcão"
                                  >
                                    <EyeOff size={12} />
                                    {workbenchItem.inHiddenStash ? 'No Fundo Falso' : 'Fundo Falso'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className="um-btn"
                                    style={{ padding: '4px 8px', fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                    onClick={handleUnlockHiddenStash}
                                    title="Instalar compartimento secreto sob o balcão (oculta até 3 itens)"
                                  >
                                    <EyeOff size={12} />
                                    Instalar Fundo Falso (Cr$ {HIDDEN_STASH_COST})
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                          {workbenchItem.prefersOriginal && (
                            <div className="um-inspector-clue" style={{ color: 'var(--accent-amber)' }}>
                              Nota: colecionadores podem preferir esta relíquia sem reparo moderno.
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="um-inspector-clue">Sem itens no estoque para reparar.</div>
                    )}

                    <div className="um-inspector-block" style={{ flex: 1, overflowY: 'auto' }}>
                      <span className="um-ctx-kicker" style={{ color: 'var(--text-muted)' }}>
                        Itens no estoque ({state.inventory.length}) · até 4 no tapete
                      </span>
                      <div className="um-list">
                        {state.inventory.map((it) => {
                          const isSelected = workbenchItem?.id === it.id;
                          const isOnMat = bancadaItems.some((m) => m.id === it.id);
                          return (
                            <div key={it.id} className="um-list-row" style={{ padding: '7px 0', gap: 6 }}>
                              <span style={{ fontSize: 12, flex: 1, minWidth: 0 }}>{it.name}</span>
                              <button
                                type="button"
                                className={`um-btn ${isOnMat ? 'um-btn-cyan' : ''}`}
                                style={{ padding: '4px 7px', fontSize: 10 }}
                                onClick={() => {
                                  setBancadaMatIds((prev) => {
                                    if (prev.includes(it.id)) {
                                      return prev.filter((id) => id !== it.id);
                                    }
                                    return [...prev, it.id].slice(-4);
                                  });
                                }}
                              >
                                {isOnMat ? 'No Tapete' : '+ Tapete'}
                              </button>
                              <button
                                type="button"
                                className={`um-btn ${isSelected ? 'um-btn-primary' : ''}`}
                                style={{ padding: '4px 8px', fontSize: 11 }}
                                onClick={() => {
                                  setSelectedWorkbenchId(it.id);
                                  setBancadaMatIds((prev) =>
                                    prev.includes(it.id) ? prev : [it.id, ...prev].slice(0, 4),
                                  );
                                }}
                              >
                                {isSelected ? 'Em destaque' : 'Selecionar'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : !client ? (
                  /* ESTADO A — Loja vazia */
                  <>
                    <div className="um-inspector-header">
                      <span
                        className="um-ctx-kicker"
                        style={{ color: state.shopOpen ? '#9DB358' : '#DF7B75' }}
                      >
                        {state.shopOpen ? t.benchObjects.doorOpen : t.benchObjects.doorClosed} ·{' '}
                        {state.shopOpen ? 'Expediente Ativo' : 'Porta Fechada'}
                      </span>
                      <span className="um-inspector-name">Balcão de Atendimento</span>
                      <span className="um-inspector-role">
                        Dia {state.day} · {formatClock(state.hour, state.minute)} · Aluguel Cr${' '}
                        {state.rentPerDay}
                      </span>
                    </div>

                    <div className="um-inspector-block" style={{ borderTop: 'none', paddingTop: 0 }}>
                      <div className="um-ctx-kv">
                        <span>Itens no estoque</span>
                        <span className="um-ctx-kv-val">{state.inventory.length}</span>
                      </div>
                      <div className="um-ctx-kv">
                        <span>Itens na vitrine</span>
                        <span className="um-ctx-kv-val">{vitrineItems.length}</span>
                      </div>
                    </div>

                    <div className="um-inspector-block">
                      <span className="um-ctx-kicker" style={{ color: '#57C8C5' }}>
                        Demanda do Mercado
                      </span>
                      <div className="um-inspector-item-title">{bulletin.headline}</div>
                      <div className="um-inspector-clue">{bulletin.explanation}</div>
                    </div>

                    {(vitrineItems.length === 0 ||
                      !state.licenses.eletronicos ||
                      !state.licenses.reparo ||
                      state.money < state.rentPerDay ||
                      state.tired) && (
                      <div className="um-inspector-block">
                        <span className="um-ctx-kicker">Alertas</span>
                        {vitrineItems.length === 0 && (
                          <div className="um-inspector-clue" style={{ color: '#E29A3C' }}>
                            · Vitrine vazia: exponha itens pelo PC para atrair compradores.
                          </div>
                        )}
                        {(!state.licenses.eletronicos || !state.licenses.reparo) && (
                          <div className="um-inspector-clue">
                            · Licenças pendentes no Serviço Público ({!state.licenses.eletronicos ? 'Eletrônicos' : ''}{!state.licenses.eletronicos && !state.licenses.reparo ? ', ' : ''}{!state.licenses.reparo ? 'Reparo' : ''}).
                          </div>
                        )}
                        {state.money < state.rentPerDay && (
                          <div className="um-inspector-clue" style={{ color: '#DF7B75' }}>
                            · Caixa abaixo do aluguel diário (Cr$ {state.rentPerDay}).
                          </div>
                        )}
                        {state.tired && (
                          <div className="um-inspector-clue" style={{ color: '#DF7B75' }}>
                            · Fôlego esgotado: descanse no Bar dos Coletores.
                          </div>
                        )}
                      </div>
                    )}

                    <div className="um-inspector-block">
                      <div className="um-ctx-kv">
                        <span>{t.tasksPanel.title}</span>
                        <button
                          type="button"
                          className="um-btn"
                          style={{ padding: '2px 8px', fontSize: 11 }}
                          onClick={() => setPanelFocus('tasks')}
                        >
                          {tasksCompletedCount}/{dailyTasks.length}
                        </button>
                      </div>
                      <div className="um-ctx-kv">
                        <span>{t.benchObjects.mug}</span>
                        <span className="um-ctx-kv-val">
                          {coffeeSipsLeft}/{COFFEE_CONFIG.maxSipsPerDay}
                        </span>
                      </div>
                    </div>

                    <div className="um-inspector-actions">
                      {!state.shopOpen && (
                        <div className="um-inspector-clue" style={{ color: '#DF7B75' }}>
                          {t.armarioPanel.closedNotice}
                        </div>
                      )}
                      <button
                        type="button"
                        className="um-btn um-btn-primary"
                        disabled={!state.shopOpen || arrivingClient !== null}
                        onClick={handleCallNextClient}
                      >
                        {arrivingClient ? 'Entrando...' : t.serveCustomer}
                      </button>
                      {!state.shopOpen && (
                        <button
                          type="button"
                          className="um-btn"
                          onClick={() => {
                            playRepairClink();
                            setState((prev) => ({ ...prev, shopOpen: true }));
                          }}
                        >
                          {t.armarioPanel.reopenBtn}
                        </button>
                      )}
                    </div>
                  </>
                ) : client.mode === 'sell_to_shop' && selectedClientEntry ? (
                  /* ESTADO B — Cliente querendo vender 1 ou mais objetos para a loja */
                  (() => {
                    const selItem = selectedClientEntry.item;
                    const knownEvaluation = selItem.inspectedLupa || selItem.scanned;
                    const currentAppraisal = knownEvaluation ? computeItemValue(selItem, bulletin) : null;
                    const selEstimate = knownEvaluation ? computeRepairEstimate(selItem, bulletin) : null;
                    const marketNow = selEstimate?.currentValue ?? null;
                    const repairCostEst = selEstimate?.repairCost ?? 0;
                    const repairedMarket = selEstimate?.repairedValue ?? null;
                    const repairedPreview = selItem.scanned && selEstimate
                      ? selEstimate.repairedValue
                      : null;
                    const isRising = bulletin.affectedCategory === selItem.category;
                    const totalLotPrice = client.items.reduce((s, e) => s + e.offerPrice, 0);
                    const evaluatedEntries = client.items.filter((e) => e.item.inspectedLupa || e.item.scanned);
                    const allEvaluated = evaluatedEntries.length === client.items.length;
                    const lotEvalTotals = evaluatedEntries.reduce(
                      (acc, e) => {
                        const est = computeRepairEstimate(e.item, bulletin);
                        return {
                          current: acc.current + est.currentValue,
                          repair: acc.repair + est.repairCost,
                          repaired: acc.repaired + est.repairedValue,
                        };
                      },
                      { current: 0, repair: 0, repaired: 0 },
                    );
                    const isLotScope = offerScope === 'lot' && client.items.length > 1;
                    const parsedOffer = Math.round(Number(offerInput));
                    const hasTypedOffer =
                      offerInput.trim() !== '' && Number.isFinite(parsedOffer) && parsedOffer > 0;
                    const simPrice = hasTypedOffer
                      ? parsedOffer
                      : isLotScope
                        ? totalLotPrice
                        : selectedClientEntry.offerPrice;
                    const moodPct = Math.max(0, Math.min(100, Math.round(client.mood)));
                    const moodColor = moodPct >= 70 ? '#79883D' : moodPct >= 35 ? '#E29A3C' : '#A84742';
                    const moodLabel =
                      moodPct >= 75
                        ? 'Receptivo'
                        : moodPct >= 50
                          ? 'Neutro'
                          : moodPct >= 25
                            ? 'Desconfiado'
                            : 'Irritado';
                    const attemptsLeft = Math.max(0, client.maxNegotiationAttempts - client.negotiationAttempts);

                    return (
                      <>
                        <div className="um-inspector-header">
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <span className="um-ctx-kicker">
                              Negociação — Compra ({client.items.length}{' '}
                              {client.items.length === 1 ? 'objeto' : 'objetos'})
                            </span>
                            <button
                              type="button"
                              className="um-btn um-btn-cyan"
                              style={{ padding: '2px 8px', fontSize: 10 }}
                              onClick={() => {
                                setInspectorOpen(false);
                                setShowClientModal(true);
                              }}
                            >
                              Conversar
                            </button>
                          </div>
                          <span className="um-inspector-name">{client.name}</span>
                          <span className="um-inspector-role">
                            {client.archetype} · Urgência {client.urgency}
                          </span>
                        </div>

                        {/* Barra de Humor + Tentativas (até 3x) */}
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 5,
                            padding: '8px 10px',
                            background: 'var(--bg-void)',
                            border: '1px solid var(--border-steel)',
                            borderRadius: 2,
                          }}
                        >
                          <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                            <span>Humor</span>
                            <span className="um-ctx-kv-val" style={{ color: moodColor }}>
                              {moodPct}% · {moodLabel}
                            </span>
                          </div>
                          <div className="um-stamina-track" style={{ width: '100%', height: 7 }} aria-label={`Humor ${moodPct}%`}>
                            <div
                              className="um-stamina-fill"
                              style={{ width: `${moodPct}%`, backgroundColor: moodColor }}
                            />
                          </div>
                          <div className="um-ctx-kv" style={{ fontSize: 10 }}>
                            <span>Negociações</span>
                            <span
                              className="um-ctx-kv-val"
                              style={{ color: attemptsLeft === 0 ? '#DF7B75' : 'var(--text-main)' }}
                            >
                              {client.negotiationAttempts}/{client.maxNegotiationAttempts}
                            </span>
                          </div>
                        </div>

                        {/* Lista completa dos objetos no tapete (selecionável e em destaque) */}
                        <div className="um-inspector-block">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="um-ctx-kicker" style={{ color: 'var(--text-muted)' }}>
                              Objetos na bancada ({client.items.length})
                            </span>
                            <span className="um-meta-line" style={{ marginTop: 0, color: '#E29A3C', fontWeight: 700 }}>
                              Total: Cr$ {totalLotPrice}
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {client.items.map((entry, idx) => {
                              const isSel = entry.item.id === selectedClientEntry.item.id;
                              const evaluated = entry.item.inspectedLupa || entry.item.scanned;
                              const entryVal = evaluated ? computeItemValue(entry.item, bulletin).total : null;
                              return (
                                <button
                                  key={entry.item.id}
                                  type="button"
                                  onClick={() => handleSelectMatItem(entry.item.id)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '7px 9px',
                                    background: isSel ? 'rgba(226, 154, 60, 0.14)' : 'var(--bg-void)',
                                    border: isSel ? '1px solid #E29A3C' : '1px solid var(--border-steel)',
                                    borderRadius: 2,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <div className="um-ctx-item-thumb" style={{ width: 38, height: 38 }}>
                                    <PixelCounterItem item={entry.item} category={entry.item.category} size={36} showSlotBadge={true} />
                                  </div>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                      <span
                                        className="um-meta-line"
                                        style={{ marginTop: 0, color: isSel ? '#E29A3C' : 'var(--text-muted)', fontWeight: 700 }}
                                      >
                                        #{idx + 1}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: 12,
                                          fontWeight: 700,
                                          color: 'var(--text-main)',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {entry.item.name}
                                      </span>
                                    </div>
                                    <div className="um-meta-line">
                                      {evaluated ? (
                                        <>
                                          <span className={conditionClass(entry.item.condition)}>
                                            {t.conditionLabels[entry.item.condition]}
                                          </span>
                                          {entryVal !== null ? ` · Vale Cr$ ${entryVal}` : ''}
                                        </>
                                      ) : (
                                        'Avaliar com Lupa'
                                      )}
                                      {entry.item.inspectedLupa && !entry.item.authentic ? ' · Adulterado!' : ''}
                                      {entry.item.inspectedLupa && entry.item.isStolen && !entry.item.forgedLegalLabel && (
                                        <strong style={{ color: '#EF4444' }}> · [ROUBADO]</strong>
                                      )}
                                    </div>
                                  </div>
                                  <span
                                    className="um-ctx-kv-val"
                                    style={{ color: isSel ? '#E29A3C' : 'var(--text-main)' }}
                                  >
                                    Cr$ {entry.offerPrice}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {client.items.length > 1 && (
                            <div className="um-ctx-kv total">
                              <span>Resumo do lote ({client.items.length} itens)</span>
                              <span className="um-ctx-kv-val" style={{ color: '#E29A3C' }}>
                                {allEvaluated ? `Vale Cr$ ${lotEvalTotals.current} · ` : ''}Cr$ {totalLotPrice}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Ficha detalhada + Avaliação da Lupa do objeto em destaque */}
                        <div className="um-inspector-block">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <span className="um-ctx-kicker">
                              Em destaque: {selItem.name}
                            </span>
                            <button
                              type="button"
                              className="um-btn"
                              style={{ padding: '3px 8px', fontSize: 11 }}
                              onClick={handleInspectContextual}
                              disabled={selItem.inspectedLupa && selItem.scanned}
                            >
                              {!selItem.inspectedLupa
                                ? 'Avaliar (Lupa)'
                                : !selItem.scanned
                                  ? 'Escanear'
                                  : 'Avaliado'}
                            </button>
                          </div>
                          <div className="um-meta-line" style={{ marginTop: 0 }}>
                            {selItem.category} · {selItem.origin}
                          </div>

                          <div className="um-ctx-kv">
                            <span>Condição atual</span>
                            <span className="um-ctx-kv-val">
                              {knownEvaluation ? (
                                <span className={conditionClass(selItem.condition)}>
                                  {t.conditionLabels[selItem.condition]}
                                </span>
                              ) : (
                                'Use a Lupa'
                              )}
                            </span>
                          </div>

                          {selItem.inspectedLupa && (
                            <div
                              className="um-inspector-clue"
                              style={{ color: selItem.authentic ? '#9DB358' : '#DF7B75' }}
                            >
                              Lupa: {selItem.externalWear}{' '}
                              {selItem.authentic ? '(Lacre íntegro)' : '(Adulteração!)'}
                            </div>
                          )}

                          {selItem.inspectedLupa && selItem.isStolen && !selItem.forgedLegalLabel && (
                            <div
                              className="um-inspector-clue"
                              style={{
                                color: '#FCA5A5',
                                background: '#261116',
                                border: '1px solid #991B1B',
                                padding: '6px 8px',
                                borderRadius: 2,
                              }}
                            >
                              <strong style={{ color: '#EF4444' }}>
                                ALERTA DA LUPA — ITEM ROUBADO ({selItem.stolenOriginDistrict ?? 'D03'}):
                              </strong>{' '}
                              {selItem.stolenClue} Pode ser delatado à Guarda, desmontado em peças limpas ou ocultado no Fundo Falso.
                            </div>
                          )}

                          {selItem.scanned && (
                            <div className="um-inspector-clue" style={{ color: '#57C8C5' }}>
                              Scanner: {selItem.internalFault ?? 'Circuito interno ok'}
                              {repairedPreview !== null ? ` · Se restaurado: Cr$ ${repairedPreview}` : ''}
                            </div>
                          )}

                          <div className="um-ctx-kv">
                            <span>Pedido do cliente</span>
                            <span className="um-ctx-kv-val" style={{ color: '#E29A3C' }}>
                              Cr$ {selectedClientEntry.offerPrice}
                            </span>
                          </div>

                          <div className="um-ctx-kv">
                            <span>Vale agora (estado atual)</span>
                            <span className="um-ctx-kv-val" style={{ color: marketNow !== null ? '#57C8C5' : 'var(--text-muted)' }}>
                              {marketNow !== null ? `Cr$ ${marketNow}` : 'Avaliar com Lupa'}
                            </span>
                          </div>

                          {selEstimate && selEstimate.needsRepair && (
                            <>
                              <div className="um-ctx-kv">
                                <span>Custo est. de reparo ({selEstimate.repairActionLabel})</span>
                                <span className="um-ctx-kv-val" style={{ color: '#DF7B75' }}>
                                  Cr$ {repairCostEst}
                                </span>
                              </div>
                              <div className="um-ctx-kv">
                                <span>Mercado consertado</span>
                                <span className="um-ctx-kv-val" style={{ color: '#9DB358' }}>
                                  Cr$ {repairedMarket}
                                </span>
                              </div>
                            </>
                          )}

                          {currentAppraisal && currentAppraisal.reasons.length > 0 && (
                            <div className="um-meta-line" style={{ marginTop: 0 }}>
                              {currentAppraisal.reasons.join(' · ')}
                            </div>
                          )}

                          <div className="um-ctx-kv">
                            <span>Tendência de mercado</span>
                            <span
                              className="um-ctx-kv-val"
                              style={{ color: isRising ? '#9DB358' : 'var(--text-muted)' }}
                            >
                              {isRising ? 'Alta ↑' : 'Estável →'}
                            </span>
                          </div>

                          {selEstimate && (
                            <div className="um-ctx-kv total">
                              <span>
                                {selEstimate.needsRepair
                                  ? 'Lucro no pedido atual (se consertar)'
                                  : 'Lucro no pedido atual'}
                              </span>
                              {(() => {
                                const askProfit = selEstimate.needsRepair
                                  ? selEstimate.repairedValue - (selectedClientEntry.offerPrice + selEstimate.repairCost)
                                  : selEstimate.currentValue - selectedClientEntry.offerPrice;
                                return (
                                  <span
                                    className={`um-ctx-kv-val ${
                                      askProfit >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                    }`}
                                  >
                                    {askProfit >= 0 ? '+' : '-'}Cr$ {Math.abs(askProfit)}
                                  </span>
                                );
                              })()}
                            </div>
                          )}
                        </div>

                        {/* Contraproposta digitada (até 3x) + Cálculo automático ao vivo */}
                        <div className="um-inspector-block">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <span className="um-ctx-kicker" style={{ color: '#57C8C5' }}>
                              Propor Valor ({attemptsLeft}/3 rest.)
                            </span>
                            {client.items.length > 1 && (
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button
                                  type="button"
                                  className={`um-btn ${offerScope === 'item' ? 'um-btn-cyan' : ''}`}
                                  style={{ padding: '2px 7px', fontSize: 10 }}
                                  onClick={() => setOfferScope('item')}
                                >
                                  Item
                                </button>
                                <button
                                  type="button"
                                  className={`um-btn ${offerScope === 'lot' ? 'um-btn-cyan' : ''}`}
                                  style={{ padding: '2px 7px', fontSize: 10 }}
                                  onClick={() => setOfferScope('lot')}
                                >
                                  Lote
                                </button>
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <span className="um-meta-line" style={{ marginTop: 0, fontWeight: 700 }}>
                              Cr$
                            </span>
                            <input
                              type="number"
                              min={1}
                              className="um-input"
                              aria-label="Valor da contraproposta"
                              style={{ flex: 1, padding: '5px 8px' }}
                              disabled={attemptsLeft === 0}
                              value={offerInput}
                              onChange={(e) => setOfferInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSubmitCustomOffer();
                              }}
                            />
                            <button
                              type="button"
                              className="um-btn um-btn-cyan"
                              disabled={attemptsLeft === 0}
                              onClick={handleSubmitCustomOffer}
                            >
                              Negociar
                            </button>
                          </div>

                          {/* Simulação automática em tempo real enquanto digita (sem enviar proposta) */}
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                              padding: '7px 9px',
                              background: 'var(--bg-void)',
                              border: '1px solid var(--border-steel)',
                              borderRadius: 2,
                            }}
                          >
                            <span className="um-ctx-kicker" style={{ fontSize: 10 }}>
                              Cálculo automático · Cr$ {simPrice}{' '}
                              {hasTypedOffer ? '(prévia sem enviar)' : '(pedido atual)'}
                            </span>

                            {!isLotScope ? (
                              selEstimate ? (
                                (() => {
                                  const profitNow = selEstimate.currentValue - simPrice;
                                  const profitRepaired =
                                    selEstimate.repairedValue - (simPrice + selEstimate.repairCost);
                                  return (
                                    <>
                                      <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                                        <span>
                                          Revenda atual ({selEstimate.currentValue} - {simPrice})
                                        </span>
                                        <span
                                          className={`um-ctx-kv-val ${
                                            profitNow >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                          }`}
                                        >
                                          {profitNow >= 0 ? '+' : '-'}Cr$ {Math.abs(profitNow)}
                                        </span>
                                      </div>
                                      {selEstimate.needsRepair && (
                                        <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                                          <span>
                                            Consertado ({selEstimate.repairedValue} - {simPrice} -{' '}
                                            {selEstimate.repairCost})
                                          </span>
                                          <span
                                            className={`um-ctx-kv-val ${
                                              profitRepaired >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                            }`}
                                          >
                                            {profitRepaired >= 0 ? '+' : '-'}Cr$ {Math.abs(profitRepaired)}
                                          </span>
                                        </div>
                                      )}
                                    </>
                                  );
                                })()
                              ) : (
                                <div className="um-meta-line" style={{ marginTop: 0 }}>
                                  Use a Lupa neste objeto para calcular valor atual, custo de reparo e lucro previsto.
                                </div>
                              )
                            ) : allEvaluated ? (
                              (() => {
                                const lotProfitNow = lotEvalTotals.current - simPrice;
                                const lotProfitRepaired =
                                  lotEvalTotals.repaired - (simPrice + lotEvalTotals.repair);
                                return (
                                  <>
                                    <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                                      <span>
                                        Lote no estado atual ({lotEvalTotals.current} - {simPrice})
                                      </span>
                                      <span
                                        className={`um-ctx-kv-val ${
                                          lotProfitNow >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                        }`}
                                      >
                                        {lotProfitNow >= 0 ? '+' : '-'}Cr$ {Math.abs(lotProfitNow)}
                                      </span>
                                    </div>
                                    {lotEvalTotals.repair > 0 && (
                                      <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                                        <span>
                                          Lote consertado ({lotEvalTotals.repaired} - {simPrice} -{' '}
                                          {lotEvalTotals.repair})
                                        </span>
                                        <span
                                          className={`um-ctx-kv-val ${
                                            lotProfitRepaired >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                          }`}
                                        >
                                          {lotProfitRepaired >= 0 ? '+' : '-'}Cr$ {Math.abs(lotProfitRepaired)}
                                        </span>
                                      </div>
                                    )}
                                  </>
                                );
                              })()
                            ) : (
                              <div className="um-meta-line" style={{ marginTop: 0 }}>
                                Use a Lupa nos itens do lote ({evaluatedEntries.length}/{client.items.length} avaliados) para calcular o lucro total.
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="um-inspector-actions">
                          {client.items.some((e) => e.item.inspectedLupa && e.item.isStolen) && (() => {
                            const repReward = computeSuspectReportReward(client, state.wantedAlert);
                            return (
                              <button
                                type="button"
                                className="um-btn um-btn-danger"
                                style={{
                                  borderColor: '#EF4444',
                                  background: 'rgba(153, 27, 27, 0.35)',
                                  color: '#FECACA',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 6,
                                }}
                                onClick={handleReportSuspectToGuard}
                              >
                                <ShieldAlert size={14} />
                                Delatar Suspeito à Guarda (+Cr$ {repReward.rewardMoney}
                                {repReward.matchedAlert ? ' · ALERTA ATIVO!' : ''})
                              </button>
                            );
                          })()}
                          {client.items.length > 1 ? (
                            <>
                              <button
                                type="button"
                                className="um-btn um-btn-primary"
                                onClick={handleAcceptAllClientItems}
                              >
                                Comprar Tudo (Cr$ {totalLotPrice})
                              </button>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  type="button"
                                  className="um-btn um-btn-cyan"
                                  style={{ flex: 1 }}
                                  onClick={() => handleAcceptSingleClientItem(selItem.id)}
                                >
                                  Comprar Selecionado (Cr$ {selectedClientEntry.offerPrice})
                                </button>
                                <button
                                  type="button"
                                  className="um-btn um-btn-danger"
                                  onClick={() => handleDeclineSingleClientItem(selItem.id)}
                                  title="Retirar objeto selecionado"
                                >
                                  Recusar Item
                                </button>
                              </div>
                              <button
                                type="button"
                                className="um-btn um-btn-danger"
                                onClick={() => setClient(null)}
                              >
                                Recusar Tudo
                              </button>
                            </>
                          ) : (
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                className="um-btn um-btn-primary"
                                style={{ flex: 1 }}
                                onClick={handleAcceptAllClientItems}
                              >
                                Comprar (Cr$ {selectedClientEntry.offerPrice})
                              </button>
                              <button
                                type="button"
                                className="um-btn um-btn-danger"
                                onClick={() => setClient(null)}
                              >
                                Recusar
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    );
                  })()
                ) : selectedClientEntry ? (
                  /* ESTADO C — Cliente querendo comprar 1 ou mais produtos da vitrine */
                  (() => {
                    const selItem = selectedClientEntry.item;
                    const acqCost = selItem.acquisitionCost ?? 0;
                    const srvCost = selItem.serviceCost ?? 0;
                    const totalCost = acqCost + srvCost;
                    const marketAvg = computeItemValue(selItem, bulletin).total;
                    const estProfit = selectedClientEntry.offerPrice - totalCost;
                    const marginPct =
                      selectedClientEntry.offerPrice > 0
                        ? Math.round((estProfit / selectedClientEntry.offerPrice) * 100)
                        : 0;
                    const isRising = bulletin.affectedCategory === selItem.category;
                    const totalLotOffer = client.items.reduce((s, e) => s + e.offerPrice, 0);
                    const totalLotCost = client.items.reduce(
                      (s, e) => s + (e.item.acquisitionCost ?? 0) + (e.item.serviceCost ?? 0),
                      0,
                    );
                    const totalLotProfit = totalLotOffer - totalLotCost;
                    const moodPct = Math.max(0, Math.min(100, Math.round(client.mood)));
                    const moodColor = moodPct >= 70 ? '#79883D' : moodPct >= 35 ? '#E29A3C' : '#A84742';
                    const moodLabel =
                      moodPct >= 75
                        ? 'Receptivo'
                        : moodPct >= 50
                          ? 'Neutro'
                          : moodPct >= 25
                            ? 'Desconfiado'
                            : 'Irritado';
                    const attemptsLeft = Math.max(0, client.maxNegotiationAttempts - client.negotiationAttempts);

                    return (
                      <>
                        <div className="um-inspector-header">
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <span className="um-ctx-kicker">
                              Negociação — Venda ({client.items.length}{' '}
                              {client.items.length === 1 ? 'produto' : 'produtos'})
                            </span>
                            <button
                              type="button"
                              className="um-btn um-btn-cyan"
                              style={{ padding: '2px 8px', fontSize: 10 }}
                              onClick={() => {
                                setInspectorOpen(false);
                                setShowClientModal(true);
                              }}
                            >
                              Conversar
                            </button>
                          </div>
                          <span className="um-inspector-name">{client.name}</span>
                          <span className="um-inspector-role">
                            {client.archetype} · Urgência {client.urgency}
                          </span>
                        </div>

                        {/* Barra de Humor + Tentativas (até 3x) */}
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 5,
                            padding: '8px 10px',
                            background: 'var(--bg-void)',
                            border: '1px solid var(--border-steel)',
                            borderRadius: 2,
                          }}
                        >
                          <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                            <span>Humor</span>
                            <span className="um-ctx-kv-val" style={{ color: moodColor }}>
                              {moodPct}% · {moodLabel}
                            </span>
                          </div>
                          <div className="um-stamina-track" style={{ width: '100%', height: 7 }} aria-label={`Humor ${moodPct}%`}>
                            <div
                              className="um-stamina-fill"
                              style={{ width: `${moodPct}%`, backgroundColor: moodColor }}
                            />
                          </div>
                          <div className="um-ctx-kv" style={{ fontSize: 10 }}>
                            <span>Negociações</span>
                            <span
                              className="um-ctx-kv-val"
                              style={{ color: attemptsLeft === 0 ? '#DF7B75' : 'var(--text-main)' }}
                            >
                              {client.negotiationAttempts}/{client.maxNegotiationAttempts}
                            </span>
                          </div>
                        </div>

                        {/* Lista completa dos itens da vitrine na bancada */}
                        <div className="um-inspector-block">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="um-ctx-kicker" style={{ color: 'var(--text-muted)' }}>
                              Objetos na bancada ({client.items.length})
                            </span>
                            <span className="um-meta-line" style={{ marginTop: 0, color: '#E29A3C', fontWeight: 700 }}>
                              Total: Cr$ {totalLotOffer}
                            </span>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {client.items.map((entry, idx) => {
                              const isSel = entry.item.id === selectedClientEntry.item.id;
                              return (
                                <button
                                  key={entry.item.id}
                                  type="button"
                                  onClick={() => handleSelectMatItem(entry.item.id)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    width: '100%',
                                    textAlign: 'left',
                                    padding: '7px 9px',
                                    background: isSel ? 'rgba(226, 154, 60, 0.14)' : 'var(--bg-void)',
                                    border: isSel ? '1px solid #E29A3C' : '1px solid var(--border-steel)',
                                    borderRadius: 2,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <div className="um-ctx-item-thumb" style={{ width: 38, height: 38 }}>
                                    <PixelCounterItem item={entry.item} category={entry.item.category} size={36} showSlotBadge={true} />
                                  </div>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                      <span
                                        className="um-meta-line"
                                        style={{ marginTop: 0, color: isSel ? '#E29A3C' : 'var(--text-muted)', fontWeight: 700 }}
                                      >
                                        #{idx + 1}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: 12,
                                          fontWeight: 700,
                                          color: 'var(--text-main)',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {entry.item.name}
                                      </span>
                                    </div>
                                    <div className="um-meta-line">
                                      <span className={conditionClass(entry.item.condition)}>
                                        {t.conditionLabels[entry.item.condition]}
                                      </span>{' '}
                                      · {entry.item.category}
                                      {isSel ? ' · EM DESTAQUE' : ''}
                                    </div>
                                  </div>
                                  <span
                                    className="um-ctx-kv-val"
                                    style={{ color: isSel ? '#E29A3C' : 'var(--text-main)' }}
                                  >
                                    Cr$ {entry.offerPrice}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {client.items.length > 1 && (
                            <div className="um-ctx-kv total">
                              <span>Lucro estimado do lote</span>
                              <span
                                className={`um-ctx-kv-val ${
                                  totalLotProfit >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                }`}
                              >
                                {totalLotProfit >= 0 ? '+' : '-'}Cr$ {Math.abs(totalLotProfit)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Detalhes do objeto em destaque */}
                        <div className="um-inspector-block">
                          <span className="um-ctx-kicker">
                            Em destaque: {selItem.name}
                          </span>
                          <div className="um-ctx-kv">
                            <span>Custo total (aq. + preparo)</span>
                            <span className="um-ctx-kv-val">Cr$ {totalCost}</span>
                          </div>
                          <div className="um-ctx-kv">
                            <span>Preço de mercado (estado atual)</span>
                            <span className="um-ctx-kv-val" style={{ color: '#57C8C5' }}>Cr$ {marketAvg}</span>
                          </div>
                          <div className="um-ctx-kv">
                            <span>Demanda</span>
                            <span
                              className="um-ctx-kv-val"
                              style={{ color: isRising ? '#9DB358' : 'var(--text-muted)' }}
                            >
                              {isRising ? 'Alta ↑' : 'Estável →'}
                            </span>
                          </div>
                          <div className="um-ctx-kv">
                            <span>Proposta neste item</span>
                            <span className="um-ctx-kv-val" style={{ color: '#E29A3C' }}>
                              Cr$ {selectedClientEntry.offerPrice}
                            </span>
                          </div>
                          <div className="um-ctx-kv total">
                            <span>Lucro estimado (item)</span>
                            <span
                              className={`um-ctx-kv-val ${
                                estProfit >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                              }`}
                            >
                              {estProfit >= 0 ? '+' : '-'}Cr$ {Math.abs(estProfit)} ({marginPct}%)
                            </span>
                          </div>
                        </div>

                        {/* Contraproposta digitada (até 3x) */}
                        <div className="um-inspector-block">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                            <span className="um-ctx-kicker" style={{ color: '#57C8C5' }}>
                              Propor Valor ({attemptsLeft}/3 rest.)
                            </span>
                            {client.items.length > 1 && (
                              <div style={{ display: 'flex', gap: 4 }}>
                                <button
                                  type="button"
                                  className={`um-btn ${offerScope === 'item' ? 'um-btn-cyan' : ''}`}
                                  style={{ padding: '2px 7px', fontSize: 10 }}
                                  onClick={() => setOfferScope('item')}
                                >
                                  Item
                                </button>
                                <button
                                  type="button"
                                  className={`um-btn ${offerScope === 'lot' ? 'um-btn-cyan' : ''}`}
                                  style={{ padding: '2px 7px', fontSize: 10 }}
                                  onClick={() => setOfferScope('lot')}
                                >
                                  Lote
                                </button>
                              </div>
                            )}
                          </div>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                            <span className="um-meta-line" style={{ marginTop: 0, fontWeight: 700 }}>
                              Cr$
                            </span>
                            <input
                              type="number"
                              min={1}
                              className="um-input"
                              aria-label="Valor da contraproposta"
                              style={{ flex: 1, padding: '5px 8px' }}
                              disabled={attemptsLeft === 0}
                              value={offerInput}
                              onChange={(e) => setOfferInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSubmitCustomOffer();
                              }}
                            />
                            <button
                              type="button"
                              className="um-btn um-btn-cyan"
                              disabled={attemptsLeft === 0}
                              onClick={handleSubmitCustomOffer}
                            >
                              Propor
                            </button>
                          </div>

                          {(() => {
                            const isLotSell = offerScope === 'lot' && client.items.length > 1;
                            const parsedSellOffer = Math.round(Number(offerInput));
                            const hasTypedSellOffer =
                              offerInput.trim() !== '' && Number.isFinite(parsedSellOffer) && parsedSellOffer > 0;
                            const simSellPrice = hasTypedSellOffer
                              ? parsedSellOffer
                              : isLotSell
                                ? totalLotOffer
                                : selectedClientEntry.offerPrice;
                            const costBasis = isLotSell ? totalLotCost : totalCost;
                            const marketRef = isLotSell
                              ? client.items.reduce((s, e) => s + computeItemValue(e.item, bulletin).total, 0)
                              : marketAvg;
                            const simProfit = simSellPrice - costBasis;
                            const simMargin = simSellPrice > 0 ? Math.round((simProfit / simSellPrice) * 100) : 0;
                            const diffMarket = simSellPrice - marketRef;
                            return (
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 4,
                                  padding: '7px 9px',
                                  background: 'var(--bg-void)',
                                  border: '1px solid var(--border-steel)',
                                  borderRadius: 2,
                                }}
                              >
                                <span className="um-ctx-kicker" style={{ fontSize: 10 }}>
                                  Cálculo automático · Cr$ {simSellPrice}{' '}
                                  {hasTypedSellOffer ? '(prévia sem enviar)' : '(proposta atual)'}
                                </span>
                                <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                                  <span>
                                    Lucro líquido ({simSellPrice} - {costBasis})
                                  </span>
                                  <span
                                    className={`um-ctx-kv-val ${
                                      simProfit >= 0 ? 'um-ctx-profit-pos' : 'um-ctx-profit-neg'
                                    }`}
                                  >
                                    {simProfit >= 0 ? '+' : '-'}Cr$ {Math.abs(simProfit)} ({simMargin}%)
                                  </span>
                                </div>
                                <div className="um-ctx-kv" style={{ fontSize: 11 }}>
                                  <span>Ref. de mercado (Cr$ {marketRef})</span>
                                  <span
                                    className="um-ctx-kv-val"
                                    style={{ color: diffMarket >= 0 ? '#9DB358' : '#E29A3C' }}
                                  >
                                    {diffMarket >= 0 ? '+' : '-'}Cr$ {Math.abs(diffMarket)}
                                  </span>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        <div className="um-inspector-actions">
                          {client.items.length > 1 ? (
                            <>
                              <button
                                type="button"
                                className="um-btn um-btn-primary"
                                onClick={handleAcceptAllClientItems}
                              >
                                Vender Tudo (Cr$ {totalLotOffer})
                              </button>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  type="button"
                                  className="um-btn um-btn-cyan"
                                  style={{ flex: 1 }}
                                  onClick={() => handleAcceptSingleClientItem(selItem.id)}
                                >
                                  Vender Selecionado (Cr$ {selectedClientEntry.offerPrice})
                                </button>
                                <button
                                  type="button"
                                  className="um-btn um-btn-danger"
                                  onClick={() => handleDeclineSingleClientItem(selItem.id)}
                                >
                                  Recusar Item
                                </button>
                              </div>
                              <button
                                type="button"
                                className="um-btn um-btn-danger"
                                onClick={() => setClient(null)}
                              >
                                Recusar Tudo
                              </button>
                            </>
                          ) : (
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                className="um-btn um-btn-primary"
                                style={{ flex: 1 }}
                                onClick={handleAcceptAllClientItems}
                              >
                                Aceitar Venda (Cr$ {selectedClientEntry.offerPrice})
                              </button>
                              <button
                                type="button"
                                className="um-btn um-btn-danger"
                                onClick={() => setClient(null)}
                              >
                                Recusar
                              </button>
                            </div>
                          )}
                        </div>
                      </>
                    );
                  })()
                ) : null}
              </aside>
            </div>

            {/* Bottom Tool Strip: larger icons, short labels, clear available vs locked states */}
            <div className="um-tool-dock-bar" role="toolbar" aria-label="Ferramentas da mesa">
              <button
                type="button"
                className={`um-tool-btn ${!state.shopOpen || client !== null || arrivingClient !== null ? 'is-locked' : ''}`}
                disabled={!state.shopOpen || client !== null || arrivingClient !== null}
                onClick={handleCallNextClient}
                title={
                  !state.shopOpen
                    ? 'Loja fechada'
                    : arrivingClient !== null
                      ? 'Cliente a caminho do balcão'
                      : client !== null
                        ? 'Cliente já no balcão'
                        : 'Chamar próximo cliente'
                }
              >
                <Users size={19} color={state.shopOpen && !client && !arrivingClient ? '#57C8C5' : '#A99AA8'} />
                <span>{arrivingClient ? 'Entrando' : 'Atender'}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.lupa ? 'is-locked' : ''}`}
                disabled={!matItem}
                onClick={handleInspectLupa}
                title={state.tools.lupa ? 'Inspecionar desgaste e lacre' : 'Bloqueada'}
              >
                <Search size={19} color={state.tools.lupa ? '#E29A3C' : '#A99AA8'} />
                <span>{t.tools.lupa}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.scanner ? 'is-locked' : ''}`}
                disabled={!matItem}
                onClick={handleScan}
                title={state.tools.scanner ? 'Escanear circuito interno' : 'Bloqueada: compre na Oficina'}
              >
                <ScanLine size={19} color={state.tools.scanner ? '#57C8C5' : '#A99AA8'} />
                <span>{t.tools.scanner}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.limpador ? 'is-locked' : ''}`}
                disabled={!matItem || shopMode === 'balcao'}
                onClick={handleClean}
                title="Limpar carcaça (-1 Suprimento)"
              >
                <Sparkles size={19} color={state.tools.limpador ? '#79883D' : '#A99AA8'} />
                <span>{t.tools.limpador}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.solda ? 'is-locked' : ''}`}
                disabled={!matItem || shopMode === 'balcao'}
                onClick={handleSolder}
                title={state.tools.solda ? 'Ressoldar contatos (-1 Suprimento)' : 'Bloqueada: compre na Oficina'}
              >
                <Wrench size={19} color={state.tools.solda ? '#E29A3C' : '#A99AA8'} />
                <span>{t.tools.solda}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.kitReparo ? 'is-locked' : ''}`}
                disabled={!matItem || shopMode === 'balcao'}
                onClick={handleReplacePart}
                title={state.tools.kitReparo ? 'Substituir componente (-1 Peça)' : 'Bloqueada: compre na Oficina'}
              >
                <Cpu size={19} color={state.tools.kitReparo ? '#57C8C5' : '#A99AA8'} />
                <span>{t.tools.kitReparo}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.etiquetadora ? 'is-locked' : ''}`}
                disabled={!matItem || shopMode === 'balcao'}
                onClick={handleLabel}
                title={state.tools.etiquetadora ? 'Etiquetar preço e procedência' : 'Bloqueada: compre na Oficina'}
              >
                <Tag size={19} color={state.tools.etiquetadora ? '#E29A3C' : '#A99AA8'} />
                <span>{t.tools.etiquetadora}</span>
              </button>
              <button
                type="button"
                className={`um-tool-btn ${!state.tools.embaladora ? 'is-locked' : ''}`}
                disabled={!matItem || shopMode === 'balcao'}
                onClick={handleWrap}
                title={state.tools.embaladora ? 'Embalar item para vitrine' : 'Bloqueada: compre na Oficina'}
              >
                <Package size={19} color={state.tools.embaladora ? '#57C8C5' : '#A99AA8'} />
                <span>{t.tools.embaladora}</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportJson}
            />

            {/* Full functional CRT PC Management Screen (triggered by clicking PC in room) */}
            {shopMode === 'terminal' && (
              <PcTerminalModal
                key={pcTab}
                state={state}
                clockText={formatClock(state.hour, state.minute)}
                bulletin={bulletin}
                allBulletins={BULLETINS}
                vitrineItems={vitrineItems}
                initialTab={pcTab}
                onClose={() => setShopMode('balcao')}
                onGoMode={(m) => setShopMode(m)}
                onSendToWorkbench={(id) => {
                  setSelectedWorkbenchId(id);
                  setPanelFocus('auto');
                  setShopMode('bancada');
                }}
                onToggleVitrine={(id) =>
                  setState((p) => ({
                    ...p,
                    inventory: p.inventory.map((i) =>
                      i.id === id
                        ? {
                            ...i,
                            inVitrine: !i.inVitrine,
                            inHiddenStash: !i.inVitrine ? false : i.inHiddenStash,
                          }
                        : i,
                    ),
                  }))
                }
                onUpdateShopName={(name) => setState((p) => ({ ...p, shopName: name }))}
                onEndShift={handleEndShift}
                onExportJson={handleExportJson}
                onImportClick={() => fileInputRef.current?.click()}
                onResetSave={handleResetSave}
                onBuyProperty={handleBuyProperty}
                onUpgradeProperty={handleUpgradeProperty}
                computeValue={(item) => computeItemValue(item, bulletin)}
                conditionLabel={(c) => t.conditionLabels[c]}
              />
            )}

            <LabelerModal
              isOpen={showLabelerModal}
              item={workbenchItem}
              licenses={state.licenses}
              money={state.money}
              onClose={() => setShowLabelerModal(false)}
              onApply={handleConfirmLabeler}
            />

            <GuardInspectionModal
              modal={guardModal}
              onClose={() => setGuardModal(null)}
            />

            <InteractiveToolBenchModal
              isOpen={interactiveBenchTool !== null}
              item={matItem}
              shopMode={shopMode}
              tools={state.tools}
              parts={state.parts}
              supplies={state.supplies}
              initialTool={interactiveBenchTool ?? 'lupa'}
              onClose={() => setInteractiveBenchTool(null)}
              onCompleteLupa={executeInspectLupa}
              onCompleteScan={executeScan}
              onCompleteClean={executeClean}
              onCompleteSolder={executeSolder}
              onCompleteReplacePart={executeReplacePart}
              onNotify={notify}
            />
          </div>
          );
        })()}

        {/* Fixed Scene: Subterranean Train Carriage (Modo B) */}
        {activeLoc === 'estacao_trem' && (
          <TrainCarriageScene
            money={state.money}
            hour={state.hour}
            minute={state.minute}
            day={state.day}
            playerName={state.playerName}
            onClose={() => {
              setActiveDistrict(3);
              setActiveLoc(null);
              engineRef.current?.teleportTo('estacao_trem');
            }}
            onDisembarkD04={() => {
              setActiveLoc(null);
              setD04SpawnAt('estacao_trem_d04');
              setActiveDistrict(4);
            }}
            onAdvanceTime={(hours) => advanceTime(hours)}
            onNotify={(msg) => notify(msg)}
          />
        )}

        {/* Fixed Scene: Subterranean Vertical Elevator (D1-D7) */}
        {(activeLoc === 'elevador_meio' || activeLoc === 'elevador') && (
          <ElevatorScene
            elevatorId={activeLoc}
            initialDistrict={elevatorStartDistrict}
            money={state.money}
            hour={state.hour}
            minute={state.minute}
            day={state.day}
            stamina={state.stamina}
            maxStamina={state.maxStamina}
            playerName={state.playerName}
            onArriveDistrict={(floorNum) => {
              setElevatorStartDistrict(floorNum);
            }}
            onDisembarkDistrict={(districtNum) => {
              if (districtNum === 4) {
                setActiveLoc(null);
                setD04SpawnAt('elevador_d04');
                setActiveDistrict(4);
                notify('Você desembarcou no Distrito 04 · Convivência e Moradias!');
              }
            }}
            onClose={() => {
              if (showMap) return;
              setActiveLoc(null);
              if (elevatorStartDistrict === 4) {
                setD04SpawnAt('elevador_d04');
                setActiveDistrict(4);
              } else {
                setActiveDistrict(3);
                engineRef.current?.teleportTo('elevador_meio');
              }
            }}
            onOpenMap={() => setShowMap(true)}
            onAdvanceTime={(hours) => advanceTime(hours)}
            onNotify={(msg) => notify(msg)}
          />
        )}

        {/* Explorable Street: Distrito 04 · Convivência e Moradias (Distrito das Casas) */}
        {activeDistrict === 4 && !activeLoc && !inMainMenu && state.setupDone && (
          <District04Scene
            money={state.money}
            hour={state.hour}
            minute={state.minute}
            day={state.day}
            stamina={state.stamina}
            maxStamina={state.maxStamina}
            supplies={state.supplies}
            playerName={state.playerName}
            spawnAt={d04SpawnAt}
            forceTouchControls={forceTouchControls}
            onEnterTrainToD03={() => {
              setActiveDistrict(3);
              setActiveLoc('estacao_trem');
            }}
            onEnterElevator={() => {
              setElevatorStartDistrict(4);
              setActiveLoc('elevador_meio');
            }}
            onOpenMap={() => setShowMap(true)}
            onOpenGuide={() => setShowQuickGuide(true)}
            onAdvanceTime={(hours) => advanceTime(hours)}
            onUpdateMoney={(delta) =>
              setState((prev) => ({ ...prev, money: Math.max(0, prev.money + delta) }))
            }
            onRestoreStamina={(amount) => {
              setState((prev) => {
                const nextStam = Math.min(prev.maxStamina, prev.stamina + amount);
                engineRef.current?.setStaminaState(nextStam, nextStam <= 15);
                return { ...prev, stamina: nextStam, tired: nextStam <= 15 };
              });
            }}
            onNotify={(msg) => notify(msg)}
          />
        )}

        {/* Fixed Scene: Subterranean Fight Club & Boxing Arena (Modo B) */}
        {activeLoc === 'arena_boxe' && (
          <BoxingArenaScene
            money={state.money}
            hour={state.hour}
            minute={state.minute}
            day={state.day}
            stamina={state.stamina}
            maxStamina={state.maxStamina}
            playerName={state.playerName}
            onClose={() => setActiveLoc(null)}
            onAdvanceTime={(hours) => advanceTime(hours)}
            onUpdateMoney={(delta) => setState((prev) => ({ ...prev, money: Math.max(0, prev.money + delta) }))}
            onUpdateStamina={(nextStamina) => setState((prev) => ({ ...prev, stamina: nextStamina }))}
            onNotify={(msg) => notify(msg)}
          />
        )}

        {/* Fixed Scene: Subterranean Markets & Stalls (Padrão Comércio & Bancas D03) */}
        {(activeLoc === 'ferro_velho' ||
          activeLoc === 'oficina' ||
          activeLoc === 'doca' ||
          activeLoc === 'bar' ||
          activeLoc === 'barracas_comida') && (
          <MarketStallScene
            marketId={activeLoc}
            state={state}
            bulletin={bulletin}
            conditionLabels={t.conditionLabels}
            onUpdateState={setState}
            onSyncStamina={(stam, tired) => engineRef.current?.setStaminaState(stam, tired)}
            onAdvanceTime={(hours) => advanceTime(hours)}
            onNotify={(msg) => notify(msg)}
            onClose={() => setActiveLoc(null)}
          />
        )}

        {/* Other Distrito 3 Locations */}
        {activeLoc &&
          activeLoc !== 'sua_loja' &&
          activeLoc !== 'elevador' &&
          activeLoc !== 'elevador_meio' &&
          activeLoc !== 'estacao_trem' &&
          activeLoc !== 'arena_boxe' &&
          activeLoc !== 'ferro_velho' &&
          activeLoc !== 'oficina' &&
          activeLoc !== 'doca' &&
          activeLoc !== 'bar' &&
          activeLoc !== 'barracas_comida' && (
          <div className="um-modal-backdrop">
            <div
              className="um-modal"
              style={activeLoc === 'estatua_trabalhadores' ? { maxWidth: 900 } : undefined}
            >
              <div className="um-modal-header">
                <div className="um-modal-title">
                  <Building2 size={18} color="#E29A3C" />
                  <span>{t.locationNames[activeLoc]}</span>
                </div>
                <button type="button" className="um-btn" onClick={() => setActiveLoc(null)}>
                  <X size={14} />
                  {t.backToStreet}
                </button>
              </div>

              <div className="um-modal-body">
                {activeLoc === 'estatua_trabalhadores' && (
                  <div className="um-monument-split">
                    {/* Left Column: Framed Pixel-Art Monument Sprite Showcase */}
                    <div className="um-monument-showcase">
                      <span className="um-monument-rivet is-tl" aria-hidden="true" />
                      <span className="um-monument-rivet is-tr" aria-hidden="true" />
                      <span className="um-monument-rivet is-bl" aria-hidden="true" />
                      <span className="um-monument-rivet is-br" aria-hidden="true" />

                      <div className="um-monument-stage">
                        <img
                          src="/sprites/objetos/monumento_trabalhadores.png?v=2"
                          alt="Monumento aos Trabalhadores e Pioneiros de Nova Liberdade"
                          className="um-monument-img"
                        />
                      </div>

                      <div className="um-monument-caption">
                        <span>BRONZE &amp; GRANITO</span>
                        <span>·</span>
                        <span>PRAÇA CENTRAL D03</span>
                      </div>
                    </div>

                    {/* Right Column: Memorial Description, Bronze Plaque & Carvalho Legacy */}
                    <div className="um-monument-dossier">
                      <div>
                        <div className="um-monument-kicker">
                          MARCO HISTÓRICO · FUNDAÇÃO SUBTERRÂNEA
                        </div>
                        <h3 className="um-monument-heading">
                          Memorial aos Trabalhadores &amp; Pioneiros
                        </h3>
                      </div>

                      <div className="um-monument-plaque">
                        <div className="um-monument-plaque-title">
                          “AOS CONSTRUTORES DE NOVA LIBERDADE”
                        </div>
                        <p className="um-monument-plaque-body">
                          Esculpida sob um dos grandes túneis refletores de luz natural, a obra em bronze e pátina homenageia os operários, engenheiros e soldados especialistas em construção que abriram a rocha viva e deram a vida para erguer esta cidade subterrânea após a guerra.
                        </p>
                      </div>

                      <div className="um-monument-pillars">
                        <div className="um-monument-pillar-row">
                          <span className="um-monument-pillar-tag">OPERÁRIOS</span>
                          <span>Picareta erguida ao duto solar — escavação das galerias na rocha matriz.</span>
                        </div>
                        <div className="um-monument-pillar-row">
                          <span className="um-monument-pillar-tag">ENGENHEIROS</span>
                          <span>Plantas e lanterna de túnel — dutos de luz, ar e rede hidráulica.</span>
                        </div>
                        <div className="um-monument-pillar-row">
                          <span className="um-monument-pillar-tag">ESPECIALISTAS</span>
                          <span>Viga e blindagem pesada — sustentação das abóbadas de concreto.</span>
                        </div>
                      </div>

                      <div className="um-monument-heritage">
                        <span className="um-monument-heritage-label">REGISTRO DE 1ª GERAÇÃO · LEGADO CARVALHO</span>
                        <p>
                          Entre os nomes gravados na base original está o do seu avô e da família <strong>Carvalho</strong> — motivo histórico pelo qual sua oficina ainda mantém a concessão do <strong>Box 07</strong> no coração comercial do Distrito 3.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeLoc === 'mural_rede' && (
                  <section className="um-section">
                    <div className="um-section-heading">
                      <span>Terminal de Rede Local · Intranet D03</span>
                      <span className="um-meta-line" style={{ marginTop: 0, color: '#57C8C5' }}>
                        Dia {state.day} · Rede Interna
                      </span>
                    </div>
                    <div className="um-list">
                      <div className="um-list-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}>
                        <div style={{ fontWeight: 700, color: '#E29A3C' }}>{bulletin.headline}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{bulletin.summary}</div>
                        <div className="um-meta-line">{bulletin.explanation}</div>
                      </div>
                      <div className="um-list-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}>
                        <div style={{ fontWeight: 700, color: '#57C8C5' }}>Infraestrutura: Placas Solares &amp; Dessalinizadora 24h</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          A dessalinizadora opera em carga máxima (~60% da energia urbana). Técnicos alertam para possíveis cortes programados de água nos níveis inferiores e oscilações de luz.
                        </div>
                      </div>
                      <div className="um-list-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}>
                        <div style={{ fontWeight: 700, color: '#7cc447' }}>Escambo Regional · Lago Verde</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Caravana de Lago Verde descarregou peixes na Doca em troca de peças elétricas e mantimentos de Nova Liberdade.
                        </div>
                      </div>
                      <div className="um-list-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 4 }}>
                        <div style={{ fontWeight: 700, color: '#f29544' }}>Cofre da Cidade · Energia Independente</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Registro das Moedas da Liberdade operante com servidor próprio, isolado da rede comercial do Distrito 3.
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {activeLoc === 'lixao' && (
                  <div className="um-dump-scene">
                    <div>
                      <div style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 16, color: '#A84742' }}>
                        Lixão Subterrâneo · Descarte Semanal
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 640 }}>
                        Espaço amplo e sujo com pilhas altas de detritos, contêineres danificados, poças e névoa mineral. Silhuetas distantes se movem entre as colunas estruturais.
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button type="button" className="um-btn um-btn-primary" onClick={handleScavengeDump}>
                        {t.scavengeBtn}
                      </button>
                    </div>
                  </div>
                )}

                {activeLoc === 'servico_publico' && (
                  <div className="um-grid-2">
                    <section className="um-section">
                      <div className="um-section-heading">
                        <span>Guichê de Licenças (Presencial)</span>
                        <ShieldCheck size={14} />
                      </div>
                      {[
                        { key: 'eletronicos' as const, name: 'Autorização de Eletrônicos Recuperados (MIS001)', cost: 140 },
                        { key: 'reparo' as const, name: 'Alvará Técnico de Bancada & Solda (MIS001)', cost: 160 },
                      ].map((lic) => (
                        <div key={lic.key} className="um-list-row">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <PixelCounterItem spriteUrl="/sprites/objetos/licenca_mis001.png" size={38} />
                            <span style={{ fontWeight: 700 }}>{lic.name}</span>
                          </div>
                          {state.licenses[lic.key] ? (
                            <span className="um-meta-line um-state-mint">{t.owned}</span>
                          ) : (
                            <button
                              type="button"
                              className="um-btn um-btn-primary"
                              onClick={() => {
                                if (state.money < lic.cost) {
                                  playErrorBuzz();
                                  return notify('Caixa insuficiente.');
                                }
                                setState((p) => ({
                                  ...p,
                                  money: p.money - lic.cost,
                                  licenses: { ...p.licenses, [lic.key]: true },
                                }));
                                playCoinChime();
                                notify(`${lic.name} emitida.`);
                              }}
                            >
                              {t.buyBtn} Cr$ {lic.cost}
                            </button>
                          )}
                        </div>
                      ))}
                    </section>

                    <section className="um-section">
                      <div className="um-section-heading">
                        <span>Boletins da Cidade</span>
                        <Newspaper size={14} />
                      </div>
                      <div className="um-list">
                        {BULLETINS.map((b) => (
                          <div key={b.id} className="um-list-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                            <span className="um-meta-line" style={{ color: b.id === bulletin.id ? '#57C8C5' : 'var(--accent-amber)' }}>
                              {b.date} {b.id === bulletin.id ? '· ATIVO' : ''}
                            </span>
                            <strong>{b.headline}</strong>
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{b.explanation}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {toast && <div className="um-toast">{toast}</div>}
      </main>

      <footer className="um-bottom-bar">
        <div className="um-bottom-brand">
          <span className="um-brand-wordmark">UNDERMARKET</span>
          <span className="um-bottom-sub">
            {state.playerName ? `${state.playerName} · D03` : 'Distrito 3'}
          </span>
        </div>

        <div className="um-hotbar" role="region" aria-label="Atalhos da Mochila">
          <div className="um-hotbar-slots">
            {[0, 1, 2, 3].map((slotIdx) => {
              const slotItem = state.backpackInventory[slotIdx] ?? null;
              const condDotColor = slotItem
                ? slotItem.condition === 'broken'
                  ? '#DF7B75'
                  : slotItem.condition === 'worn'
                    ? '#E29A3C'
                    : slotItem.condition === 'good'
                      ? '#9CD672'
                      : '#57C8C5'
                : undefined;
              const slotHint = slotItem
                ? activeLoc === 'sua_loja'
                  ? `[${slotIdx + 1}] ${slotItem.name} (${t.conditionLabels[slotItem.condition]}) — Clique para enviar à loja`
                  : `[${slotIdx + 1}] ${slotItem.name} (${t.conditionLabels[slotItem.condition]}) — Clique para ver na Mochila`
                : `Slot [${slotIdx + 1}] vazio — Clique para abrir a Mochila`;

              return (
                <button
                  key={slotIdx}
                  type="button"
                  className={`um-hotbar-slot ${slotItem ? 'has-item' : ''}`}
                  title={slotHint}
                  aria-label={slotHint}
                  onClick={() => handleHotbarSlotAction(slotIdx)}
                >
                  <span className="um-hotbar-key">{slotIdx + 1}</span>
                  {slotItem ? (
                    <>
                      <PixelCounterItem item={slotItem} category={slotItem.category} size={26} />
                      <span
                        className="um-hotbar-dot"
                        style={{ backgroundColor: condDotColor }}
                      />
                    </>
                  ) : (
                    <span className="um-hotbar-empty" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`um-hotbar-bag-btn ${showBackpackModal ? 'is-active' : ''}`}
            onClick={() => {
              playRepairClink();
              setShowBackpackModal((prev) => !prev);
            }}
            title={`Abrir Mochila Completa (${state.backpackInventory.length}/${BACKPACK_CONFIG[state.backpackTier].capacity}) · Atalho [B]`}
          >
            <PixelCounterItem
              spriteUrl={
                state.backpackTier >= 2
                  ? '/sprites/objetos/mochila_exp002.png'
                  : '/sprites/objetos/mochila_exp001.png'
              }
              size={22}
            />
            <span>Mochila</span>
            <span className="um-hotbar-bag-count">
              {state.backpackInventory.length}/{BACKPACK_CONFIG[state.backpackTier].capacity}
            </span>
          </button>
        </div>

        <div className="um-bottom-controls">
          <span className="um-kbd">A</span>/<span className="um-kbd">D</span>{' '}
          <span className="um-kbd">Shift</span> <span className="um-kbd">E</span>
        </div>
      </footer>
      {!inMainMenu && state.setupDone && (
        <QuickGuide
          isOpen={showQuickGuide}
          onClose={() => setShowQuickGuide(false)}
          onOpenRename={() => {
            setShowQuickGuide(false);
            setDraftPlayerName(state.playerName);
            setDraftShopName(state.shopName);
            setEditingProfileNames(true);
            setShowProfileMenu(true);
          }}
        />
      )}
    </div>
  );
}

export default App;
