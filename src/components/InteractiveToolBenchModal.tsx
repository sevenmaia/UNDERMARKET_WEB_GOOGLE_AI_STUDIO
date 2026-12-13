import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Sparkles, Wrench, X, Zap } from 'lucide-react';
import type { InventoryItem, ShopMode, ToolState } from '../data/types';
import { getCachedSpriteImage, getItemSpriteUrl } from '../data/itemSprites';
import {
  playClothRub,
  playFocusPing,
  playMenuSelect,
  playRepairClink,
  playScrewTurn,
  playSolderSizzle,
  playSprayMist,
} from '../engine/sfx';
import {
  generateDirtBlotches,
  generateLupaHotspots,
  generateScrewPoints,
  generateSolderJoints,
  hashString,
  mulberry32,
  TOOL_CURSOR_SPRITES,
  type InteractiveBenchTool,
  type LupaHotspot,
  type ScrewPoint,
  type SolderJoint,
} from '../engine/workbenchMinigame';

export interface InteractiveToolBenchModalProps {
  isOpen: boolean;
  item: InventoryItem | null;
  shopMode: ShopMode;
  tools: ToolState;
  parts: number;
  supplies: number;
  initialTool: InteractiveBenchTool;
  onClose: () => void;
  onCompleteLupa: () => void;
  onCompleteScan: () => void;
  onCompleteClean: () => void;
  onCompleteSolder: () => void;
  onCompleteReplacePart: () => void;
  onNotify: (msg: string) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingScrew {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  life: number;
}

const CW = 680;
const CH = 430;
const SOAK_COLS = 18;
const SOAK_ROWS = 14;
const SCAN_COLS = 12;

const TOOL_ORDER: InteractiveBenchTool[] = [
  'lupa',
  'scanner',
  'spray',
  'cloth',
  'solder',
  'screwdriver',
];

function computeItemDrawRect(item: InventoryItem, img: HTMLImageElement | null) {
  const maxW = 350;
  const maxH = 236;
  const natW = img && img.naturalWidth > 0 ? img.naturalWidth : 64;
  const natH = img && img.naturalHeight > 0 ? img.naturalHeight : 64;
  const ratio = natW / natH;

  let h = maxH;
  let w = Math.round(h * ratio);
  if (w > maxW) {
    w = maxW;
    h = Math.round(w / ratio);
  }
  return {
    x: Math.round(CW / 2 - w / 2),
    y: Math.round(CH / 2 - h / 2),
    w,
    h,
  };
}

export const InteractiveToolBenchModal: React.FC<InteractiveToolBenchModalProps> = ({
  isOpen,
  item,
  shopMode,
  tools,
  parts,
  supplies,
  initialTool,
  onClose,
  onCompleteLupa,
  onCompleteScan,
  onCompleteClean,
  onCompleteSolder,
  onCompleteReplacePart,
  onNotify,
}) => {
  const [activeTool, setActiveTool] = useState<InteractiveBenchTool>(initialTool);
  const [hudProgress, setHudProgress] = useState(0);
  const [hudStatusText, setHudStatusText] = useState('');
  const [revealedHotspots, setRevealedHotspots] = useState<LupaHotspot[]>([]);
  const [cleanPct, setCleanPct] = useState(0);
  const [scanPct, setScanPct] = useState(0);
  const [solderDoneCount, setSolderDoneCount] = useState(0);
  const [solderTotalCount, setSolderTotalCount] = useState(3);
  const [screwDoneCount, setScrewDoneCount] = useState(0);
  const [partStage, setPartStage] = useState<'screws' | 'damaged' | 'empty' | 'installed'>('screws');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeToolRef = useRef<InteractiveBenchTool>(initialTool);
  activeToolRef.current = activeTool;

  const latestPropsRef = useRef({
    item,
    shopMode,
    tools,
    parts,
    supplies,
    onCompleteLupa,
    onCompleteScan,
    onCompleteClean,
    onCompleteSolder,
    onCompleteReplacePart,
    onNotify,
  });
  latestPropsRef.current = {
    item,
    shopMode,
    tools,
    parts,
    supplies,
    onCompleteLupa,
    onCompleteScan,
    onCompleteClean,
    onCompleteSolder,
    onCompleteReplacePart,
    onNotify,
  };

  useEffect(() => {
    if (isOpen) {
      setActiveTool(initialTool);
    }
  }, [isOpen, initialTool]);

  const itemSpriteUrl = useMemo(() => (item ? getItemSpriteUrl(item, item.category) : ''), [item]);

  // Keep per-item interactive simulation state in refs so 60fps loop runs smoothly
  const simRef = useRef<{
    itemId: string;
    mouseX: number;
    mouseY: number;
    prevMouseX: number;
    prevMouseY: number;
    mouseInside: boolean;
    mouseDown: boolean;
    hotspots: LupaHotspot[];
    scanVisited: boolean[];
    dirtCanvas: HTMLCanvasElement | null;
    foamCanvas: HTMLCanvasElement | null;
    dirtInitialPixels: number;
    dirtClearedPct: number;
    lastDirtSampleAt: number;
    soakedGrid: boolean[];
    joints: SolderJoint[];
    screws: ScrewPoint[];
    partStage: 'screws' | 'damaged' | 'empty' | 'installed';
    particles: Particle[];
    floatingScrews: FloatingScrew[];
    fired: Record<string, boolean>;
    lastSmokeAt: number;
    hudSyncAt: number;
    missingResourceWarned: boolean;
  }>({
    itemId: '',
    mouseX: CW / 2,
    mouseY: CH / 2,
    prevMouseX: CW / 2,
    prevMouseY: CH / 2,
    mouseInside: false,
    mouseDown: false,
    hotspots: [],
    scanVisited: Array(SCAN_COLS).fill(false),
    dirtCanvas: null,
    foamCanvas: null,
    dirtInitialPixels: 0,
    dirtClearedPct: 0,
    lastDirtSampleAt: 0,
    soakedGrid: Array(SOAK_COLS * SOAK_ROWS).fill(false),
    joints: [],
    screws: [],
    partStage: 'screws',
    particles: [],
    floatingScrews: [],
    fired: {},
    lastSmokeAt: 0,
    hudSyncAt: 0,
    missingResourceWarned: false,
  });

  // Preload all 6 tool sprites + active item sprite
  useEffect(() => {
    TOOL_ORDER.forEach((key) => {
      getCachedSpriteImage(TOOL_CURSOR_SPRITES[key].spriteUrl);
    });
    if (itemSpriteUrl) {
      getCachedSpriteImage(itemSpriteUrl);
    }
  }, [itemSpriteUrl]);

  // Re-initialize simulation only when opening or switching item ID
  useEffect(() => {
    if (!isOpen || !item) return;

    const dirtCanvas = document.createElement('canvas');
    dirtCanvas.width = CW;
    dirtCanvas.height = CH;
    const dCtx = dirtCanvas.getContext('2d');

    const foamCanvas = document.createElement('canvas');
    foamCanvas.width = CW;
    foamCanvas.height = CH;

    let initialDirtPixels = 0;
    if (dCtx && !item.cleaned) {
      const blotches = generateDirtBlotches(item);
      const rect = computeItemDrawRect(item, getCachedSpriteImage(getItemSpriteUrl(item, item.category)));
      for (const b of blotches) {
        const bx = rect.x + b.nx * rect.w;
        const by = rect.y + b.ny * rect.h;
        const grad = dCtx.createRadialGradient(bx, by, 2, bx, by, b.radius);
        grad.addColorStop(0, b.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        dCtx.save();
        dCtx.globalAlpha = b.alpha;
        dCtx.fillStyle = grad;
        dCtx.beginPath();
        dCtx.arc(bx, by, b.radius, 0, Math.PI * 2);
        dCtx.fill();
        dCtx.restore();
      }
      const data = dCtx.getImageData(0, 0, CW, CH).data;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] > 28) initialDirtPixels++;
      }
    }

    const hotspots = generateLupaHotspots(item);
    const joints = generateSolderJoints(item);
    const screws = generateScrewPoints(item);
    const initialPartStage = item.repaired && !item.internalFault ? 'installed' : 'screws';

    simRef.current = {
      itemId: item.id,
      mouseX: CW / 2,
      mouseY: CH / 2,
      prevMouseX: CW / 2,
      prevMouseY: CH / 2,
      mouseInside: false,
      mouseDown: false,
      hotspots,
      scanVisited: Array(SCAN_COLS).fill(Boolean(item.scanned)),
      dirtCanvas,
      foamCanvas,
      dirtInitialPixels: Math.max(1, initialDirtPixels),
      dirtClearedPct: item.cleaned ? 100 : 0,
      lastDirtSampleAt: 0,
      soakedGrid: Array(SOAK_COLS * SOAK_ROWS).fill(false),
      joints: item.repaired && item.condition === 'mint'
        ? joints.map((j) => ({ ...j, progress: 1, done: true }))
        : joints,
      screws: initialPartStage === 'installed'
        ? screws.map((s) => ({ ...s, progress: 1, removed: true }))
        : screws,
      partStage: initialPartStage,
      particles: [],
      floatingScrews: [],
      fired: {},
      lastSmokeAt: 0,
      hudSyncAt: 0,
      missingResourceWarned: false,
    };

    setRevealedHotspots([...hotspots]);
    setCleanPct(item.cleaned ? 100 : 0);
    setScanPct(item.scanned ? 100 : 0);
    setSolderDoneCount(simRef.current.joints.filter((j) => j.done).length);
    setSolderTotalCount(joints.length);
    setScrewDoneCount(simRef.current.screws.filter((s) => s.removed).length);
    setPartStage(initialPartStage);
  }, [isOpen, item?.id]);

  const isToolAvailable = (toolKey: InteractiveBenchTool): { ok: boolean; badge?: string } => {
    if (toolKey === 'lupa') return tools.lupa ? { ok: true } : { ok: false, badge: 'Oficina' };
    if (toolKey === 'scanner') return tools.scanner ? { ok: true } : { ok: false, badge: 'Oficina' };
    if (shopMode === 'balcao') return { ok: false, badge: 'Bancada' };
    if (toolKey === 'spray' || toolKey === 'cloth') return tools.limpador ? { ok: true } : { ok: false, badge: 'Oficina' };
    if (toolKey === 'solder') return tools.solda ? { ok: true } : { ok: false, badge: 'Oficina' };
    return tools.kitReparo ? { ok: true } : { ok: false, badge: 'Oficina' };
  };

  // Keyboard switching 1-6 between bench tools
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < TOOL_ORDER.length) {
        const key = TOOL_ORDER[idx];
        const avail = isToolAvailable(key);
        if (avail.ok) {
          playRepairClink();
          setActiveTool(key);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, shopMode, tools]);

  // Main 60fps Canvas Loop
  useEffect(() => {
    if (!isOpen || !item) return;

    let rafId = 0;
    let lastTime = performance.now();

    const spawnParticles = (
      x: number,
      y: number,
      count: number,
      color: string,
      speed = 65,
      size = 2.5,
      upward = 0,
      life = 0.45,
    ) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.3 + Math.random() * 0.7) * speed;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - upward,
          life,
          maxLife: life,
          size: size * (0.7 + Math.random() * 0.6),
          color,
        });
      }
    };

    const sampleDirtCleared = (now: number) => {
      const sim = simRef.current;
      if (!sim.dirtCanvas || now - sim.lastDirtSampleAt < 110) return;
      sim.lastDirtSampleAt = now;
      const dCtx = sim.dirtCanvas.getContext('2d');
      if (!dCtx) return;
      const data = dCtx.getImageData(0, 0, CW, CH).data;
      let remaining = 0;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] > 28) remaining++;
      }
      const pct = Math.max(
        0,
        Math.min(100, Math.round((1 - remaining / sim.dirtInitialPixels) * 100)),
      );
      sim.dirtClearedPct = Math.max(sim.dirtClearedPct, pct);
    };

    const drawItemWithOverlays = (
      ctx: CanvasRenderingContext2D,
      curItem: InventoryItem,
      itemImg: HTMLImageElement | null,
      rect: { x: number; y: number; w: number; h: number },
      showDirt: boolean,
      highlightHotspots: boolean,
      now: number,
    ) => {
      if (itemImg && itemImg.complete && itemImg.naturalWidth > 0) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(itemImg, rect.x, rect.y, rect.w, rect.h);
        ctx.restore();
      } else {
        ctx.fillStyle = '#27212D';
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        ctx.strokeStyle = '#E29A3C';
        ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
      }

      const sim = simRef.current;
      if (showDirt && sim.dirtCanvas && !curItem.cleaned) {
        ctx.drawImage(sim.dirtCanvas, 0, 0);
      }
      if (showDirt && sim.foamCanvas && !curItem.cleaned) {
        ctx.drawImage(sim.foamCanvas, 0, 0);
      }

      if (highlightHotspots) {
        const pulse = 0.55 + Math.sin(now * 0.006) * 0.35;
        for (const hs of sim.hotspots) {
          const hx = rect.x + hs.nx * rect.w;
          const hy = rect.y + hs.ny * rect.h;
          const col =
            hs.revealed
              ? hs.severity === 'danger'
                ? '#EF4444'
                : hs.severity === 'warn'
                  ? '#F59E0B'
                  : '#7CC447'
              : '#E29A3C';
          ctx.save();
          ctx.strokeStyle = col;
          ctx.lineWidth = hs.revealed ? 2 : 1.5;
          ctx.globalAlpha = hs.revealed ? 0.9 : pulse;
          ctx.beginPath();
          ctx.arc(hx, hy, hs.revealed ? 10 : 12, 0, Math.PI * 2);
          ctx.stroke();

          if (!hs.revealed && hs.progress > 0) {
            ctx.beginPath();
            ctx.lineWidth = 3;
            ctx.arc(hx, hy, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hs.progress);
            ctx.stroke();
          }

          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(hx, hy, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const live = latestPropsRef.current;
      const curItem = live.item;
      const tool = activeToolRef.current;
      const sim = simRef.current;

      if (!canvas || !ctx || !curItem) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const spriteUrl = getItemSpriteUrl(curItem, curItem.category);
      const itemImg = getCachedSpriteImage(spriteUrl);
      const rect = computeItemDrawRect(curItem, itemImg);
      const mx = sim.mouseX;
      const my = sim.mouseY;
      const vx = mx - sim.prevMouseX;
      const vy = my - sim.prevMouseY;
      const movedDist = Math.hypot(vx, vy);
      sim.prevMouseX = mx;
      sim.prevMouseY = my;

      // Update active tool simulation mechanics
      if (sim.mouseInside) {
        if (tool === 'lupa') {
          let changed = false;
          for (const hs of sim.hotspots) {
            if (hs.revealed) continue;
            const hx = rect.x + hs.nx * rect.w;
            const hy = rect.y + hs.ny * rect.h;
            const dist = Math.hypot(mx - hx, my - hy);
            if (dist <= 44) {
              hs.progress = Math.min(1, hs.progress + dt * (sim.mouseDown ? 3.2 : 1.75));
              changed = true;
              if (hs.progress >= 1) {
                hs.revealed = true;
                playFocusPing();
                spawnParticles(hx, hy, 10, hs.severity === 'danger' ? '#EF4444' : '#57C8C5', 70, 2.5);
              }
            }
          }
          const revCount = sim.hotspots.filter((h) => h.revealed).length;
          if (changed && revCount === sim.hotspots.length && !curItem.inspectedLupa && !sim.fired.lupa) {
            sim.fired.lupa = true;
            live.onCompleteLupa();
          }
        } else if (tool === 'scanner') {
          if (
            mx >= rect.x - 24 &&
            mx <= rect.x + rect.w + 24 &&
            my >= rect.y - 24 &&
            my <= rect.y + rect.h + 24
          ) {
            const normX = Math.max(0, Math.min(0.999, (mx - rect.x) / rect.w));
            const col = Math.floor(normX * SCAN_COLS);
            for (let c = Math.max(0, col - 1); c <= Math.min(SCAN_COLS - 1, col + 1); c++) {
              sim.scanVisited[c] = true;
            }
            const pct = Math.round(
              (sim.scanVisited.filter(Boolean).length / SCAN_COLS) * 100,
            );
            if (pct >= 85 && !curItem.scanned && !sim.fired.scanner) {
              sim.fired.scanner = true;
              playFocusPing();
              live.onCompleteScan();
            }
          }
        } else if (tool === 'spray' && sim.mouseDown && !curItem.cleaned) {
          if (live.supplies < 1) {
            if (!sim.missingResourceWarned) {
              sim.missingResourceWarned = true;
              live.onNotify('Sem suprimentos de limpeza no estoque.');
            }
          } else if (sim.foamCanvas) {
            const fCtx = sim.foamCanvas.getContext('2d');
            if (fCtx) {
              const grad = fCtx.createRadialGradient(mx, my, 2, mx, my, 24);
              grad.addColorStop(0, 'rgba(130, 232, 236, 0.30)');
              grad.addColorStop(1, 'rgba(130, 232, 236, 0)');
              fCtx.fillStyle = grad;
              fCtx.beginPath();
              fCtx.arc(mx, my, 24, 0, Math.PI * 2);
              fCtx.fill();
            }
            const gx = Math.floor(((mx - rect.x) / rect.w) * SOAK_COLS);
            const gy = Math.floor(((my - rect.y) / rect.h) * SOAK_ROWS);
            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const cx = gx + dx;
                const cy = gy + dy;
                if (cx >= 0 && cx < SOAK_COLS && cy >= 0 && cy < SOAK_ROWS) {
                  sim.soakedGrid[cy * SOAK_COLS + cx] = true;
                }
              }
            }
            playSprayMist();
            spawnParticles(mx, my, 4, '#A5F3FC', 55, 2.2, 10, 0.35);
          }
        } else if (tool === 'cloth' && sim.mouseDown && !curItem.cleaned) {
          if (live.supplies < 1) {
            if (!sim.missingResourceWarned) {
              sim.missingResourceWarned = true;
              live.onNotify('Sem suprimentos de limpeza no estoque.');
            }
          } else if (movedDist > 0.4 || sim.mouseDown) {
            const gx = Math.max(0, Math.min(SOAK_COLS - 1, Math.floor(((mx - rect.x) / rect.w) * SOAK_COLS)));
            const gy = Math.max(0, Math.min(SOAK_ROWS - 1, Math.floor(((my - rect.y) / rect.h) * SOAK_ROWS)));
            const isSoaked = sim.soakedGrid[gy * SOAK_COLS + gx];
            const radius = isSoaked ? 28 : 15;

            if (sim.dirtCanvas) {
              const dCtx = sim.dirtCanvas.getContext('2d');
              if (dCtx) {
                dCtx.save();
                dCtx.globalCompositeOperation = 'destination-out';
                const g = dCtx.createRadialGradient(mx, my, 2, mx, my, radius);
                g.addColorStop(0, 'rgba(0,0,0,0.95)');
                g.addColorStop(1, 'rgba(0,0,0,0)');
                dCtx.fillStyle = g;
                dCtx.beginPath();
                dCtx.arc(mx, my, radius, 0, Math.PI * 2);
                dCtx.fill();
                dCtx.restore();
              }
            }
            if (sim.foamCanvas) {
              const fCtx = sim.foamCanvas.getContext('2d');
              if (fCtx) {
                fCtx.save();
                fCtx.globalCompositeOperation = 'destination-out';
                fCtx.beginPath();
                fCtx.arc(mx, my, radius + 4, 0, Math.PI * 2);
                fCtx.fill();
                fCtx.restore();
              }
            }

            if (movedDist > 1.2) {
              playClothRub();
              spawnParticles(mx, my, 2, '#FEF3C7', 42, 2.2, 8, 0.32);
            }
            sampleDirtCleared(now);
            if (sim.dirtClearedPct >= 82 && !sim.fired.clean) {
              sim.fired.clean = true;
              sim.dirtClearedPct = 100;
              if (sim.dirtCanvas) {
                sim.dirtCanvas.getContext('2d')?.clearRect(0, 0, CW, CH);
              }
              if (sim.foamCanvas) {
                sim.foamCanvas.getContext('2d')?.clearRect(0, 0, CW, CH);
              }
              playFocusPing();
              spawnParticles(CW / 2, CH / 2, 28, '#FEF3C7', 130, 3.2, 20, 0.7);
              live.onCompleteClean();
            }
          }
        } else if (tool === 'solder') {
          if (now - sim.lastSmokeAt > 140) {
            sim.lastSmokeAt = now;
            spawnParticles(mx, my - 3, 1, 'rgba(203, 213, 225, 0.55)', 12, 3.4, 28, 0.7);
          }
          if (sim.mouseDown) {
            if (live.supplies < 1) {
              if (!sim.missingResourceWarned) {
                sim.missingResourceWarned = true;
                live.onNotify('Precisa de 1 Suprimento para soldar.');
              }
            } else {
              for (const j of sim.joints) {
                if (j.done) continue;
                const jx = rect.x + j.nx * rect.w;
                const jy = rect.y + j.ny * rect.h;
                if (Math.hypot(mx - jx, my - jy) <= 28) {
                  j.progress = Math.min(1, j.progress + dt * 1.45);
                  playSolderSizzle();
                  spawnParticles(jx, jy, 2, '#FBBF24', 90, 2.1, 15, 0.28);
                  if (j.progress >= 1) {
                    j.done = true;
                    playFocusPing();
                    spawnParticles(jx, jy, 14, '#57C8C5', 95, 2.6, 15, 0.5);
                  }
                  break;
                }
              }
              if (sim.joints.every((j) => j.done) && !sim.fired.solder) {
                sim.fired.solder = true;
                live.onCompleteSolder();
              }
            }
          }
        } else if (tool === 'screwdriver' && sim.partStage === 'screws' && sim.mouseDown) {
          if (live.parts < 1) {
            if (!sim.missingResourceWarned) {
              sim.missingResourceWarned = true;
              live.onNotify('Sem peças no estoque (compre na Doca ou Ferro-velho).');
            }
          } else {
            for (const s of sim.screws) {
              if (s.removed) continue;
              const sx = rect.x + s.nx * rect.w;
              const sy = rect.y + s.ny * rect.h;
              if (Math.hypot(mx - sx, my - sy) <= 26) {
                s.angle += dt * 16;
                s.progress = Math.min(1, s.progress + dt * 1.6);
                playScrewTurn();
                if (s.progress >= 1) {
                  s.removed = true;
                  sim.floatingScrews.push({
                    x: sx,
                    y: sy,
                    vx: (sx < CW / 2 ? -1 : 1) * (50 + Math.random() * 40),
                    vy: -95,
                    angle: s.angle,
                    life: 0.8,
                  });
                  playFocusPing();
                  if (sim.screws.every((sc) => sc.removed)) {
                    sim.partStage = 'damaged';
                    playRepairClink();
                  }
                }
                break;
              }
            }
          }
        }
      }

      // Draw Cutting Mat Background
      ctx.fillStyle = '#0F141B';
      ctx.fillRect(0, 0, CW, CH);

      // Subtle workbench spotlight vignette
      const spot = ctx.createRadialGradient(CW / 2, CH / 2, 40, CW / 2, CH / 2, 380);
      spot.addColorStop(0, 'rgba(226, 154, 60, 0.12)');
      spot.addColorStop(0.65, 'rgba(30, 41, 59, 0.15)');
      spot.addColorStop(1, 'rgba(6, 7, 11, 0.75)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, CW, CH);

      // Cutting mat grid lines
      ctx.save();
      ctx.strokeStyle = 'rgba(87, 200, 197, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 24; gx < CW; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 16);
        ctx.lineTo(gx, CH - 16);
        ctx.stroke();
      }
      for (let gy = 24; gy < CH; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(16, gy);
        ctx.lineTo(CW - 16, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 16, CW - 32, CH - 32);

      // Golden corner brackets
      ctx.strokeStyle = '#E29A3C';
      ctx.lineWidth = 2;
      const corners = [
        [24, 24, 1, 1],
        [CW - 24, 24, -1, 1],
        [24, CH - 24, 1, -1],
        [CW - 24, CH - 24, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * 18, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * 18);
        ctx.stroke();
      }
      ctx.restore();

      // Base Item + Dirt/Foam + Hotspots
      drawItemWithOverlays(ctx, curItem, itemImg, rect, true, tool === 'lupa', now);

      // Tool-specific Canvas overlays on the item
      if (tool === 'scanner') {
        // Draw scan progress strip along item bottom
        const barW = Math.min(260, rect.w);
        const barX = Math.round(CW / 2 - barW / 2);
        const barY = Math.min(CH - 36, rect.y + rect.h + 18);
        const segW = barW / SCAN_COLS;
        for (let c = 0; c < SCAN_COLS; c++) {
          ctx.fillStyle = sim.scanVisited[c] ? '#57C8C5' : '#1E293B';
          ctx.fillRect(barX + c * segW + 1, barY, Math.max(2, segW - 2), 6);
        }

        // Clipped X-Ray Circuit Window under mouse
        if (sim.mouseInside) {
          const lensR = 50;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(mx - lensR, my - lensR, lensR * 2, lensR * 2, 10);
          ctx.clip();

          ctx.fillStyle = 'rgba(7, 25, 32, 0.88)';
          ctx.fillRect(mx - lensR, my - lensR, lensR * 2, lensR * 2);

          // Procedural PCB trace network inside X-Ray box
          const rng = mulberry32(hashString(`${curItem.id}:pcb`));
          ctx.strokeStyle = '#57C8C5';
          ctx.lineWidth = 1.6;
          for (let t = 0; t < 10; t++) {
            const tx = rect.x + rng() * rect.w;
            const ty = rect.y + rng() * rect.h;
            const tx2 = tx + (rng() - 0.5) * 90;
            const ty2 = ty + (rng() - 0.5) * 90;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tx2, ty);
            ctx.lineTo(tx2, ty2);
            ctx.stroke();
            ctx.fillStyle = '#E29A3C';
            ctx.beginPath();
            ctx.arc(tx2, ty2, 3, 0, Math.PI * 2);
            ctx.fill();
          }

          if (curItem.internalFault) {
            const fx = rect.x + rect.w * 0.54;
            const fy = rect.y + rect.h * 0.48;
            ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
            ctx.beginPath();
            ctx.arc(fx, fy, 9 + Math.sin(now * 0.01) * 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#FEF3C7';
            ctx.font = 'bold 10px JetBrains Mono, monospace';
            ctx.fillText('FALHA', fx - 16, fy - 13);
          }

          // Animated horizontal scan beam
          const beamY = my - lensR + (((now * 0.08) % (lensR * 2)));
          ctx.strokeStyle = 'rgba(165, 243, 252, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(mx - lensR, beamY);
          ctx.lineTo(mx + lensR, beamY);
          ctx.stroke();
          ctx.restore();

          // Frame of X-Ray box
          ctx.save();
          ctx.strokeStyle = '#57C8C5';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(mx - lensR, my - lensR, lensR * 2, lensR * 2, 10);
          ctx.stroke();
          ctx.restore();
        }
      } else if (tool === 'solder') {
        for (const j of sim.joints) {
          const jx = rect.x + j.nx * rect.w;
          const jy = rect.y + j.ny * rect.h;
          ctx.save();
          // Copper pad
          ctx.fillStyle = j.done ? '#CBD5E1' : '#92400E';
          ctx.strokeStyle = j.done ? '#57C8C5' : '#F59E0B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(jx, jy, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (!j.done) {
            // Cracked trace line
            ctx.strokeStyle = '#110D14';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(jx - 6, jy - 4);
            ctx.lineTo(jx + 2, jy + 1);
            ctx.lineTo(jx + 6, jy + 5);
            ctx.stroke();

            if (j.progress > 0) {
              ctx.strokeStyle = '#FBBF24';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.arc(jx, jy, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * j.progress);
              ctx.stroke();
            }
          } else {
            // Shiny solder bead highlight
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(jx - 3, jy - 3, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      } else if (tool === 'screwdriver') {
        // Screws
        for (const s of sim.screws) {
          if (s.removed) continue;
          const sx = rect.x + s.nx * rect.w;
          const sy = rect.y + s.ny * rect.h;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = '#94A3B8';
          ctx.strokeStyle = '#0F172A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.rotate(s.angle);
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-6, 0);
          ctx.lineTo(6, 0);
          ctx.stroke();
          ctx.restore();

          if (s.progress > 0) {
            ctx.save();
            ctx.strokeStyle = '#E29A3C';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(sx, sy, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.progress);
            ctx.stroke();
            ctx.restore();
          }
        }

        // Cutaway interior bay once all 4 screws are out
        if (sim.partStage !== 'screws') {
          const bayW = 156;
          const bayH = 104;
          const bayX = Math.round(CW / 2 - bayW / 2);
          const bayY = Math.round(CH / 2 - bayH / 2);
          ctx.save();
          ctx.fillStyle = 'rgba(12, 16, 24, 0.94)';
          ctx.strokeStyle = sim.partStage === 'installed' ? '#7CC447' : '#57C8C5';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(bayX, bayY, bayW, bayH, 6);
          ctx.fill();
          ctx.stroke();

          if (sim.partStage === 'damaged') {
            ctx.fillStyle = '#7F1D1D';
            ctx.strokeStyle = '#EF4444';
            ctx.lineWidth = 2;
            ctx.fillRect(bayX + 28, bayY + 24, bayW - 56, bayH - 48);
            ctx.strokeRect(bayX + 28, bayY + 24, bayW - 56, bayH - 48);
            ctx.fillStyle = '#FECACA';
            ctx.font = 'bold 11px JetBrains Mono, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('PEÇA QUEIMADA', CW / 2, CH / 2 - 2);
            ctx.fillStyle = '#F59E0B';
            ctx.font = '10px JetBrains Mono, monospace';
            ctx.fillText('Clique para remover', CW / 2, CH / 2 + 14);
          } else if (sim.partStage === 'empty') {
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = '#57C8C5';
            ctx.lineWidth = 2;
            ctx.strokeRect(bayX + 28, bayY + 24, bayW - 56, bayH - 48);
            ctx.setLineDash([]);
            ctx.fillStyle = '#A5F3FC';
            ctx.font = 'bold 11px JetBrains Mono, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('ENCAIXE VAZIO', CW / 2, CH / 2 - 2);
            ctx.fillStyle = '#57C8C5';
            ctx.font = '10px JetBrains Mono, monospace';
            ctx.fillText('Clique para inserir Peça Nova', CW / 2, CH / 2 + 14);
          } else {
            ctx.fillStyle = '#14532D';
            ctx.strokeStyle = '#7CC447';
            ctx.lineWidth = 2;
            ctx.fillRect(bayX + 28, bayY + 24, bayW - 56, bayH - 48);
            ctx.strokeRect(bayX + 28, bayY + 24, bayW - 56, bayH - 48);
            ctx.fillStyle = '#DCFCE7';
            ctx.font = 'bold 11px JetBrains Mono, monospace';
            ctx.textAlign = 'center';
            ctx.fillText('COMPONENTE NOVO OK', CW / 2, CH / 2 + 4);
          }
          ctx.restore();
        }
      }

      // Floating popped screws
      for (let i = sim.floatingScrews.length - 1; i >= 0; i--) {
        const fs = sim.floatingScrews[i];
        fs.x += fs.vx * dt;
        fs.y += fs.vy * dt;
        fs.vy += 320 * dt;
        fs.angle += dt * 14;
        fs.life -= dt;
        if (fs.life <= 0) {
          sim.floatingScrews.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, fs.life / 0.8);
        ctx.translate(fs.x, fs.y);
        ctx.rotate(fs.angle);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(-5, -2, 10, 4);
        ctx.restore();
      }

      // Particles (mist, sparkles, sparks, solder smoke)
      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) {
          sim.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Physical Tool Cursor replacing the OS mouse
      if (sim.mouseInside) {
        if (tool === 'lupa') {
          const lensR = 54;
          // 2.2x Clipped Magnifying Lens
          ctx.save();
          ctx.beginPath();
          ctx.arc(mx, my, lensR, 0, Math.PI * 2);
          ctx.clip();

          ctx.fillStyle = '#0B0F16';
          ctx.fillRect(mx - lensR, my - lensR, lensR * 2, lensR * 2);

          ctx.translate(mx, my);
          ctx.scale(2.2, 2.2);
          ctx.translate(-mx, -my);
          drawItemWithOverlays(ctx, curItem, itemImg, rect, true, true, now);
          ctx.restore();

          // Glass tint + specular glare
          ctx.save();
          ctx.fillStyle = 'rgba(130, 220, 235, 0.08)';
          ctx.beginPath();
          ctx.arc(mx, my, lensR, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(mx, my, lensR - 7, -Math.PI * 0.85, -Math.PI * 0.45);
          ctx.stroke();

          // Brass & Wood Handle extending down-right
          const ang = Math.PI * 0.25;
          const hx1 = mx + Math.cos(ang) * (lensR - 1);
          const hy1 = my + Math.sin(ang) * (lensR - 1);
          const hx2 = mx + Math.cos(ang) * (lensR + 46);
          const hy2 = my + Math.sin(ang) * (lensR + 46);
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#141013';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(hx1, hy1);
          ctx.lineTo(hx2, hy2);
          ctx.stroke();

          ctx.strokeStyle = '#7C3F16';
          ctx.lineWidth = 9;
          ctx.beginPath();
          ctx.moveTo(hx1, hy1);
          ctx.lineTo(hx2, hy2);
          ctx.stroke();

          // Brass ring bezel
          ctx.strokeStyle = '#141013';
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(mx, my, lensR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#E29A3C';
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(mx, my, lensR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          const toolSprite = getCachedSpriteImage(TOOL_CURSOR_SPRITES[tool].spriteUrl);
          if (toolSprite) {
            const natW = toolSprite.naturalWidth;
            const natH = toolSprite.naturalHeight;
            const targetH = tool === 'cloth' ? 54 : 62;
            const drawW = Math.round(targetH * (natW / natH));

            ctx.save();
            ctx.translate(mx, my);
            if (tool === 'spray') {
              ctx.translate(22, 18);
              ctx.rotate(sim.mouseDown ? -0.34 : -0.18);
              ctx.drawImage(toolSprite, -Math.round(drawW / 2), -Math.round(targetH / 2), drawW, targetH);
            } else if (tool === 'cloth') {
              const tilt = Math.max(-0.35, Math.min(0.35, vx * 0.02));
              ctx.rotate(tilt);
              const pressScale = sim.mouseDown ? 0.92 : 1;
              ctx.scale(pressScale, pressScale);
              ctx.drawImage(toolSprite, -Math.round(drawW / 2), -Math.round(targetH / 2), drawW, targetH);
            } else if (tool === 'solder') {
              ctx.rotate(-0.62);
              ctx.drawImage(toolSprite, 0, -Math.round(targetH * 0.85), drawW, targetH);
            } else if (tool === 'screwdriver') {
              const wiggle = sim.mouseDown ? Math.sin(now * 0.04) * 0.14 : 0;
              ctx.rotate(-0.55 + wiggle);
              ctx.drawImage(toolSprite, -Math.round(drawW / 2), -targetH + 4, drawW, targetH);
            } else if (tool === 'scanner') {
              ctx.translate(48, 48);
              ctx.rotate(-0.2);
              ctx.drawImage(toolSprite, -Math.round(drawW / 2), -Math.round(targetH / 2), drawW, targetH);
            }
            ctx.restore();

            // Hot tip highlight for solder
            if (tool === 'solder') {
              ctx.save();
              ctx.fillStyle = '#FEF3C7';
              ctx.shadowColor = '#F59E0B';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }

      // Sync React HUD state cleanly ~8x/sec
      if (now - sim.hudSyncAt > 120) {
        sim.hudSyncAt = now;
        const rev = sim.hotspots.filter((h) => h.revealed).length;
        const sPct = Math.round((sim.scanVisited.filter(Boolean).length / SCAN_COLS) * 100);
        const sDone = sim.joints.filter((j) => j.done).length;
        const scDone = sim.screws.filter((s) => s.removed).length;

        setRevealedHotspots(sim.hotspots.map((h) => ({ ...h })));
        setCleanPct(curItem.cleaned ? 100 : sim.dirtClearedPct);
        setScanPct(curItem.scanned ? 100 : sPct);
        setSolderDoneCount(sDone);
        setSolderTotalCount(sim.joints.length);
        setScrewDoneCount(scDone);
        setPartStage(sim.partStage);

        if (tool === 'lupa') {
          setHudProgress(Math.round((rev / Math.max(1, sim.hotspots.length)) * 100));
          setHudStatusText(`Pontos inspecionados: ${rev}/${sim.hotspots.length}`);
        } else if (tool === 'scanner') {
          const val = curItem.scanned ? 100 : sPct;
          setHudProgress(val);
          setHudStatusText(`Varredura do circuito: ${val}%`);
        } else if (tool === 'spray' || tool === 'cloth') {
          const val = curItem.cleaned ? 100 : sim.dirtClearedPct;
          const soakedCount = sim.soakedGrid.filter(Boolean).length;
          setHudProgress(val);
          setHudStatusText(
            curItem.cleaned
              ? 'Objeto limpo e brilhando (100%).'
              : tool === 'spray' && soakedCount > 8
                ? `Solvente aplicado! Pegue o Pano [4] e esfregue (${val}% limpo)`
                : `Limpeza da carcaça: ${val}% (meta 82%)`,
          );
        } else if (tool === 'solder') {
          setHudProgress(Math.round((sDone / Math.max(1, sim.joints.length)) * 100));
          setHudStatusText(`Pontos soldados: ${sDone}/${sim.joints.length}`);
        } else {
          const stagePct =
            sim.partStage === 'installed'
              ? 100
              : sim.partStage === 'empty'
                ? 85
                : sim.partStage === 'damaged'
                  ? 70
                  : Math.round((scDone / 4) * 65);
          setHudProgress(stagePct);
          setHudStatusText(
            sim.partStage === 'screws'
              ? `Parafusos soltos: ${scDone}/4`
              : sim.partStage === 'damaged'
                ? 'Tampa aberta! Clique na peça queimada para remover.'
                : sim.partStage === 'empty'
                  ? 'Clique no encaixe vazio para instalar a peça nova!'
                  : 'Componente novo instalado!',
          );
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, item?.id]);

  if (!isOpen || !item) return null;

  const updatePointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    simRef.current.mouseX = ((e.clientX - rect.left) / rect.width) * CW;
    simRef.current.mouseY = ((e.clientY - rect.top) / rect.height) * CH;
    simRef.current.mouseInside = true;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updatePointerPos(e);
    simRef.current.mouseDown = true;

    const tool = activeToolRef.current;
    const sim = simRef.current;
    const live = latestPropsRef.current;

    if (tool === 'screwdriver' && sim.partStage === 'screws' && live.parts >= 1) {
      const spriteUrl = live.item ? getItemSpriteUrl(live.item, live.item.category) : '';
      const itemImg = spriteUrl ? getCachedSpriteImage(spriteUrl) : null;
      if (live.item) {
        const rect = computeItemDrawRect(live.item, itemImg);
        for (const s of sim.screws) {
          if (s.removed) continue;
          const sx = rect.x + s.nx * rect.w;
          const sy = rect.y + s.ny * rect.h;
          if (Math.hypot(sim.mouseX - sx, sim.mouseY - sy) <= 28) {
            s.angle += 1.1;
            s.progress = Math.min(1, s.progress + 0.28);
            playScrewTurn();
            if (s.progress >= 1) {
              s.removed = true;
              sim.floatingScrews.push({
                x: sx,
                y: sy,
                vx: (sx < CW / 2 ? -1 : 1) * (50 + Math.random() * 40),
                vy: -95,
                angle: s.angle,
                life: 0.8,
              });
              playFocusPing();
              if (sim.screws.every((sc) => sc.removed)) {
                sim.partStage = 'damaged';
                setPartStage('damaged');
                playRepairClink();
              }
            }
            break;
          }
        }
      }
    }

    if (tool === 'screwdriver' && (sim.partStage === 'damaged' || sim.partStage === 'empty')) {
      const bayW = 156;
      const bayH = 104;
      const bayX = Math.round(CW / 2 - bayW / 2);
      const bayY = Math.round(CH / 2 - bayH / 2);
      const insideBay =
        sim.mouseX >= bayX &&
        sim.mouseX <= bayX + bayW &&
        sim.mouseY >= bayY &&
        sim.mouseY <= bayY + bayH;

      if (insideBay) {
        if (live.parts < 1) {
          live.onNotify('Sem peças no estoque (compre na Doca ou Ferro-velho).');
          return;
        }
        if (sim.partStage === 'damaged') {
          sim.partStage = 'empty';
          setPartStage('empty');
          playScrewTurn();
        } else if (sim.partStage === 'empty') {
          sim.partStage = 'installed';
          setPartStage('installed');
          playFocusPing();
          if (!sim.fired.replace) {
            sim.fired.replace = true;
            live.onCompleteReplacePart();
          }
        }
      }
    }
  };

  const handleQuickComplete = () => {
    const tool = activeToolRef.current;
    if (tool === 'lupa') onCompleteLupa();
    else if (tool === 'scanner') onCompleteScan();
    else if (tool === 'spray' || tool === 'cloth') onCompleteClean();
    else if (tool === 'solder') onCompleteSolder();
    else if (tool === 'screwdriver') onCompleteReplacePart();
  };

  const activeMeta = TOOL_CURSOR_SPRITES[activeTool];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 132,
        backgroundColor: 'rgba(9, 7, 14, 0.88)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        userSelect: 'none',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          maxHeight: '94vh',
          overflowY: 'auto',
          background: 'linear-gradient(180deg, #1E1924 0%, #120F17 100%)',
          border: '3px solid #8F4A1E',
          outline: '2px solid #2B160B',
          borderRadius: 6,
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.95), inset 0 0 22px rgba(226, 154, 60, 0.14)',
          padding: 16,
          position: 'relative',
          color: '#E8D7B6',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Corner Rivets */}
        <div style={{ position: 'absolute', top: 6, left: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', top: 6, right: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: 6, left: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: 6, right: 6, width: 6, height: 6, background: '#D97724', borderRadius: '50%' }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderBottom: '1px solid #334155', paddingBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Wrench size={18} color="#E29A3C" />
            <div>
              <div style={{ fontFamily: 'Pixelify Sans, monospace', fontSize: 16, color: '#FEF3C7', letterSpacing: 0.6 }}>
                MESA TÁTIL · {item.name.toUpperCase()}
              </div>
              <div style={{ fontSize: 12, color: '#A99AA8' }}>
                Ferramenta na mão: <strong style={{ color: '#57C8C5' }}>{activeMeta.label}</strong> · {activeMeta.hint}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 11, color: '#CBD5E1', padding: '4px 8px', background: '#0F0D14', border: '1px solid #334155', borderRadius: 3 }}>
              Peças: <strong style={{ color: '#E29A3C' }}>{parts}</strong> · Supr.: <strong style={{ color: '#57C8C5' }}>{supplies}</strong>
            </span>
            <button
              type="button"
              className="um-btn"
              style={{ fontSize: 11, padding: '5px 9px' }}
              onClick={handleQuickComplete}
              title="Executar ação diretamente sem minigame"
            >
              Concluir Rápido
            </button>
            <button type="button" className="um-btn" style={{ padding: '5px 10px' }} onClick={onClose}>
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Main Workspace Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 230px', gap: 12, alignItems: 'stretch' }}>
          {/* Interactive Canvas */}
          <div style={{ position: 'relative', background: '#0B0E14', border: '2px solid #334155', borderRadius: 4, overflow: 'hidden' }}>
            <canvas
              ref={canvasRef}
              width={CW}
              height={CH}
              onPointerMove={updatePointerPos}
              onPointerEnter={updatePointerPos}
              onPointerLeave={() => {
                simRef.current.mouseInside = false;
                simRef.current.mouseDown = false;
              }}
              onPointerDown={handleCanvasPointerDown}
              onPointerUp={() => {
                simRef.current.mouseDown = false;
              }}
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                cursor: 'none',
                touchAction: 'none',
              }}
            />
          </div>

          {/* Right Live Readout Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: '#120F18', border: '1px solid #2B3447', borderRadius: 4, padding: 12 }}>
            <div>
              <div style={{ fontSize: 10, color: '#57C8C5', textTransform: 'uppercase', fontWeight: 700 }}>
                Progresso da Tarefa
              </div>
              <div style={{ fontSize: 12, color: '#FEF3C7', marginTop: 4 }}>{hudStatusText}</div>
              <div style={{ height: 7, background: '#09070E', border: '1px solid #334155', borderRadius: 2, marginTop: 6, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${hudProgress}%`,
                    height: '100%',
                    background: hudProgress >= 100 ? '#7CC447' : '#E29A3C',
                    transition: 'width 0.12s ease',
                  }}
                />
              </div>
            </div>

            {activeTool === 'spray' && !item.cleaned && (
              <button
                type="button"
                className="um-btn um-btn-cyan"
                style={{ fontSize: 11 }}
                onClick={() => {
                  playMenuSelect();
                  setActiveTool('cloth');
                }}
              >
                <Sparkles size={13} /> Pegar Pano de Limpeza [4]
              </button>
            )}

            {activeTool === 'screwdriver' && partStage === 'empty' && (
              <button
                type="button"
                className="um-btn um-btn-primary"
                style={{ fontSize: 11 }}
                onClick={() => {
                  if (parts < 1) {
                    onNotify('Sem peças no estoque.');
                    return;
                  }
                  simRef.current.partStage = 'installed';
                  setPartStage('installed');
                  playFocusPing();
                  if (!simRef.current.fired.replace) {
                    simRef.current.fired.replace = true;
                    onCompleteReplacePart();
                  }
                }}
              >
                <Zap size={13} /> Encaixar Peça Nova (-1P)
              </button>
            )}

            {/* Revealed Lupa Clues / Status Badges */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, overflowY: 'auto' }}>
              <div style={{ fontSize: 10, color: '#A99AA8', textTransform: 'uppercase', fontWeight: 700 }}>
                Achados da Lupa
              </div>
              {revealedHotspots.map((hs) => (
                <div
                  key={hs.id}
                  style={{
                    padding: '6px 8px',
                    background: '#0C0A11',
                    border: `1px solid ${
                      !hs.revealed
                        ? '#2B3447'
                        : hs.severity === 'danger'
                          ? '#991B1B'
                          : hs.severity === 'warn'
                            ? '#B45309'
                            : '#4D7C0F'
                    }`,
                    borderRadius: 3,
                    fontSize: 11,
                  }}
                >
                  <div style={{ fontWeight: 700, color: hs.revealed ? '#FEF3C7' : '#64748B' }}>
                    {hs.revealed ? hs.title : `${hs.title} (passe a lupa)`}
                  </div>
                  {hs.revealed && (
                    <div
                      style={{
                        marginTop: 2,
                        color:
                          hs.severity === 'danger'
                            ? '#FCA5A5'
                            : hs.severity === 'warn'
                              ? '#FDE68A'
                              : '#BEF264',
                      }}
                    >
                      {hs.clue}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Checklist of Item Steps */}
            <div style={{ borderTop: '1px solid #2B3447', paddingTop: 8, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, fontSize: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: item.inspectedLupa ? '#7CC447' : '#64748B' }}>
                <CheckCircle2 size={12} /> Lupa
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: item.scanned ? '#7CC447' : '#64748B' }}>
                <CheckCircle2 size={12} /> Scanner {scanPct}%
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: item.cleaned ? '#7CC447' : '#64748B' }}>
                <CheckCircle2 size={12} /> Limpeza {cleanPct}%
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: item.repaired ? '#7CC447' : '#64748B' }}>
                <CheckCircle2 size={12} /> Solda {solderDoneCount}/{solderTotalCount} · Paraf. {screwDoneCount}/4
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Physical Tool Switcher Bar */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 8 }}>
          {TOOL_ORDER.map((toolKey, idx) => {
            const meta = TOOL_CURSOR_SPRITES[toolKey];
            const avail = isToolAvailable(toolKey);
            const isSelected = activeTool === toolKey;
            return (
              <button
                key={toolKey}
                type="button"
                disabled={!avail.ok}
                onClick={() => {
                  playRepairClink();
                  setActiveTool(toolKey);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 8px',
                  background: isSelected
                    ? 'rgba(226, 154, 60, 0.22)'
                    : avail.ok
                      ? '#15121C'
                      : '#0D0B11',
                  border: `1px solid ${isSelected ? '#E29A3C' : avail.ok ? '#334155' : '#241F2B'}`,
                  borderRadius: 4,
                  color: avail.ok ? '#FEF3C7' : '#64748B',
                  cursor: avail.ok ? 'pointer' : 'not-allowed',
                  opacity: avail.ok ? 1 : 0.55,
                  textAlign: 'left',
                }}
              >
                <img
                  src={meta.spriteUrl}
                  alt={meta.label}
                  style={{ width: 28, height: 28, objectFit: 'contain', imageRendering: 'pixelated', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    [{idx + 1}] {meta.label}
                  </div>
                  {!avail.ok && (
                    <div style={{ fontSize: 9, color: '#F59E0B' }}>{avail.badge}</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
