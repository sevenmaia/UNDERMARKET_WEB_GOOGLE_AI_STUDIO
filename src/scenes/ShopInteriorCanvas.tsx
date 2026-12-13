import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShopFrames } from './ShopFrames';
import type {
  BenchObjectId,
  ClientEncounter,
  ContextualPanelFocus,
  InventoryItem,
  ShopMode,
  ToolState,
} from '../data/types';
import { getCachedSpriteImage, getItemSpriteUrl } from '../data/itemSprites';

function computeShopLayout(W: number, H: number) {
  const extraW = Math.max(0, W - 480);
  const extraH = Math.max(0, H - 270);
  const cx = Math.round(W / 2);
  const wallTop = Math.round(extraH * 0.22);
  const counterY = 170 + Math.round(extraH * 0.42);

  const doorX = Math.max(46, Math.round(cx - 192 - extraW * 0.24));
  const doorY = wallTop + 36;
  const doorSignW = 48;
  const doorSignH = 14;
  const doorSignX = doorX + 11;
  const doorSignY = doorY + 60;
  const pcX = Math.max(8, doorX - 38);
  const pcY = counterY - 40;
  const vitW = Math.min(220, 192 + Math.round(extraW * 0.22));
  const vitX = cx - Math.round(vitW / 2);
  const vitY = counterY - 46;
  const vitH = 44;
  const shelfW = vitW - 8;
  const shelfX = cx - Math.round(shelfW / 2);
  const shelfY = wallTop + 53;
  const shelfH = vitY - shelfY;
  const benchW = Math.min(148, 122 + Math.round(extraW * 0.18));
  const benchX = Math.min(W - benchW - 8, Math.round(cx + Math.round(vitW / 2) + 18 + extraW * 0.22));
  const benchY = wallTop + 44;

  const matW = Math.min(220, 184 + Math.round(extraW * 0.14));
  const matH = Math.min(82, Math.max(66, H - counterY - 14));
  const matX = cx - Math.round(matW / 2);
  const matY = counterY + 10;
  const wingRow2Y = counterY + Math.max(38, Math.round(matH * 0.52));

  const mugX = Math.max(pcX + 84, matX - 58 - Math.round(extraW * 0.06));
  const mugY = counterY + 8;
  const lupaX = matX - 30 - Math.round(extraW * 0.02);
  const lupaY = counterY + 8;
  const trayX = Math.max(58, matX - 96 - Math.round(extraW * 0.08));
  const trayY = wingRow2Y - 2;
  const radioW = 44;
  const radioH = 26;
  const radioX = Math.max(8, Math.min(pcX + 2, trayX - 50));
  const radioY = wingRow2Y;
  const scannerX = matX - 34 - Math.round(extraW * 0.02);
  const scannerY = wingRow2Y;

  const limpadorX = matX + matW + 8 + Math.round(extraW * 0.02);
  const limpadorY = counterY + 8;
  const soldaX = limpadorX;
  const soldaY = wingRow2Y;
  const kitReparoX = limpadorX + 30 + Math.round(extraW * 0.02);
  const kitReparoY = counterY + 8;
  const etiquetadoraX = kitReparoX;
  const etiquetadoraY = wingRow2Y;
  const embaladoraX = kitReparoX + 30 + Math.round(extraW * 0.02);
  const embaladoraY = wingRow2Y;
  const clipboardX = Math.min(W - 48, embaladoraX + 32 + Math.round(extraW * 0.04));
  const clipboardY = counterY + 8;

  return {
    W,
    H,
    cx,
    wallTop,
    counterY,
    doorX,
    doorY,
    doorSignW,
    doorSignH,
    doorSignX,
    doorSignY,
    pcX,
    pcY,
    vitW,
    vitX,
    vitY,
    vitH,
    shelfW,
    shelfX,
    shelfY,
    shelfH,
    benchW,
    benchX,
    benchY,
    matW,
    matH,
    matX,
    matY,
    mugX,
    mugY,
    lupaX,
    lupaY,
    trayX,
    trayY,
    radioW,
    radioH,
    radioX,
    radioY,
    scannerX,
    scannerY,
    limpadorX,
    limpadorY,
    soldaX,
    soldaY,
    kitReparoX,
    kitReparoY,
    etiquetadoraX,
    etiquetadoraY,
    embaladoraX,
    embaladoraY,
    clipboardX,
    clipboardY,
  };
}

function computeMatSlots(matX: number, matY: number, matW: number, matH: number, count: number) {
  if (count <= 1) {
    return [
      {
        cx: matX + Math.round(matW / 2),
        cy: matY + Math.round(matH / 2) - 2,
        scale: 2.5,
        boxW: 72,
        boxH: 46,
      },
    ];
  }
  if (count === 2) {
    return [0, 1].map((i) => ({
      cx: matX + Math.round(matW * (i === 0 ? 0.30 : 0.70)),
      cy: matY + Math.round(matH / 2) - 3,
      scale: 2,
      boxW: 58,
      boxH: 42,
    }));
  }
  if (count === 3) {
    return [0, 1, 2].map((i) => ({
      cx: matX + Math.round(matW * (0.19 + i * 0.31)),
      cy: matY + Math.round(matH / 2) - 3,
      scale: 1.8,
      boxW: 50,
      boxH: 40,
    }));
  }
  const cols = [matX + Math.round(matW * 0.28), matX + Math.round(matW * 0.72)];
  const rows = [matY + Math.round(matH * 0.27), matY + Math.round(matH * 0.72)];
  return [
    { cx: cols[0], cy: rows[0], scale: 1.4, boxW: 62, boxH: 30 },
    { cx: cols[1], cy: rows[0], scale: 1.4, boxW: 62, boxH: 30 },
    { cx: cols[0], cy: rows[1], scale: 1.4, boxW: 62, boxH: 30 },
    { cx: cols[1], cy: rows[1], scale: 1.4, boxW: 62, boxH: 30 },
  ];
}

export interface MatEntry {
  item: InventoryItem;
  price?: number;
}

interface BenchEntity {
  id: BenchObjectId | `mat_item_${number}`;
  matItemId?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sublabel?: string;
  color: string;
  available: boolean;
}

interface ShopInteriorCanvasProps {
  power?: 'normal' | 'falha' | 'apagao';
  certificates?: number;
  shopName: string;
  shopOpen: boolean;
  radioOn: boolean;
  radioNews: string | null;
  mode: ShopMode;
  panelFocus: ContextualPanelFocus;
  tools: ToolState;
  vitrineItems: InventoryItem[];
  matItems: MatEntry[];
  selectedMatItemId: string | null;
  client: ClientEncounter | null;
  stockCount: number;
  partsCount: number;
  suppliesCount: number;
  pendingTrayCount: number;
  coffeeSipsLeft: number;
  tasksCompleted: number;
  tasksTotal: number;
  scanPulse: boolean;
  taskPulse: boolean;
  labels: {
    mug: string;
    radio: string;
    clipboard: string;
    tray: string;
    pc: string;
    door: string;
    doorOpen: string;
    doorClosed: string;
    armario: string;
    vitrine: string;
    bancada: string;
    bancadaSign: string;
    balcao: string;
    tools: Record<keyof ToolState, string>;
    lockedTag: string;
    radioOnTag: string;
    radioOffTag: string;
    radioStation: string;
    radioNewsPrefix: string;
  };
  onInteractObject: (id: BenchObjectId) => void;
  onSelectMatItem: (itemId: string) => void;
  onExpandMat?: () => void;
}

export const ShopInteriorCanvas: React.FC<ShopInteriorCanvasProps> = ({
  power = 'normal',
  certificates = 0,
  shopName,
  shopOpen,
  radioOn,
  radioNews,
  mode,
  panelFocus,
  tools,
  vitrineItems,
  matItems,
  selectedMatItemId,
  client,
  stockCount,
  partsCount,
  suppliesCount,
  pendingTrayCount,
  coffeeSipsLeft,
  tasksCompleted,
  tasksTotal,
  scanPulse,
  taskPulse,
  labels,
  onInteractObject,
  onSelectMatItem,
  onExpandMat,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const entitiesRef = useRef<BenchEntity[]>([]);
  const hoveredRef = useRef<BenchEntity['id'] | null>(null);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 560, h: 300 });
  const fxParticlesRef = useRef<
    Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      gravity: number;
      size: number;
      color: string;
      born: number;
      life: number;
      kind: 'spark' | 'smoke' | 'clean' | 'glint' | 'stamp';
    }>
  >([]);
  const fxSweepsRef = useRef<
    Array<{
      cx: number;
      cy: number;
      w: number;
      h: number;
      color: string;
      born: number;
      life: number;
      kind: 'lupa' | 'wrap' | 'stamp' | 'solder';
    }>
  >([]);
  const prevSnapshotRef = useRef<{
    id: string | null;
    cleaned: boolean;
    repaired: boolean;
    labeled: boolean;
    wrapped: boolean;
    inspectedLupa: boolean;
    condition: string | null;
    coffeeSipsLeft: number;
  }>({
    id: null,
    cleaned: false,
    repaired: false,
    labeled: false,
    wrapped: false,
    inspectedLupa: false,
    condition: null,
    coffeeSipsLeft: coffeeSipsLeft,
  });
  const [hovered, setHovered] = useState<BenchEntity['id'] | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 560, h: 300 });

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  // Measure available container so the pixel-art shop fills 100% of width & height with 1:1 square pixels
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 40) return;
      const baseScale = Math.min(rect.width / 480, rect.height / 270);
      const safeScale = Math.max(0.6, baseScale);
      const logicalW = Math.max(480, Math.round(rect.width / safeScale));
      const logicalH = Math.max(270, Math.round(rect.height / safeScale));
      const canvas = canvasRef.current;
      if (canvas) {
        const density = Math.min(window.devicePixelRatio || 1, 2);
        const nextW = Math.max(logicalW, Math.round(rect.width * density));
        const nextH = Math.max(logicalH, Math.round(rect.height * density));
        if (canvas.width !== nextW || canvas.height !== nextH) {
          canvas.width = nextW;
          canvas.height = nextH;
        }
        canvas.getContext('2d')?.setTransform(canvas.width / logicalW, 0, 0, canvas.height / logicalH, 0, 0);
      }
      sizeRef.current = { w: logicalW, h: logicalH };
      setViewportSize((prev) =>
        prev.w === logicalW && prev.h === logicalH ? prev : { w: logicalW, h: logicalH },
      );
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toLogicalCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const { w, h } = sizeRef.current;
    return {
      x: ((e.clientX - rect.left) / rect.width) * w,
      y: ((e.clientY - rect.top) / rect.height) * h,
    };
  };

  const findEntity = (lx: number, ly: number): BenchEntity | null => {
    for (const ent of entitiesRef.current) {
      if (lx >= ent.x && lx <= ent.x + ent.w && ly >= ent.y && ly <= ent.y + ent.h) {
        return ent;
      }
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = toLogicalCoords(e);
    if (!pt) return;
    const hit = findEntity(pt.x, pt.y);
    const nextId = hit ? hit.id : null;
    if (nextId !== hovered) setHovered(nextId);
  };

  const layout = useMemo(
    () => computeShopLayout(viewportSize.w, viewportSize.h),
    [viewportSize.w, viewportSize.h],
  );

  const visibleMatItems = useMemo(() => matItems.slice(0, 4), [matItems]);
  const matSlots = useMemo(
    () =>
      computeMatSlots(
        layout.matX,
        layout.matY,
        layout.matW,
        layout.matH,
        visibleMatItems.length,
      ),
    [layout.matX, layout.matY, layout.matW, layout.matH, visibleMatItems.length],
  );

  const spawnToolFx = (kind: 'solder' | 'clean' | 'lupa' | 'wrap' | 'stamp' | 'coffee') => {
    const nowSec = performance.now() / 1000;
    if (kind === 'coffee') {
      for (let i = 0; i < 6; i++) {
        fxParticlesRef.current.push({
          x: layout.mugX + 5 + (i % 3) * 3,
          y: layout.mugY - 1,
          vx: (Math.random() - 0.5) * 6,
          vy: -10 - Math.random() * 10,
          gravity: -2,
          size: i % 2 === 0 ? 2 : 1,
          color: 'rgba(232, 215, 182, 0.72)',
          born: nowSec,
          life: 0.65 + Math.random() * 0.35,
          kind: 'smoke',
        });
      }
      return;
    }

    const selIdx = Math.max(
      0,
      visibleMatItems.findIndex((e) => e.item.id === selectedMatItemId),
    );
    const slot = matSlots[selIdx] ?? matSlots[0];
    if (!slot || visibleMatItems.length === 0) return;

    if (kind === 'solder') {
      fxSweepsRef.current.push({
        cx: slot.cx,
        cy: slot.cy,
        w: slot.boxW,
        h: slot.boxH,
        color: '#FFD078',
        born: nowSec,
        life: 0.35,
        kind: 'solder',
      });
      const sparkPalette = ['#FFF7DE', '#FFD078', '#E29A3C', '#FF9B42'];
      for (let i = 0; i < 16; i++) {
        const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
        const speed = 24 + Math.random() * 44;
        fxParticlesRef.current.push({
          x: slot.cx + (Math.random() - 0.5) * 10,
          y: slot.cy + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 18,
          vy: Math.sin(angle) * speed,
          gravity: 95,
          size: i % 4 === 0 ? 2 : 1,
          color: sparkPalette[i % sparkPalette.length],
          born: nowSec,
          life: 0.32 + Math.random() * 0.28,
          kind: 'spark',
        });
      }
      for (let s = 0; s < 5; s++) {
        fxParticlesRef.current.push({
          x: slot.cx - 4 + s * 2,
          y: slot.cy - 4,
          vx: (Math.random() - 0.5) * 7,
          vy: -14 - Math.random() * 10,
          gravity: -3,
          size: 2,
          color: 'rgba(184, 174, 190, 0.52)',
          born: nowSec + s * 0.04,
          life: 0.65 + Math.random() * 0.25,
          kind: 'smoke',
        });
      }
    } else if (kind === 'clean') {
      for (let i = 0; i < 12; i++) {
        fxParticlesRef.current.push({
          x: slot.cx + (Math.random() - 0.5) * (slot.boxW * 0.7),
          y: slot.cy + (Math.random() - 0.5) * (slot.boxH * 0.6),
          vx: (Math.random() - 0.5) * 18,
          vy: -8 - Math.random() * 14,
          gravity: 16,
          size: i % 3 === 0 ? 2 : 1,
          color: i % 2 === 0 ? '#8CE8E5' : '#D9F2A6',
          born: nowSec,
          life: 0.38 + Math.random() * 0.22,
          kind: i % 3 === 0 ? 'glint' : 'clean',
        });
      }
    } else if (kind === 'lupa') {
      fxSweepsRef.current.push({
        cx: slot.cx,
        cy: slot.cy,
        w: slot.boxW,
        h: slot.boxH,
        color: '#E29A3C',
        born: nowSec,
        life: 0.45,
        kind: 'lupa',
      });
    } else if (kind === 'stamp') {
      fxSweepsRef.current.push({
        cx: slot.cx,
        cy: slot.cy,
        w: slot.boxW,
        h: slot.boxH,
        color: '#F2E5C6',
        born: nowSec,
        life: 0.36,
        kind: 'stamp',
      });
      for (let i = 0; i < 6; i++) {
        fxParticlesRef.current.push({
          x: slot.cx + slot.boxW * 0.24,
          y: slot.cy - slot.boxH * 0.22,
          vx: (Math.random() - 0.5) * 26,
          vy: (Math.random() - 0.5) * 22,
          gravity: 25,
          size: 1,
          color: i % 2 === 0 ? '#F2E5C6' : '#D9534F',
          born: nowSec,
          life: 0.28 + Math.random() * 0.14,
          kind: 'stamp',
        });
      }
    } else if (kind === 'wrap') {
      fxSweepsRef.current.push({
        cx: slot.cx,
        cy: slot.cy,
        w: slot.boxW,
        h: slot.boxH,
        color: '#8CE8E5',
        born: nowSec,
        life: 0.48,
        kind: 'wrap',
      });
    }
  };

  useEffect(() => {
    const activeEntry =
      visibleMatItems.find((e) => e.item.id === selectedMatItemId) ?? visibleMatItems[0] ?? null;
    const prev = prevSnapshotRef.current;

    if (coffeeSipsLeft < prev.coffeeSipsLeft) {
      spawnToolFx('coffee');
    }

    if (activeEntry && prev.id === activeEntry.item.id) {
      const it = activeEntry.item;
      if (!prev.cleaned && it.cleaned) spawnToolFx('clean');
      if ((!prev.repaired && it.repaired) || (prev.condition && prev.condition !== it.condition)) {
        spawnToolFx('solder');
      }
      if (!prev.inspectedLupa && it.inspectedLupa) spawnToolFx('lupa');
      if (!prev.labeled && it.labeled) spawnToolFx('stamp');
      if (!prev.wrapped && it.wrapped) spawnToolFx('wrap');
    }

    prevSnapshotRef.current = {
      id: activeEntry ? activeEntry.item.id : null,
      cleaned: activeEntry ? activeEntry.item.cleaned : false,
      repaired: activeEntry ? activeEntry.item.repaired : false,
      labeled: activeEntry ? activeEntry.item.labeled : false,
      wrapped: activeEntry ? activeEntry.item.wrapped : false,
      inspectedLupa: activeEntry ? activeEntry.item.inspectedLupa : false,
      condition: activeEntry ? activeEntry.item.condition : null,
      coffeeSipsLeft,
    };
  }, [visibleMatItems, selectedMatItemId, coffeeSipsLeft]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = toLogicalCoords(e);
    if (!pt) return;
    const hit = findEntity(pt.x, pt.y);
    if (!hit) return;
    if (hit.matItemId) {
      onSelectMatItem(hit.matItemId);
      return;
    }
    if (hit.id === 'tool_lupa' && hit.available && visibleMatItems.length > 0) {
      spawnToolFx('lupa');
    }
    onInteractObject(hit.id as BenchObjectId);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const {
      W,
      H,
      cx,
      wallTop,
      counterY,
      doorX,
      doorY,
      doorSignW,
      doorSignH,
      doorSignX,
      doorSignY,
      pcX,
      pcY,
      vitW,
      vitX,
      vitY,
      vitH,
      shelfW,
      shelfX,
      shelfY,
      shelfH,
      benchW,
      benchX,
      benchY,
      matW,
      matH,
      matX,
      matY,
      mugX,
      mugY,
      lupaX,
      lupaY,
      trayX,
      trayY,
      radioW,
      radioH,
      radioX,
      radioY,
      scannerX,
      scannerY,
      limpadorX,
      limpadorY,
      soldaX,
      soldaY,
      kitReparoX,
      kitReparoY,
      etiquetadoraX,
      etiquetadoraY,
      embaladoraX,
      embaladoraY,
      clipboardX,
      clipboardY,
    } = layout;
    if (canvas.width < W) canvas.width = W;
    if (canvas.height < H) canvas.height = H;
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);

    // Priority-ordered hitbox registry (foreground interactive props -> tools -> stations)
    entitiesRef.current = [
      {
        id: 'mug',
        x: mugX - 2,
        y: mugY - 4,
        w: 22,
        h: 22,
        label: labels.mug,
        sublabel: `${coffeeSipsLeft}/2`,
        color: coffeeSipsLeft > 0 ? '#E29A3C' : '#A99AA8',
        available: coffeeSipsLeft > 0,
      },
      {
        id: 'radio',
        x: radioX - 2,
        y: radioY - 4,
        w: radioW + 4,
        h: radioH + 6,
        label: labels.radio,
        sublabel: radioOn ? labels.radioOnTag : labels.radioOffTag,
        color: radioOn ? '#57C8C5' : '#A99AA8',
        available: true,
      },
      {
        id: 'tray',
        x: trayX - 2,
        y: trayY - 2,
        w: 44,
        h: 32,
        label: labels.tray,
        sublabel: pendingTrayCount > 0 ? `${pendingTrayCount}` : undefined,
        color: '#E29A3C',
        available: true,
      },
      {
        id: 'tool_lupa',
        x: lupaX - 2,
        y: lupaY - 2,
        w: 32,
        h: 30,
        label: labels.tools.lupa.toUpperCase(),
        color: tools.lupa ? '#E29A3C' : '#A99AA8',
        available: tools.lupa,
      },
      {
        id: 'tool_scanner',
        x: scannerX - 2,
        y: scannerY - 2,
        w: 32,
        h: 30,
        label: labels.tools.scanner.toUpperCase(),
        sublabel: tools.scanner ? undefined : labels.lockedTag,
        color: tools.scanner ? '#57C8C5' : '#A99AA8',
        available: tools.scanner,
      },
      {
        id: 'tool_limpador',
        x: limpadorX - 2,
        y: limpadorY - 2,
        w: 32,
        h: 30,
        label: labels.tools.limpador.toUpperCase(),
        color: tools.limpador ? '#79883D' : '#A99AA8',
        available: tools.limpador,
      },
      {
        id: 'tool_solda',
        x: soldaX - 2,
        y: soldaY - 2,
        w: 32,
        h: 30,
        label: labels.tools.solda.toUpperCase(),
        sublabel: tools.solda ? undefined : labels.lockedTag,
        color: tools.solda ? '#E29A3C' : '#A99AA8',
        available: tools.solda,
      },
      {
        id: 'tool_kitReparo',
        x: kitReparoX - 2,
        y: kitReparoY - 2,
        w: 32,
        h: 30,
        label: labels.tools.kitReparo.toUpperCase(),
        sublabel: tools.kitReparo ? undefined : labels.lockedTag,
        color: tools.kitReparo ? '#57C8C5' : '#A99AA8',
        available: tools.kitReparo,
      },
      {
        id: 'tool_etiquetadora',
        x: etiquetadoraX - 2,
        y: etiquetadoraY - 2,
        w: 32,
        h: 30,
        label: labels.tools.etiquetadora.toUpperCase(),
        sublabel: tools.etiquetadora ? undefined : labels.lockedTag,
        color: tools.etiquetadora ? '#E29A3C' : '#A99AA8',
        available: tools.etiquetadora,
      },
      {
        id: 'tool_embaladora',
        x: embaladoraX - 2,
        y: embaladoraY - 2,
        w: 34,
        h: 32,
        label: labels.tools.embaladora.toUpperCase(),
        sublabel: tools.embaladora ? undefined : labels.lockedTag,
        color: tools.embaladora ? '#57C8C5' : '#A99AA8',
        available: tools.embaladora,
      },
      {
        id: 'clipboard',
        x: clipboardX - 2,
        y: clipboardY - 2,
        w: 44,
        h: 52,
        label: labels.clipboard,
        sublabel: `${tasksCompleted}/${tasksTotal}`,
        color: '#E29A3C',
        available: true,
      },
      {
        id: 'pc',
        x: pcX,
        y: pcY,
        w: 82,
        h: 74,
        label: labels.pc,
        color: '#57C8C5',
        available: true,
      },
      {
        id: 'door_sign',
        x: doorSignX - 1,
        y: doorSignY - 1,
        w: doorSignW + 2,
        h: doorSignH + 2,
        label: shopOpen ? labels.doorOpen : labels.doorClosed,
        color: shopOpen ? '#79883D' : '#A84742',
        available: true,
      },
      {
        id: 'door',
        x: doorX,
        y: doorY,
        w: 76,
        h: counterY - doorY,
        label: labels.door,
        color: '#E29A3C',
        available: true,
      },
      ...(client && mode === 'balcao'
        ? [
            {
              id: 'client' as const,
              x: cx - 28,
              y: counterY - 78,
              w: 56,
              h: 78,
              label: client.name.toUpperCase(),
              sublabel: `${client.archetype} · Conversar`,
              color: panelFocus === 'client_chat' ? '#57C8C5' : '#E29A3C',
              available: true,
            },
          ]
        : []),
      {
        id: 'armario',
        x: shelfX,
        y: shelfY,
        w: shelfW,
        h: shelfH,
        label: labels.armario,
        sublabel: `${stockCount}`,
        color: '#E29A3C',
        available: true,
      },
      {
        id: 'vitrine',
        x: vitX,
        y: vitY,
        w: vitW,
        h: vitH,
        label: labels.vitrine,
        color: '#57C8C5',
        available: true,
      },
      {
        id: 'bancada',
        x: benchX,
        y: benchY,
        w: benchW,
        h: counterY - benchY,
        label: labels.bancada,
        color: '#E29A3C',
        available: true,
      },
      ...visibleMatItems.map((entry, idx) => {
        const slot = matSlots[idx] ?? matSlots[0];
        const isSel = entry.item.id === selectedMatItemId;
        return {
          id: `mat_item_${idx}` as `mat_item_${number}`,
          matItemId: entry.item.id,
          x: slot.cx - Math.round(slot.boxW / 2),
          y: slot.cy - Math.round(slot.boxH / 2),
          w: slot.boxW,
          h: slot.boxH,
          label: entry.item.name.toUpperCase(),
          sublabel:
            entry.price !== undefined
              ? `Cr$ ${entry.price}${isSel ? ' · DESTAQUE' : ''}`
              : isSel
                ? 'DESTAQUE'
                : 'SELECIONAR',
          color: isSel ? '#E29A3C' : '#57C8C5',
          available: true,
        };
      }),
      {
        id: 'balcao',
        x: matX,
        y: matY,
        w: matW,
        h: matH,
        label: labels.balcao,
        color: '#E29A3C',
        available: true,
      },
    ];

    const p = (x: number, y: number, w: number, h: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const drawPixelItem = (item: InventoryItem, itemCx: number, itemCy: number, scale: number) => {
      const s = scale;
      // Grounded contact shadow on surface
      p(itemCx - 10 * s, itemCy + 6 * s, 20 * s, 2 * s, 'rgba(10, 7, 14, 0.45)');

      const spriteUrl = getItemSpriteUrl(item);
      const spriteImg = getCachedSpriteImage(spriteUrl);

      if (spriteImg) {
        const maxW = Math.round(24 * s);
        const maxH = Math.round(16 * s);
        const aspect = spriteImg.naturalWidth / Math.max(1, spriteImg.naturalHeight);
        let drawW = maxW;
        let drawH = Math.round(drawW / aspect);
        if (drawH > maxH) {
          drawH = maxH;
          drawW = Math.round(drawH * aspect);
        }
        const dx = Math.round(itemCx - drawW / 2);
        const dy = Math.round(itemCy - drawH / 2);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spriteImg, dx, dy, drawW, drawH);

        if (item.labeled) {
          p(itemCx + 6 * s, itemCy - 7 * s, 6 * s, 5 * s, '#17131E');
          p(itemCx + 7 * s, itemCy - 6 * s, 4 * s, 3 * s, '#F2E5C6');
          p(itemCx + 8 * s, itemCy - 5 * s, 2 * s, 1 * s, '#B83B35');
        }
        if (item.wrapped) {
          p(itemCx - 11 * s, itemCy - 7 * s, 22 * s, 1 * s, '#7DE3E0');
          p(itemCx - 11 * s, itemCy + 6 * s, 22 * s, 1 * s, '#57C8C5');
          p(itemCx - 11 * s, itemCy - 7 * s, 1 * s, 14 * s, 'rgba(125, 227, 224, 0.55)');
          p(itemCx + 10 * s, itemCy - 7 * s, 1 * s, 14 * s, 'rgba(125, 227, 224, 0.55)');
        }
        return;
      }

      if (item.category === 'Ferramenta') {
        // Heavy subterranean torque/riveter steel & copper case with pressure dial & brass clasp
        p(itemCx - 5 * s, itemCy - 9 * s, 10 * s, 3 * s, '#17131E');
        p(itemCx - 4 * s, itemCy - 8 * s, 8 * s, 2 * s, '#49404A');
        p(itemCx - 2 * s, itemCy - 8 * s, 4 * s, 1 * s, '#A99AA8');
        p(itemCx - 11 * s, itemCy - 6 * s, 22 * s, 12 * s, '#17131E');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 10 * s, '#6E3F27');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 2 * s, '#A86E3B');
        p(itemCx - 10 * s, itemCy + 3 * s, 20 * s, 2 * s, '#4E2B19');
        // Iron corner bumpers
        p(itemCx - 10 * s, itemCy - 5 * s, 3 * s, 2 * s, '#49404A');
        p(itemCx + 7 * s, itemCy - 5 * s, 3 * s, 2 * s, '#49404A');
        p(itemCx - 10 * s, itemCy + 3 * s, 3 * s, 2 * s, '#3B3342');
        p(itemCx + 7 * s, itemCy + 3 * s, 3 * s, 2 * s, '#3B3342');
        // Lid seam & central brass latch + left mini pressure dial
        p(itemCx - 10 * s, itemCy - 1 * s, 20 * s, 1 * s, '#17131E');
        p(itemCx - 2 * s, itemCy - 2 * s, 5 * s, 4 * s, '#17131E');
        p(itemCx - 1 * s, itemCy - 1 * s, 3 * s, 2 * s, '#E29A3C');
        p(itemCx - 1 * s, itemCy - 1 * s, 1 * s, 1 * s, '#FFE39E');
        p(itemCx - 8 * s, itemCy - 4 * s, 4 * s, 3 * s, '#17131E');
        p(itemCx - 7 * s, itemCy - 3 * s, 2 * s, 2 * s, item.condition === 'broken' ? '#A84742' : '#E8D7B6');
        p(itemCx + 4 * s, itemCy + 1 * s, 4 * s, 2 * s, '#A99AA8');
      } else if (item.category === 'Relíquia') {
        // Pre-collapse Carvalho walnut & brushed-bronze twin-reel deck
        p(itemCx - 11 * s, itemCy - 6 * s, 22 * s, 12 * s, '#17131E');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 10 * s, '#5B4B45');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 2 * s, '#9A6334');
        p(itemCx - 9 * s, itemCy - 5 * s, 18 * s, 1 * s, '#C28249');
        p(itemCx - 10 * s, itemCy + 3 * s, 20 * s, 2 * s, '#3B3130');
        // Left & right brass tape reels with dark hub spindles
        p(itemCx - 9 * s, itemCy - 3 * s, 7 * s, 6 * s, '#17131E');
        p(itemCx - 8 * s, itemCy - 2 * s, 5 * s, 4 * s, '#E29A3C');
        p(itemCx - 7 * s, itemCy - 2 * s, 2 * s, 1 * s, '#FFE39E');
        p(itemCx - 6 * s, itemCy - 1 * s, 1 * s, 2 * s, '#17131E');
        p(itemCx + 2 * s, itemCy - 3 * s, 7 * s, 6 * s, '#17131E');
        p(itemCx + 3 * s, itemCy - 2 * s, 5 * s, 4 * s, '#E29A3C');
        p(itemCx + 4 * s, itemCy - 2 * s, 2 * s, 1 * s, '#FFE39E');
        p(itemCx + 5 * s, itemCy - 1 * s, 1 * s, 2 * s, '#17131E');
        // Center ivory VU window + magnetic tape bridge
        p(itemCx - 2 * s, itemCy - 2 * s, 4 * s, 3 * s, '#17131E');
        p(itemCx - 1 * s, itemCy - 1 * s, 2 * s, 2 * s, '#E8D7B6');
        p(itemCx - 5 * s, itemCy + 3 * s, 10 * s, 1 * s, '#E8D7B6');
      } else if (item.category === 'Componente') {
        // Heavy copper-wound relay & ceramic insulator module with gold pins
        p(itemCx - 8 * s, itemCy - 8 * s, 4 * s, 4 * s, '#17131E');
        p(itemCx - 7 * s, itemCy - 7 * s, 2 * s, 3 * s, '#D8D0C5');
        p(itemCx + 4 * s, itemCy - 8 * s, 4 * s, 4 * s, '#17131E');
        p(itemCx + 5 * s, itemCy - 7 * s, 2 * s, 3 * s, '#D8D0C5');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 11 * s, '#17131E');
        p(itemCx - 9 * s, itemCy - 4 * s, 18 * s, 9 * s, '#2F2837');
        p(itemCx - 9 * s, itemCy - 4 * s, 18 * s, 1 * s, '#49404A');
        // Ribbed copper windings
        p(itemCx - 7 * s, itemCy - 3 * s, 14 * s, 6 * s, '#6E3F27');
        for (let wx = -6; wx <= 4; wx += 2) {
          p(itemCx + wx * s, itemCy - 3 * s, 1 * s, 6 * s, '#B87333');
          p(itemCx + wx * s, itemCy - 3 * s, 1 * s, 2 * s, '#E29A3C');
        }
        // Central glass status core + bottom gold contact pins
        p(itemCx - 3 * s, itemCy - 3 * s, 6 * s, 6 * s, '#17131E');
        p(
          itemCx - 2 * s,
          itemCy - 2 * s,
          4 * s,
          4 * s,
          item.condition === 'broken' ? '#A84742' : '#57C8C5',
        );
        if (item.condition !== 'broken') {
          p(itemCx - 1 * s, itemCy - 1 * s, 2 * s, 2 * s, '#C6FAF8');
        }
        for (let px = -7; px <= 6; px += 4) {
          p(itemCx + px * s, itemCy + 4 * s, 2 * s, 2 * s, '#E29A3C');
        }
      } else if (item.category === 'Eletrônico') {
        // Rugged field diagnostic scope / subterranean transceiver
        p(itemCx + 5 * s, itemCy - 10 * s, 3 * s, 5 * s, '#17131E');
        p(itemCx + 6 * s, itemCy - 9 * s, 1 * s, 4 * s, '#A99AA8');
        p(itemCx + 6 * s, itemCy - 10 * s, 1 * s, 1 * s, '#E29A3C');
        p(itemCx - 11 * s, itemCy - 6 * s, 22 * s, 12 * s, '#17131E');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 10 * s, '#36323E');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 2 * s, '#64534B');
        p(itemCx - 10 * s, itemCy + 3 * s, 20 * s, 2 * s, '#24202B');
        // Recessed CRT phosphor screen + live trace
        p(itemCx - 9 * s, itemCy - 3 * s, 12 * s, 7 * s, '#17131E');
        p(
          itemCx - 8 * s,
          itemCy - 2 * s,
          10 * s,
          5 * s,
          item.condition === 'broken' ? '#2D1417' : '#0E2426',
        );
        if (item.condition === 'broken') {
          p(itemCx - 7 * s, itemCy, 4 * s, 1 * s, '#D9534F');
          p(itemCx - 3 * s, itemCy - 1 * s, 3 * s, 1 * s, '#D9534F');
        } else {
          p(itemCx - 7 * s, itemCy + 1 * s, 3 * s, 1 * s, '#57C8C5');
          p(itemCx - 4 * s, itemCy - 1 * s, 2 * s, 2 * s, '#9AF5F2');
          p(itemCx - 2 * s, itemCy, 3 * s, 1 * s, '#57C8C5');
        }
        // Rotary dial & tactile buttons
        p(itemCx + 5 * s, itemCy - 2 * s, 4 * s, 3 * s, '#E29A3C');
        p(itemCx + 6 * s, itemCy - 2 * s, 1 * s, 1 * s, '#FFE39E');
        p(itemCx + 5 * s, itemCy + 2 * s, 2 * s, 2 * s, '#A99AA8');
        p(itemCx + 8 * s, itemCy + 2 * s, 1 * s, 2 * s, '#79883D');
      } else {
        // Rádio: vintage subterranean shortwave receiver with telescopic antenna & speaker grille
        p(itemCx - 8 * s, itemCy - 11 * s, 3 * s, 6 * s, '#17131E');
        p(itemCx - 7 * s, itemCy - 10 * s, 1 * s, 5 * s, '#C8C0CC');
        p(itemCx - 7 * s, itemCy - 11 * s, 2 * s, 1 * s, '#E29A3C');
        p(itemCx - 11 * s, itemCy - 6 * s, 22 * s, 12 * s, '#17131E');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 10 * s, '#49404A');
        p(itemCx - 10 * s, itemCy - 5 * s, 20 * s, 2 * s, '#75635A');
        p(itemCx - 10 * s, itemCy + 3 * s, 20 * s, 2 * s, '#2E2832');
        // Backlit frequency window + red tuning needle
        p(itemCx - 9 * s, itemCy - 2 * s, 10 * s, 5 * s, '#17131E');
        p(
          itemCx - 8 * s,
          itemCy - 1 * s,
          8 * s,
          3 * s,
          item.condition === 'broken' ? '#36181B' : '#152F32',
        );
        p(
          itemCx - 7 * s,
          itemCy,
          6 * s,
          1 * s,
          item.condition === 'broken' ? '#A84742' : '#57C8C5',
        );
        p(itemCx - 5 * s, itemCy - 1 * s, 1 * s, 3 * s, '#E29A3C');
        // Slotted acoustic grille & dual brass knobs
        p(itemCx + 2 * s, itemCy - 2 * s, 7 * s, 5 * s, '#231E28');
        for (let gx = 3; gx <= 7; gx += 2) {
          p(itemCx + gx * s, itemCy - 1 * s, 1 * s, 3 * s, '#64534B');
        }
        p(itemCx - 8 * s, itemCy + 3 * s, 2 * s, 1 * s, '#E29A3C');
        p(itemCx - 4 * s, itemCy + 3 * s, 2 * s, 1 * s, '#E29A3C');
      }

      // Diegetic condition & workshop craft states
      if (!item.cleaned) {
        p(itemCx - 7 * s, itemCy + 2 * s, 5 * s, 1 * s, '#4A2918');
        p(itemCx + 2 * s, itemCy - 4 * s, 5 * s, 1 * s, '#3A312D');
        p(itemCx + 5 * s, itemCy + 1 * s, 2 * s, 2 * s, '#4A2918');
      } else {
        // Crisp polished specular gleam on cleaned surface
        p(itemCx - 9 * s, itemCy - 5 * s, 3 * s, 1 * s, '#FFF4D2');
      }

      if (item.condition === 'broken') {
        p(itemCx - 1 * s, itemCy - 3 * s, 1 * s, 4 * s, '#17131E');
        p(itemCx, itemCy - 2 * s, 1 * s, 3 * s, '#E05A52');
        p(itemCx - 1 * s, itemCy + 1 * s, 2 * s, 1 * s, '#E05A52');
      }

      if (item.repaired) {
        // Neat tin-silver solder joints + green OK calibration dot
        p(itemCx - 9 * s, itemCy + 3 * s, 2 * s, 1 * s, '#DCE6EE');
        p(itemCx - 6 * s, itemCy + 3 * s, 1 * s, 1 * s, '#9CD672');
      }

      if (item.labeled) {
        // Stamped Box 07 cream price/authenticity tag with crimson seal
        p(itemCx + 6 * s, itemCy - 7 * s, 6 * s, 5 * s, '#17131E');
        p(itemCx + 7 * s, itemCy - 6 * s, 4 * s, 3 * s, '#F2E5C6');
        p(itemCx + 8 * s, itemCy - 5 * s, 2 * s, 1 * s, '#B83B35');
      }

      if (item.wrapped) {
        // Protective shrink-wrap border + diagonal specular film sheen
        p(itemCx - 11 * s, itemCy - 6 * s, 22 * s, 1 * s, '#7DE3E0');
        p(itemCx - 11 * s, itemCy + 5 * s, 22 * s, 1 * s, '#57C8C5');
        p(itemCx - 11 * s, itemCy - 6 * s, 1 * s, 12 * s, 'rgba(125, 227, 224, 0.55)');
        p(itemCx + 10 * s, itemCy - 6 * s, 1 * s, 12 * s, 'rgba(125, 227, 224, 0.55)');
        p(itemCx - 6 * s, itemCy - 4 * s, 2 * s, 1 * s, 'rgba(235, 255, 254, 0.65)');
        p(itemCx - 7 * s, itemCy - 3 * s, 2 * s, 1 * s, 'rgba(235, 255, 254, 0.5)');
      }
    };

    const drawClientBust = (c: ClientEncounter, t: number) => {
      const baseY = counterY;
      // Subtle calm idle breathing (0 or 1 logical px) & natural occasional eye blink
      const breathY = Math.sin(t * 2.1) > 0.55 ? -1 : 0;
      const blinking = t % 4.6 < 0.13;
      const arch = (c.archetype || '').toLowerCase();
      const hasRespirator = arch.includes('coletor') || arch.includes('técnic') || arch.includes('tecnic');

      // Torso & High-Collar Subterranean Coat (strictly frontal, zero arms/hands on counter)
      p(cx - 27, baseY - 36 + breathY, 54, 36 - breathY, '#17131E');
      p(cx - 25, baseY - 34 + breathY, 50, 34 - breathY, '#231D2A');
      p(cx - 23, baseY - 32 + breathY, 46, 32 - breathY, c.coatColor);
      // Warm overhead counter lamp rim highlight on shoulders
      p(cx - 23, baseY - 32 + breathY, 13, 2, 'rgba(232, 215, 182, 0.24)');
      p(cx + 10, baseY - 32 + breathY, 13, 2, 'rgba(232, 215, 182, 0.24)');
      // Riveted shoulder pads
      p(cx - 24, baseY - 30 + breathY, 8, 12, '#353C46');
      p(cx - 22, baseY - 28 + breathY, 2, 2, '#A99AA8');
      p(cx - 22, baseY - 23 + breathY, 2, 2, '#A99AA8');
      p(cx + 16, baseY - 30 + breathY, 8, 12, '#353C46');
      p(cx + 20, baseY - 28 + breathY, 2, 2, '#A99AA8');
      p(cx + 20, baseY - 23 + breathY, 2, 2, '#A99AA8');
      // Scavenger leather chest harness + brass buckle + pocket flaps
      p(cx - 15, baseY - 19 + breathY, 11, 3, '#74432A');
      p(cx + 4, baseY - 19 + breathY, 11, 3, '#74432A');
      p(cx - 14, baseY - 18 + breathY, 9, 1, '#E29A3C');
      p(cx + 5, baseY - 18 + breathY, 9, 1, '#E29A3C');
      p(cx - 11, baseY - 31 + breathY, 3, 22, '#6E3F27');
      p(cx - 11, baseY - 24 + breathY, 3, 3, '#E29A3C');
      // Center jacket zip/placket & high padded collar
      p(cx - 3, baseY - 34 + breathY, 6, 34 - breathY, '#17131E');
      p(cx - 2, baseY - 33 + breathY, 4, 33 - breathY, '#3B3342');
      p(cx - 1, baseY - 33 + breathY, 1, 33 - breathY, '#64534B');
      p(cx - 13, baseY - 39 + breathY, 26, 8, '#17131E');
      p(cx - 11, baseY - 38 + breathY, 22, 6, '#5E422F');
      p(cx - 9, baseY - 38 + breathY, 18, 2, '#8E6446');
      p(cx - 5, baseY - 34 + breathY, 10, 5, '#2E2836');

      // Neck
      p(cx - 5, baseY - 44, 10, 7, '#17131E');
      p(cx - 4, baseY - 43, 8, 5, '#8F5B3C');

      // Head & Facial Structure
      p(cx - 13, baseY - 73, 26, 31, '#17131E');
      p(cx - 11, baseY - 71, 22, 27, c.skinColor);
      p(cx - 11, baseY - 71, 22, 2, 'rgba(232, 215, 182, 0.22)');
      p(cx - 11, baseY - 49, 22, 5, 'rgba(90, 44, 30, 0.35)');
      // Ears
      p(cx - 14, baseY - 62, 3, 7, '#17131E');
      p(cx - 13, baseY - 61, 2, 5, c.skinColor);
      p(cx + 11, baseY - 62, 3, 7, '#17131E');
      p(cx + 11, baseY - 61, 2, 5, c.skinColor);

      // Hair or Hat/Cap (when hatColor is defined)
      p(cx - 13, baseY - 78, 26, 11, '#17131E');
      if (c.hatColor) {
        p(cx - 12, baseY - 77, 24, 8, c.hatColor);
        p(cx - 10, baseY - 77, 20, 2, 'rgba(255, 244, 210, 0.24)');
        p(cx - 14, baseY - 71, 28, 3, '#17131E');
        p(cx - 12, baseY - 70, 24, 2, '#2B2433');
      } else {
        p(cx - 11, baseY - 76, 22, 8, '#321E17');
        p(cx - 8, baseY - 79, 7, 3, '#321E17');
        p(cx + 1, baseY - 78, 6, 2, '#4A2E23');
        p(cx - 7, baseY - 76, 9, 2, '#543528');
      }

      // Tactical Goggles on forehead/hat
      if (c.goggles) {
        p(cx - 12, baseY - 75, 24, 3, '#3B3342');
        p(cx - 10, baseY - 76, 9, 6, '#17131E');
        p(cx + 1, baseY - 76, 9, 6, '#17131E');
        p(cx - 9, baseY - 75, 7, 4, '#64534B');
        p(cx + 2, baseY - 75, 7, 4, '#64534B');
        p(cx - 8, baseY - 74, 5, 2, '#57C8C5');
        p(cx + 3, baseY - 74, 5, 2, '#57C8C5');
        p(cx - 7, baseY - 74, 2, 1, '#C6FAF8');
        p(cx + 4, baseY - 74, 2, 1, '#C6FAF8');
      }

      // Eyebrows & Expressive Eyes (with sclera glint + natural blink)
      p(cx - 8, baseY - 64, 5, 1, '#241512');
      p(cx + 3, baseY - 64, 5, 1, '#241512');
      if (blinking) {
        p(cx - 8, baseY - 60, 4, 1, '#17131E');
        p(cx + 4, baseY - 60, 4, 1, '#17131E');
      } else {
        p(cx - 8, baseY - 61, 4, 3, '#17131E');
        p(cx - 7, baseY - 61, 1, 2, '#E8D7B6');
        p(cx + 4, baseY - 61, 4, 3, '#17131E');
        p(cx + 5, baseY - 61, 1, 2, '#E8D7B6');
      }
      // Nose bridge
      p(cx - 1, baseY - 59, 2, 4, 'rgba(110, 56, 38, 0.65)');

      // Subterranean Respirator Mask (Coletor/Técnico) or Mouth
      if (hasRespirator) {
        p(cx - 8, baseY - 55, 16, 10, '#17131E');
        p(cx - 6, baseY - 54, 12, 8, '#363F4A');
        p(cx - 2, baseY - 53, 4, 6, '#1B2028');
        p(cx - 1, baseY - 52, 2, 1, '#7D8794');
        p(cx - 1, baseY - 50, 2, 1, '#7D8794');
        // Side filter canisters with amber warning rings
        p(cx - 11, baseY - 53, 4, 6, '#17131E');
        p(cx - 10, baseY - 52, 2, 4, '#566170');
        p(cx - 10, baseY - 50, 2, 1, '#E29A3C');
        p(cx + 7, baseY - 53, 4, 6, '#17131E');
        p(cx + 8, baseY - 52, 2, 4, '#566170');
        p(cx + 8, baseY - 50, 2, 1, '#E29A3C');
      } else {
        p(cx - 4, baseY - 52, 8, 2, '#5E2F28');
        p(cx - 3, baseY - 52, 6, 1, '#7A4238');
      }
    };

    const render = (now: number) => {
      const t = now / 1000;
      const off = power === 'apagao';
      const flicker = 0.055 + Math.sin(t * 7.2) * 0.011 + Math.sin(t * 19.3) * 0.005;
      // Periodic subterranean metro pass outside in Distrito 03 gallery (every 26s, lasts 2.2s)
      const metroPhase = t % 26;
      const metroActive = metroPhase < 2.2;
      const metroProgress = metroActive ? metroPhase / 2.2 : 0;
      const signSwayX = metroActive ? Math.round(Math.sin(t * 28) * 1) : 0;

      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      ctx.imageSmoothingEnabled = false;

      // 1. Enclosed Underground Concrete & Pipe Room (full responsive width/height, zero open sky)
      p(0, 0, W, H, '#17131E');
      p(0, wallTop + 20, W, counterY - (wallTop + 20), '#26202C');

      // Beveled subterranean concrete blocks + mortar seams + subtle weathering
      for (let row = 0, wy = wallTop + 20; wy < counterY; row += 1, wy += 18) {
        const rowH = Math.min(18, counterY - wy);
        for (let col = 0, wx = (row % 2) * -36; wx < W; col += 1, wx += 72) {
          const bx = Math.max(0, wx);
          const bw = Math.min(72, W - bx);
          if ((row + col) % 3 === 0) {
            p(bx, wy, bw, rowH, '#2A2331');
          } else if ((row + col) % 4 === 1) {
            p(bx, wy, bw, rowH, '#231D29');
          }
          if (rowH > 2) {
            p(bx + 1, wy + 1, Math.max(0, bw - 2), 1, 'rgba(100, 83, 75, 0.14)');
          }
          p(bx, wy, 1, rowH, '#1B1622');
        }
        p(0, wy, W, 1, '#1B1622');
      }
      // Damp mineral staining under ceiling soffit + subtle concrete hairline cracks
      p(0, wallTop + 20, W, 9, 'rgba(15, 11, 20, 0.42)');
      for (let sx = 28; sx < W; sx += 116) {
        p(sx, wallTop + 20, 6, 16, 'rgba(15, 11, 20, 0.3)');
        p(sx + 2, wallTop + 36, 2, 7, 'rgba(15, 11, 20, 0.22)');
      }

      // Ceiling soffit & riveted steel I-beam columns
      p(0, 0, W, wallTop + 20, '#130F19');
      p(0, wallTop + 15, W, 5, '#3B3342');
      p(0, wallTop + 15, W, 1, '#64534B');
      p(0, wallTop + 19, W, 1, '#17131E');
      for (let rx = 14; rx < W; rx += 24) {
        p(rx, wallTop + 17, 1, 1, '#8D808E');
      }
      for (let bx = 32; bx < W; bx += 130) {
        p(bx, 0, 14, wallTop + 16, '#3B3342');
        p(bx + 1, 0, 2, wallTop + 16, '#564B58');
        p(bx + 12, 0, 2, wallTop + 16, '#241E2A');
        for (let ry = 4; ry < wallTop + 14; ry += 6) {
          p(bx + 4, ry, 1, 1, '#A99AA8');
          p(bx + 9, ry, 1, 1, '#A99AA8');
        }
      }

      // Dual overhead industrial pipes (upper steel + lower aged copper with verdigris & gauges)
      p(0, wallTop + 2, W, 3, '#3B3342');
      p(0, wallTop + 2, W, 1, '#64534B');
      p(0, wallTop + 6, W, 5, '#74432A');
      p(0, wallTop + 7, W, 2, '#B0703C');
      p(0, wallTop + 10, W, 1, '#4E2B19');
      // Braided dark power conduit & sagging cable loops
      p(0, wallTop + 12, W, 2, '#1E1926');
      for (let lx = 84; lx < W - 40; lx += 160) {
        p(lx, wallTop + 13, 18, 2, '#17131E');
        p(lx + 4, wallTop + 15, 10, 2, '#17131E');
      }
      // Pipe flanges, verdigris joints, analog pressure gauge & red cast-iron valve wheel
      for (let fx = 60; fx < W - 20; fx += 140) {
        p(fx, wallTop + 1, 4, 11, '#49404A');
        p(fx + 1, wallTop + 2, 1, 9, '#8D808E');
        p(fx + 4, wallTop + 8, 2, 2, 'rgba(87, 200, 197, 0.35)');
      }
      const valveX = Math.max(doorX + 58, cx - 118);
      p(valveX, wallTop + 5, 7, 7, '#17131E');
      p(valveX + 1, wallTop + 6, 5, 5, '#A84742');
      p(valveX + 3, wallTop + 7, 1, 3, '#E8D7B6');
      const gaugePipeX = Math.min(W - 56, cx + 108);
      p(gaugePipeX, wallTop + 1, 7, 7, '#17131E');
      p(gaugePipeX + 1, wallTop + 2, 5, 5, '#E8D7B6');
      p(gaugePipeX + 3, wallTop + 3, 2, 1, '#A84742');

      // Vertical conduit drop pipes connecting ceiling to stations
      p(doorX + 37, wallTop + 15, 2, doorY - (wallTop + 15), '#3B3342');
      p(doorX + 37, wallTop + 15, 1, doorY - (wallTop + 15), '#64534B');
      p(cx - 56, wallTop + 15, 2, 8, '#3B3342');
      p(cx + 54, wallTop + 15, 2, 8, '#3B3342');

      // Heritage Wall Details in non-interactive concrete gaps (Carvalho pioneer frame & tunnel gauge)
      const leftWallGap = shelfX - (doorX + 78);
      if (leftWallGap >= 26) {
        const frameX = doorX + 78 + Math.floor((leftWallGap - 22) / 2);
        const frameY = wallTop + 54;
        // Framed sepia pioneer photograph of Grandfather Carvalho's Subterranean Drill
        p(frameX, frameY, 22, 18, '#17131E');
        p(frameX + 1, frameY + 1, 20, 16, '#74432A');
        p(frameX + 1, frameY + 1, 20, 1, '#B0703C');
        p(frameX + 3, frameY + 3, 16, 12, '#D8C39E');
        p(frameX + 4, frameY + 10, 14, 4, '#64534B');
        p(frameX + 6, frameY + 6, 6, 5, '#74432A');
        p(frameX + 12, frameY + 7, 4, 3, '#9A6334');
        // Municipal brass Box 07 license plate below photo
        p(frameX + 2, frameY + 22, 18, 10, '#17131E');
        p(frameX + 3, frameY + 23, 16, 8, '#352D3B');
        p(frameX + 4, frameY + 24, 14, 2, '#E29A3C');
        p(frameX + 4, frameY + 28, 10, 1, '#A99AA8');
      }

      const rightWallGap = benchX - (shelfX + shelfW);
      if (rightWallGap >= 20) {
        const condX = shelfX + shelfW + Math.floor(rightWallGap / 2);
        p(condX, wallTop + 20, 2, counterY - (wallTop + 20), '#3B3342');
        p(condX, wallTop + 20, 1, counterY - (wallTop + 20), '#64534B');
        // Subterranean tunnel pressure/humidity dial on pillar
        p(condX - 5, wallTop + 60, 12, 12, '#17131E');
        p(condX - 4, wallTop + 61, 10, 10, '#49404A');
        p(condX - 2, wallTop + 63, 6, 6, '#E8D7B6');
        p(condX, wallTop + 64, 2, 2, '#79883D');
        p(condX + 1, wallTop + 65, 2, 1, '#A84742');
      }

      // Extra side-wall industrial dressing when viewport is wider (breaker box, conduits, locker edge)
      if (doorX > 22) {
        p(12, wallTop + 16, 4, counterY - (wallTop + 16), '#74432A');
        p(13, wallTop + 16, 1, counterY - (wallTop + 16), '#B0703C');
        p(19, wallTop + 16, 2, counterY - (wallTop + 16), '#49404A');
        // Heavy Electrical Breaker Box with warning sticker & LED
        p(5, wallTop + 42, 22, 34, '#17131E');
        p(7, wallTop + 44, 18, 30, '#49404A');
        p(8, wallTop + 45, 16, 2, '#64534B');
        p(9, wallTop + 48, 14, 18, '#2A2331');
        p(11, wallTop + 51, 5, 4, '#A84742');
        p(18, wallTop + 51, 3, 2, '#79883D');
        p(11, wallTop + 58, 10, 4, '#E29A3C');
        p(13, wallTop + 59, 6, 2, '#17131E');
        p(9, wallTop + 68, 14, 3, '#1E1926');
      }
      if (W - (benchX + benchW) > 16) {
        const rx = benchX + benchW + 6;
        p(rx, wallTop + 32, W - rx - 4, counterY - (wallTop + 32), '#1E1926');
        p(rx + 2, wallTop + 34, W - rx - 8, counterY - (wallTop + 36), '#2D2634');
        p(rx + 4, wallTop + 20, 4, counterY - (wallTop + 20), '#49404A');
        p(rx + 5, wallTop + 20, 1, counterY - (wallTop + 20), '#64534B');
        for (let lv = wallTop + 42; lv < wallTop + 56; lv += 4) {
          p(rx + 8, lv, Math.max(6, W - rx - 18), 2, '#17131E');
        }
      }

      // Animated Industrial Exhaust Fan on upper-right wall
      const fanX = Math.min(W - 34, benchX + benchW - 26);
      const fanY = wallTop + 20;
      p(fanX - 1, fanY - 1, 24, 24, '#17131E');
      p(fanX, fanY, 22, 22, '#49404A');
      p(fanX, fanY, 22, 2, '#64534B');
      p(fanX + 2, fanY + 2, 18, 18, '#17131E');
      p(fanX + 3, fanY + 3, 16, 16, '#1E1826');
      const fanPhase = Math.floor(t * 9) % 2;
      if (fanPhase === 0) {
        p(fanX + 9, fanY + 4, 4, 14, '#64534B');
        p(fanX + 10, fanY + 5, 2, 12, '#A99AA8');
        p(fanX + 4, fanY + 9, 14, 4, '#64534B');
        p(fanX + 5, fanY + 10, 12, 2, '#A99AA8');
      } else {
        p(fanX + 5, fanY + 5, 5, 5, '#64534B');
        p(fanX + 6, fanY + 6, 3, 3, '#A99AA8');
        p(fanX + 12, fanY + 5, 5, 5, '#64534B');
        p(fanX + 13, fanY + 6, 3, 3, '#A99AA8');
        p(fanX + 5, fanY + 12, 5, 5, '#64534B');
        p(fanX + 6, fanY + 13, 3, 3, '#A99AA8');
        p(fanX + 12, fanY + 12, 5, 5, '#64534B');
        p(fanX + 13, fanY + 13, 3, 3, '#A99AA8');
      }
      p(fanX + 2, fanY + 10, 18, 1, 'rgba(73, 64, 74, 0.78)');
      p(fanX + 10, fanY + 2, 1, 18, 'rgba(73, 64, 74, 0.78)');
      p(fanX + 8, fanY + 8, 6, 6, '#3B3342');
      p(fanX + 9, fanY + 9, 4, 4, '#B0703C');
      p(fanX + 1, fanY + 1, 1, 1, '#A99AA8');
      p(fanX + 20, fanY + 1, 1, 1, '#A99AA8');
      p(fanX + 1, fanY + 20, 1, 1, '#A99AA8');
      p(fanX + 20, fanY + 20, 1, 1, '#A99AA8');

      // 2. Left: Armored Bulkhead Door with 3-Knuckle Hinges, Deadbolt, Hazard Kickplate & Street Visor
      p(doorX - 4, doorY - 3, 84, counterY - doorY + 3, '#17131E');
      p(doorX - 2, doorY - 1, 80, counterY - doorY + 1, '#3B3342');
      p(doorX, doorY, 76, counterY - doorY, '#49404A');
      p(doorX, doorY, 76, 2, '#73625A');
      p(doorX + 3, doorY + 3, 70, counterY - doorY - 6, '#28222F');
      // Inner armored seam, corner rivets & subtle rust patina
      p(doorX + 6, doorY + 5, 64, 1, '#3B3342');
      p(doorX + 6, doorY + 5, 1, counterY - doorY - 12, '#3B3342');
      p(doorX + 69, doorY + 5, 1, counterY - doorY - 12, '#1D1824');
      p(doorX + 5, doorY + 8, 2, 6, '#74432A');
      p(doorX + 67, doorY + 46, 2, 8, '#74432A');
      // Heavy 3-knuckle hinges
      for (const hy of [doorY + 14, Math.round((doorY + counterY) / 2) - 4, counterY - 38]) {
        p(doorX - 2, hy, 5, 9, '#17131E');
        p(doorX - 1, hy + 1, 3, 7, '#64534B');
        p(doorX, hy + 2, 1, 5, '#A99AA8');
      }
      // Heavy deadbolt housing, status LED & industrial lever handle
      p(doorX + 61, doorY + 56, 10, 18, '#17131E');
      p(doorX + 62, doorY + 57, 8, 16, '#49404A');
      p(doorX + 64, doorY + 59, 4, 3, shopOpen ? '#79883D' : '#A84742');
      p(doorX + 64, doorY + 63, 4, 2, '#9A6334');
      p(doorX + 58, doorY + 66, 10, 3, '#C2B6C4');
      p(doorX + 59, doorY + 66, 7, 1, '#E8D7B6');
      p(doorX + 65, doorY + 69, 3, 2, '#64534B');
      p(doorX + 2, doorY + 2, 2, 2, '#8D808E');
      p(doorX + 72, doorY + 2, 2, 2, '#8D808E');

      // Beveled kickplate with worn diagonal hazard stripes & rubber threshold seal
      p(doorX + 4, counterY - 24, 68, 20, '#1B1622');
      p(doorX + 4, counterY - 24, 68, 2, '#564B58');
      for (let sx = doorX + 7; sx < doorX + 66; sx += 11) {
        p(sx, counterY - 19, 5, 4, '#B0703C');
        p(sx - 1, counterY - 15, 5, 4, '#8A5229');
        p(sx - 2, counterY - 11, 4, 3, '#58311D');
      }
      p(doorX + 3, counterY - 4, 70, 3, '#14101A');

      // Corridor bulkhead beacon & stepped glow spill
      p(doorX + 23, doorY - 10, 30, 7, '#17131E');
      p(doorX + 25, doorY - 9, 26, 5, '#49404A');
      p(doorX + 28, doorY - 8, 20, 3, shopOpen ? '#E29A3C' : '#A84742');
      p(doorX + 31, doorY - 7, 14, 1, shopOpen ? '#FFE39E' : '#F08C86');
      p(
        doorX + 16,
        doorY - 3,
        44,
        10,
        shopOpen ? `rgba(226, 154, 60, ${flicker + 0.045})` : 'rgba(168, 71, 66, 0.085)',
      );

      // Wire-reinforced visor with Distrito 03 subterranean street depth, silhouettes & metro pass
      const vx = doorX + 10;
      const vy = doorY + 13;
      p(vx - 2, vy - 2, 60, 44, '#17131E');
      p(vx - 1, vy - 1, 58, 42, '#564B58');
      p(vx, vy, 56, 40, '#16111E');
      // Subterranean gallery ceiling pipe & distant masonry arch (zero open sky)
      p(vx, vy + 2, 56, 3, '#221B2C');
      p(vx, vy + 5, 56, 1, '#58311D');
      p(vx, vy + 25, 56, 15, '#1E1828');
      p(vx, vy + 25, 56, 1, '#2D2438');
      // Across-alley neon shopfront glows + wet floor reflections
      p(vx + 4, vy + 8, 17, 11, 'rgba(226, 154, 60, 0.25)');
      p(vx + 7, vy + 10, 11, 6, 'rgba(255, 214, 130, 0.26)');
      p(vx + 6, vy + 31, 13, 3, 'rgba(226, 154, 60, 0.12)');
      p(vx + 33, vy + 8, 18, 10, 'rgba(87, 200, 197, 0.18)');
      p(vx + 37, vy + 10, 10, 5, 'rgba(168, 71, 66, 0.24)');
      p(vx + 35, vy + 32, 14, 2, 'rgba(87, 200, 197, 0.1)');

      // Passing metro carriage light flash in background gallery
      if (metroActive) {
        const mxCar = vx + Math.round((1 - metroProgress) * 72) - 16;
        for (let wIdx = 0; wIdx < 3; wIdx++) {
          const wx = mxCar + wIdx * 14;
          if (wx + 9 > vx && wx < vx + 56) {
            const clipX = Math.max(vx, wx);
            const clipW = Math.min(vx + 56, wx + 9) - clipX;
            if (clipW > 0) {
              p(clipX, vy + 9, clipW, 7, 'rgba(255, 220, 145, 0.34)');
            }
          }
        }
      }

      // Passing pedestrian silhouettes in coats/caps
      const sil1 = vx + Math.floor((t * 9.5) % 48);
      const sil2 = vx + 46 - Math.floor((t * 6.2) % 46);
      p(sil1 + 1, vy + 13, 5, 4, 'rgba(11, 8, 15, 0.92)');
      p(sil1, vy + 17, 7, 14, 'rgba(11, 8, 15, 0.92)');
      p(sil1 + 1, vy + 31, 2, 8, 'rgba(11, 8, 15, 0.92)');
      p(sil1 + 4, vy + 31, 2, 8, 'rgba(11, 8, 15, 0.92)');
      p(sil2 + 1, vy + 16, 4, 4, 'rgba(15, 11, 20, 0.86)');
      p(sil2, vy + 20, 6, 11, 'rgba(15, 11, 20, 0.86)');
      p(sil2 + 1, vy + 31, 4, 8, 'rgba(15, 11, 20, 0.86)');

      // Steel security wire mesh + stepped glass sheen + condensation bead
      for (let mx = vx + 8; mx < vx + 56; mx += 9) {
        p(mx, vy, 1, 40, 'rgba(100, 83, 75, 0.48)');
      }
      for (let my = vy + 10; my < vy + 40; my += 10) {
        p(vx, my, 56, 1, 'rgba(100, 83, 75, 0.38)');
      }
      p(vx + 3, vy + 3, 5, 1, 'rgba(232, 215, 182, 0.2)');
      p(vx + 2, vy + 4, 3, 1, 'rgba(232, 215, 182, 0.16)');
      p(vx + 51, vy + 36, 2, 2, 'rgba(87, 200, 197, 0.22)');

      // Hanging reversible door plaque backing (ABERTA / FECHADO) with brass chain
      p(doorSignX + Math.round(doorSignW / 2) - 5 + signSwayX, doorSignY - 4, 1, 4, '#9A6334');
      p(doorSignX + Math.round(doorSignW / 2) + 4 + signSwayX, doorSignY - 4, 1, 4, '#9A6334');
      p(doorSignX - 1 + signSwayX, doorSignY - 1, doorSignW + 2, doorSignH + 2, '#17131E');
      p(doorSignX + signSwayX, doorSignY, doorSignW, doorSignH, shopOpen ? '#232B1A' : '#2D1A1C');
      p(doorSignX + signSwayX, doorSignY, doorSignW, 1, shopOpen ? '#79883D' : '#A84742');
      p(
        doorSignX + signSwayX,
        doorSignY + doorSignH - 1,
        doorSignW,
        1,
        shopOpen ? '#79883D' : '#A84742',
      );

      // 3. Top Center: Industrial Hood Lamp + Stepped Warm Cone + Wide Painted Metal Shop Sign
      const signW = Math.min(208, vitW + 8);
      const signX = cx - Math.round(signW / 2);
      p(cx - 54, wallTop + 11, 108, 6, '#17131E');
      p(cx - 52, wallTop + 12, 104, 3, '#49404A');
      p(cx - 52, wallTop + 12, 104, 1, '#75635A');
      p(cx - 46, wallTop + 15, 92, 2, '#E29A3C');
      p(cx - 38, wallTop + 15, 76, 1, '#FFE39E');
      // Soft stepped warm glow down across the center shop wall
      p(cx - 88, wallTop + 17, 176, 28, `rgba(226, 154, 60, ${flicker})`);
      p(cx - 106, wallTop + 44, 212, 56, `rgba(226, 154, 60, ${flicker * 0.45})`);

      // Beveled shop sign plate with copper trim & brass corner brackets
      p(signX - 2, wallTop + 21, signW + 4, 23, '#17131E');
      p(signX, wallTop + 23, signW, 19, '#312938');
      p(signX, wallTop + 23, signW, 2, '#73625A');
      p(signX, wallTop + 40, signW, 2, '#211B28');
      p(signX + 3, wallTop + 25, signW - 6, 1, 'rgba(226, 154, 60, 0.28)');
      p(signX + 3, wallTop + 39, signW - 6, 1, 'rgba(154, 99, 52, 0.28)');
      // Brass corner brackets + rivets
      p(signX + 1, wallTop + 24, 4, 3, '#9A6334');
      p(signX + 2, wallTop + 25, 1, 1, '#FFE39E');
      p(signX + signW - 5, wallTop + 24, 4, 3, '#9A6334');
      p(signX + signW - 3, wallTop + 25, 1, 1, '#FFE39E');
      p(signX + 1, wallTop + 38, 4, 3, '#9A6334');
      p(signX + signW - 5, wallTop + 38, 4, 3, '#9A6334');

      // 4. Center Back: Armário de Peças e Estoque + Hydroponic Grow-Box + Central Vitrine
      p(shelfX - 1, shelfY - 1, shelfW + 2, shelfH + 2, '#17131E');
      p(shelfX, shelfY, shelfW, shelfH, '#2B2433');
      p(shelfX + 2, shelfY + 2, shelfW - 4, shelfH - 4, '#18141F');
      p(shelfX + 2, shelfY + 2, shelfW - 4, 3, '#110D17');
      // Beveled horizontal shelves & vertical dividers
      const shelfRow1Y = shelfY + Math.round(shelfH * 0.36);
      const shelfRow2Y = shelfY + Math.round(shelfH * 0.68);
      const div1X = shelfX + Math.round(shelfW * 0.34);
      const div2X = shelfX + Math.round(shelfW * 0.68);
      p(shelfX + 2, shelfRow1Y, shelfW - 4, 3, '#3B3342');
      p(shelfX + 2, shelfRow1Y, shelfW - 4, 1, '#73625A');
      p(shelfX + 2, shelfRow1Y + 3, shelfW - 4, 2, '#120E18');
      p(shelfX + 2, shelfRow2Y, shelfW - 4, 3, '#3B3342');
      p(shelfX + 2, shelfRow2Y, shelfW - 4, 1, '#73625A');
      p(shelfX + 2, shelfRow2Y + 3, shelfW - 4, 2, '#120E18');
      p(div1X, shelfY + 2, 3, shelfH - 4, '#3B3342');
      p(div1X, shelfY + 2, 1, shelfH - 4, '#564B58');
      p(div2X, shelfY + 2, 3, shelfH - 4, '#3B3342');
      p(div2X, shelfY + 2, 1, shelfH - 4, '#564B58');

      // Top-left cubby: salvaged field radio chassis + wound copper spool
      p(shelfX + 6, shelfY + 9, 22, 13, '#17131E');
      p(shelfX + 7, shelfY + 10, 20, 11, '#74432A');
      p(shelfX + 7, shelfY + 10, 20, 2, '#B0703C');
      p(shelfX + 10, shelfY + 13, 8, 4, '#1D1825');
      p(shelfX + 11, shelfY + 14, 6, 2, '#57C8C5');
      p(shelfX + 20, shelfY + 13, 4, 4, '#E8D7B6');
      p(shelfX + 31, shelfY + 11, 15, 11, '#17131E');
      p(shelfX + 32, shelfY + 12, 13, 9, '#49404A');
      p(shelfX + 34, shelfY + 13, 9, 7, '#B0703C');
      p(shelfX + 36, shelfY + 14, 5, 5, '#E29A3C');

      // Top-middle cubby: vintage scope chassis + glowing glass vacuum tubes
      const midX = div1X + 7;
      p(midX, shelfY + 9, 23, 13, '#17131E');
      p(midX + 1, shelfY + 10, 21, 11, '#3B3342');
      p(midX + 1, shelfY + 10, 21, 1, '#64534B');
      p(midX + 3, shelfY + 13, 9, 6, '#0E2022');
      p(midX + 4, shelfY + 14, 7, 4, '#57C8C5');
      p(midX + 5, shelfY + 15, 4, 1, '#C6FAF8');
      p(midX + 15, shelfY + 13, 5, 5, '#64534B');
      p(midX + 26, shelfY + 13, 5, 9, '#49404A');
      p(midX + 27, shelfY + 9, 3, 5, '#57C8C5');
      p(midX + 28, shelfY + 10, 1, 2, '#C6FAF8');
      p(midX + 33, shelfY + 14, 5, 8, '#49404A');
      p(midX + 34, shelfY + 10, 3, 5, '#E29A3C');
      p(midX + 35, shelfY + 11, 1, 2, '#FFE39E');

      // Top-right cubby: subterranean hydroponic grow-box with warm UV hood & trailing foliage
      const growX = shelfX + shelfW - 44;
      p(growX, shelfY + 4, 36, 3, '#49404A');
      p(growX + 3, shelfY + 7, 30, 1, '#FFB84D');
      p(growX + 2, shelfY + 8, 32, 9, 'rgba(226, 154, 60, 0.11)');
      p(growX + 1, shelfY + 16, 34, 6, '#5E3D2B');
      p(growX + 1, shelfY + 16, 34, 1, '#9A6334');
      p(growX + 31, shelfY + 18, 2, 2, '#57C8C5');
      // Multi-tone leaves
      p(growX + 4, shelfY + 11, 7, 5, '#556628');
      p(growX + 5, shelfY + 10, 5, 4, '#79883D');
      p(growX + 6, shelfY + 9, 3, 2, '#B8CD6A');
      p(growX + 13, shelfY + 9, 9, 7, '#556628');
      p(growX + 14, shelfY + 8, 7, 6, '#79883D');
      p(growX + 16, shelfY + 7, 4, 2, '#C6DC73');
      p(growX + 24, shelfY + 11, 7, 5, '#556628');
      p(growX + 25, shelfY + 10, 5, 4, '#79883D');
      p(growX + 26, shelfY + 9, 2, 2, '#B8CD6A');
      // Tiny trailing leaf over planter rim
      p(growX + 10, shelfY + 17, 2, 3, '#79883D');

      // Middle row: Real stock crates proportional to stockCount (with straps & stenciled labels)
      const boxes = Math.min(6, stockCount);
      for (let b = 0; b < boxes; b++) {
        const colX = b % 3 === 0 ? shelfX + 7 : b % 3 === 1 ? div1X + 7 : div2X + 7;
        const bx = colX + (b >= 3 ? 23 : 0);
        const by = shelfRow1Y + 5;
        p(bx, by, 19, 14, '#17131E');
        p(bx + 1, by + 1, 17, 12, '#74432A');
        p(bx + 2, by + 2, 15, 2, '#B0703C');
        p(bx + 1, by + 6, 17, 1, '#4E2B19');
        p(bx + 4, by + 7, 11, 4, '#E8D7B6');
        p(bx + 6, by + 8, 7, 1, '#49404A');
        p(bx + 3, by + 1, 1, 12, '#49404A');
        p(bx + 15, by + 1, 1, 12, '#49404A');
      }
      if (boxes < 3) {
        p(div2X + 10, shelfRow1Y + 8, 14, 11, '#3B3342');
        p(div2X + 12, shelfRow1Y + 10, 10, 2, '#64534B');
        p(div2X + 28, shelfRow1Y + 10, 10, 9, '#49404A');
        p(div2X + 30, shelfRow1Y + 12, 6, 3, '#E29A3C');
      }

      // Bottom row: Steel parts organizer bins (partsCount) + flux/solder canisters (suppliesCount)
      const shownParts = Math.min(4, partsCount);
      for (let pt = 0; pt < shownParts; pt++) {
        const px = shelfX + 7 + pt * 13;
        const py = shelfRow2Y + 5;
        p(px, py, 11, 12, '#17131E');
        p(px + 1, py + 1, 9, 10, '#49404A');
        p(px + 1, py + 1, 9, 1, '#75635A');
        p(px + 2, py + 3, 7, 3, '#E29A3C');
        p(px + 4, py + 8, 3, 1, '#E8D7B6');
      }
      p(div1X + 8, shelfRow2Y + 7, 18, 10, '#2D2634');
      p(div1X + 9, shelfRow2Y + 7, 16, 1, '#564B58');
      p(div1X + 10, shelfRow2Y + 9, 6, 6, '#64534B');
      p(div1X + 18, shelfRow2Y + 10, 6, 5, '#9A6334');
      p(div1X + 30, shelfRow2Y + 8, 14, 9, '#3B3342');
      p(div1X + 32, shelfRow2Y + 10, 10, 2, '#E8D7B6');

      const shownSupplies = Math.min(4, suppliesCount);
      for (let sp = 0; sp < shownSupplies; sp++) {
        const sx = div2X + 7 + sp * 11;
        const sy = shelfRow2Y + 5;
        p(sx, sy, 9, 12, '#17131E');
        p(sx + 1, sy + 2, 7, 9, '#3B3342');
        p(sx + 2, sy + 1, 5, 2, '#57C8C5');
        p(sx + 2, sy + 5, 5, 4, '#E8D7B6');
        p(sx + 3, sy + 6, 3, 2, '#79883D');
      }

      // Armário nameplate backing plate
      p(cx - 46, shelfY - 6, 92, 11, '#17131E');
      p(cx - 45, shelfY - 5, 90, 9, '#2B2433');

      if (panelFocus === 'armario') {
        ctx.strokeStyle = '#E29A3C';
        ctx.lineWidth = 1;
        ctx.strokeRect(shelfX - 1.5, shelfY - 1.5, shelfW + 3, shelfH + 3);
      }

      // Central Glass Vitrine (STRICTLY EMPTY of items unless real vitrineItems exist)
      p(vitX - 2, vitY - 2, vitW + 4, vitH + 4, '#17131E');
      p(vitX, vitY, vitW, vitH, '#171420');
      // Brushed brass/steel top & bottom rails + warm interior showcase LED strip
      p(vitX, vitY, vitW, 3, '#64534B');
      p(vitX, vitY, vitW, 1, '#9A6334');
      p(vitX + 4, vitY + 3, vitW - 8, 1, 'rgba(255, 214, 138, 0.42)');
      p(vitX + 3, vitY + 4, vitW - 6, 8, 'rgba(226, 154, 60, 0.075)');
      // Center sliding glass divider seam + lock cylinder
      p(cx, vitY + 3, 1, 20, 'rgba(169, 154, 168, 0.22)');
      p(cx - 2, vitY + 19, 5, 3, '#9A6334');
      p(cx, vitY + 20, 1, 1, '#17131E');
      // Shelf deck & lower wood/steel base
      p(vitX, vitY + 23, vitW, 2, '#49404A');
      p(vitX, vitY + 23, vitW, 1, '#73625A');
      p(vitX + 3, vitY + 25, vitW - 6, vitH - 28, '#231D2B');
      p(vitX, vitY + vitH - 3, vitW, 3, '#49404A');
      p(vitX, vitY, 3, vitH, '#49404A');
      p(vitX + vitW - 3, vitY, 3, vitH, '#49404A');

      // Four empty velvet-lined display plinths inside vitrine
      const slotStep = Math.floor((vitW - 24) / 4);
      for (let sIdx = 0; sIdx < 4; sIdx++) {
        const slotX = vitX + 12 + sIdx * slotStep;
        p(slotX + 3, vitY + 5, 24, 14, 'rgba(226, 154, 60, 0.035)');
        p(slotX, vitY + 20, 30, 3, '#3B3342');
        p(slotX + 2, vitY + 19, 26, 2, '#5E2B3D');
        p(slotX + 4, vitY + 19, 22, 1, '#823D54');
      }
      // Clean 45-degree pixel glass reflections
      for (let g = 0; g < 7; g++) {
        p(vitX + 14 + g, vitY + 13 - g, 1, 2, 'rgba(232, 215, 182, 0.16)');
        p(vitX + 18 + g, vitY + 14 - g, 1, 1, 'rgba(232, 215, 182, 0.1)');
        p(vitX + vitW - 28 + g, vitY + 14 - g, 1, 2, 'rgba(232, 215, 182, 0.16)');
      }
      // Centered nameplate backing on lower frame
      p(cx - 26, vitY + 28, 52, 11, '#17131E');
      p(cx - 25, vitY + 29, 50, 9, '#2B2433');

      vitrineItems.slice(0, 4).forEach((item, idx) => {
        drawPixelItem(item, vitX + 27 + idx * slotStep, vitY + 12, 1);
      });

      // 5. Right Side: Repair Workbench + Pegboard + Gaveteiros + Articulated Lamp + Live Scope
      const benchH = counterY - benchY;
      const pegH = Math.round(benchH * 0.58);
      p(benchX, benchY, benchW, pegH, '#17131E');
      p(benchX + 2, benchY + 2, benchW - 4, pegH - 4, '#221C29');
      p(benchX + 2, benchY + 2, benchW - 4, 2, '#49404A');
      p(benchX + 3, benchY - 6, 90, 11, '#17131E');
      p(benchX + 4, benchY - 5, 88, 9, '#2B2433');
      for (let py = benchY + 9; py < benchY + Math.round(benchH * 0.54); py += 7) {
        for (let px = benchX + 8; px < benchX + benchW - 6; px += 7) {
          p(px, py, 1, 1, '#14101A');
        }
      }
      // Detailed hanging tools on pegboard with copper hook pins
      // Open-end Steel Wrench
      p(benchX + 15, benchY + 7, 2, 1, '#E29A3C');
      p(benchX + 13, benchY + 8, 6, 4, '#C2B6C4');
      p(benchX + 15, benchY + 8, 2, 2, '#221C29');
      p(benchX + 14, benchY + 12, 4, 22, '#64534B');
      p(benchX + 15, benchY + 12, 1, 22, '#C2B6C4');
      p(benchX + 13, benchY + 32, 6, 3, '#8D808E');
      // Insulated Screwdriver
      p(benchX + 28, benchY + 7, 2, 1, '#E29A3C');
      p(benchX + 26, benchY + 9, 5, 8, '#9A6334');
      p(benchX + 27, benchY + 10, 2, 6, '#E29A3C');
      p(benchX + 26, benchY + 14, 5, 1, '#17131E');
      p(benchX + 28, benchY + 17, 2, 15, '#C2B6C4');
      // Red-grip Pliers
      p(benchX + 44, benchY + 6, 2, 1, '#E29A3C');
      p(benchX + 42, benchY + 7, 5, 5, '#C2B6C4');
      p(benchX + 43, benchY + 9, 3, 2, '#49404A');
      p(benchX + 41, benchY + 12, 2, 13, '#C24B45');
      p(benchX + 46, benchY + 12, 2, 13, '#A84742');
      // Precision Vernier Caliper
      p(benchX + 57, benchY + 8, 2, 1, '#E29A3C');
      p(benchX + 56, benchY + 10, 3, 22, '#73625A');
      p(benchX + 57, benchY + 10, 1, 22, '#C2B6C4');
      p(benchX + 56, benchY + 10, 10, 3, '#C2B6C4');
      p(benchX + 56, benchY + 17, 8, 2, '#9A6334');

      // 6-Drawer Steel Organizer (gaveteiros) with micro-labels & brass pulls
      const drawerX = benchX + benchW - 50;
      p(drawerX, benchY + 16, 44, 44, '#17131E');
      p(drawerX + 1, benchY + 17, 42, 42, '#49404A');
      p(drawerX + 1, benchY + 17, 42, 2, '#73625A');
      for (let gy = benchY + 21; gy < benchY + 52; gy += 12) {
        p(drawerX + 4, gy, 17, 10, '#27212D');
        p(drawerX + 5, gy + 1, 15, 1, '#49404A');
        p(drawerX + 9, gy + 2, 7, 1, '#E8D7B6');
        p(drawerX + 10, gy + 5, 5, 2, '#E29A3C');

        p(drawerX + 23, gy, 17, 10, '#27212D');
        p(drawerX + 24, gy + 1, 15, 1, '#49404A');
        p(drawerX + 28, gy + 2, 7, 1, '#E8D7B6');
        p(drawerX + 29, gy + 5, 5, 2, '#E29A3C');
      }

      // Articulated amber workshop lamp + stepped warm cone
      const lampBaseX = benchX + benchW - 18;
      p(lampBaseX, counterY - 52, 12, 5, '#17131E');
      p(lampBaseX + 1, counterY - 51, 10, 3, '#49404A');
      p(lampBaseX + 5, counterY - 74, 2, 23, '#73625A');
      p(lampBaseX + 4, counterY - 76, 4, 4, '#E29A3C');
      p(lampBaseX - 16, counterY - 86, 22, 3, '#64534B');
      p(lampBaseX - 16, counterY - 86, 22, 1, '#C2B6C4');
      p(lampBaseX - 24, counterY - 85, 12, 7, '#17131E');
      p(lampBaseX - 23, counterY - 84, 10, 5, '#74432A');
      p(lampBaseX - 22, counterY - 83, 8, 2, '#B0703C');
      p(lampBaseX - 22, counterY - 79, 8, 2, '#FFE39E');
      p(benchX + 36, counterY - 78, 74, 34, `rgba(226, 154, 60, ${flicker + 0.03})`);
      p(benchX + 50, counterY - 68, 50, 24, `rgba(226, 154, 60, ${flicker + 0.025})`);

      // Bench Oscilloscope / Multimeter with LIVE animated phosphor sine wave
      p(benchX + 6, counterY - 66, 30, 20, '#17131E');
      p(benchX + 8, counterY - 64, 26, 16, '#49404A');
      p(benchX + 8, counterY - 64, 26, 1, '#75635A');
      p(benchX + 10, counterY - 61, 17, 9, '#0B1D1F');
      p(benchX + 11, counterY - 60, 15, 7, '#133336');
      for (let wx = 0; wx < 13; wx++) {
        const waveOffset = Math.round(Math.sin(t * 7 + wx * 0.65) * 2);
        p(benchX + 12 + wx, counterY - 57 + waveOffset, 1, 1, '#7CF2EE');
      }
      p(benchX + 29, counterY - 60, 3, 3, '#E29A3C');
      p(benchX + 29, counterY - 55, 3, 2, '#79883D');
      p(benchX + 11, counterY - 51, 3, 2, '#A84742');
      p(benchX + 16, counterY - 51, 3, 2, '#17131E');

      // Solder wire spool + Bench Soldering Stand (glowing tip & faint heat wisp if solda owned) + Heavy Vise
      p(benchX + 39, counterY - 55, 14, 9, '#17131E');
      p(benchX + 41, counterY - 54, 10, 7, '#9A6334');
      p(benchX + 43, counterY - 53, 6, 4, '#C2B6C4');

      p(benchX + 55, counterY - 56, 11, 10, '#17131E');
      p(benchX + 56, counterY - 51, 9, 5, '#49404A');
      p(benchX + 59, counterY - 58, 2, 7, '#A99AA8');
      if (tools.solda) {
        p(benchX + 59, counterY - 59, 2, 2, '#FF9B42');
        const wispY = Math.floor((t * 3.2) % 5);
        p(benchX + 59 + (wispY % 2), counterY - 62 - wispY, 1, 2, 'rgba(232, 215, 182, 0.3)');
      }

      p(benchX + 69, counterY - 54, 15, 8, '#17131E');
      p(benchX + 70, counterY - 53, 13, 6, '#564B58');
      p(benchX + 71, counterY - 53, 11, 1, '#8D808E');
      p(benchX + 66, counterY - 51, 4, 2, '#C2B6C4');

      // Right workbench butcher-block timber slab + riveted steel front rail
      p(benchX - 4, counterY - 46, benchW + 8, 46, '#17131E');
      p(benchX - 2, counterY - 44, benchW + 4, 12, '#74432A');
      p(benchX - 2, counterY - 44, benchW + 4, 2, '#B0703C');
      p(benchX + 12, counterY - 39, 18, 1, '#58311D');
      p(benchX + 58, counterY - 37, 24, 1, '#58311D');
      p(benchX - 2, counterY - 32, benchW + 4, 32, '#261F2A');
      p(benchX - 2, counterY - 32, benchW + 4, 2, '#564B58');

      if (mode === 'bancada') {
        ctx.strokeStyle = '#E29A3C';
        ctx.lineWidth = 1;
        ctx.strokeRect(benchX - 2.5, benchY + 0.5, benchW + 5, counterY - benchY - 1);
      } else if (mode === 'vitrine') {
        ctx.strokeStyle = '#57C8C5';
        ctx.lineWidth = 1;
        ctx.strokeRect(vitX - 2.5, vitY - 2.5, vitW + 5, vitH + 5);
      }

      // Ambient Floating Golden Dust Motes inside overhead & bench lamp cones
      for (let m = 0; m < 8; m++) {
        const mx = cx - 72 + ((m * 37 + Math.floor(t * (3.2 + (m % 3)))) % 144);
        const my = wallTop + 26 + ((m * 23 + Math.floor(t * 2.1)) % 72);
        const alpha = 0.14 + 0.12 * Math.sin(t * 2.4 + m);
        p(mx, my, 1, 1, `rgba(255, 227, 158, ${alpha.toFixed(2)})`);
      }
      for (let bm = 0; bm < 4; bm++) {
        const bmx = benchX + 44 + ((bm * 19 + Math.floor(t * 2.6)) % 52);
        const bmy = counterY - 76 + ((bm * 13 + Math.floor(t * 1.8)) % 26);
        p(bmx, bmy, 1, 1, 'rgba(255, 227, 158, 0.2)');
      }

      // 6. Client NPC Bust behind counter
      if (client && mode === 'balcao') {
        drawClientBust(client, t);
        if (panelFocus === 'client_chat') {
          ctx.strokeStyle = '#57C8C5';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx - 27.5, counterY - 77.5, 55, 77);
        }
      }

      // 7. Foreground Heavy Reclaimed-Wood Counter over Riveted Steel Frame (NO player hands/arms/legs)
      p(0, counterY, W, H - counterY, '#17131E');
      p(0, counterY + 1, W, 3, '#49404A');
      p(0, counterY + 1, W, 1, '#75635A');
      // Steel edge rivets along counter lip
      for (let rx = 22; rx < W - 18; rx += 56) {
        p(rx, counterY + 2, 2, 1, '#A99AA8');
      }
      p(0, counterY + 4, W, H - counterY - 4, '#6E3F27');
      p(0, counterY + 4, W, 3, '#A66A38');
      p(0, counterY + 4, W, 1, '#C28249');
      // Subtle center overhead warm light pool across counter & mat
      p(matX - 24, counterY + 4, matW + 48, H - counterY - 4, 'rgba(226, 154, 60, 0.045)');
      // Reclaimed timber plank seams, staggered board joints & subtle wood grain streaks
      for (let idx = 0, py = counterY + 20; py < H; idx += 1, py += 18) {
        p(0, py, W, 1, '#4A2816');
        p(0, py + 1, W, 1, 'rgba(182, 118, 64, 0.36)');
        const jointX = ((idx * 137 + 88) % Math.max(120, W - 40)) + 20;
        p(jointX, py - 16, 1, 16, '#4A2816');
        p(jointX + 1, py - 15, 1, 14, 'rgba(182, 118, 64, 0.24)');
      }
      // Authentic workshop scratches, wood knots & flush brass counter bolts (clean, zero flat gray blocks)
      p(matX - 26, counterY + 11, 14, 1, '#4E2B19');
      p(matX + matW + 14, counterY + 14, 18, 1, '#4E2B19');
      p(matX - 16, counterY + 64, 5, 2, '#58311D');
      p(matX + matW + 20, counterY + 70, 6, 2, '#58311D');
      for (const bx of [12, W - 15, matX - 10, matX + matW + 8]) {
        const by = bx === 12 || bx === W - 15 ? counterY + 6 : H - 10;
        p(bx, by, 3, 3, '#3B3342');
        p(bx + 1, by + 1, 1, 1, '#C2B6C4');
      }

      // 8. Left Counter: modern flat management monitor with procedural live UI
      const modernMonitor = getCachedSpriteImage('/sprites/box07/mesa/monitor.png');
      if (modernMonitor) {
        const monitorH = 74;
        const monitorW = Math.round(monitorH * (modernMonitor.naturalWidth / modernMonitor.naturalHeight));
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(modernMonitor, pcX, pcY, monitorW, monitorH);
        ctx.restore();
        p(pcX + 7, pcY + 7, 68, 38, off ? '#081017' : '#0A2027');
        if (!off) {
          p(pcX + 10, pcY + 10, 58, 3, '#2C7777');
          for (let i = 0; i < 5; i++) {
            p(pcX + 10, pcY + 18 + i * 5, 12 - (i % 3) * 2, 2, i === 1 ? '#57C8C5' : '#2F6066');
          }
          for (let i = 0; i < 2; i++) {
            const pulse = Math.floor(Math.sin(t * 3 + i) * 3);
            p(pcX + 28, pcY + 18 + i * 13, 30, 9, '#102D35');
            p(pcX + 30, pcY + 21 + i * 13, 12 + pulse, 2, i ? '#E29A3C' : '#57C8C5');
            for (let j = 0; j < 9; j++) {
              const bar = 2 + Math.floor((Math.sin(t * 2 + j * 0.8 + i) + 1) * 2);
              p(pcX + 30 + j * 2, pcY + 29 + i * 13 - bar, 1, bar, i ? '#B0703C' : '#3B8E8C');
            }
          }
          p(pcX + 10, pcY + 34, 4, 1, '#8CEAE1');
          p(pcX + 58, pcY + 34, 7, 2, Math.floor(t * 2) % 2 ? '#79883D' : '#B8CD6A');
        }
      } else {
      p(pcX + 2, pcY + 72, 78, 3, 'rgba(12, 9, 16, 0.5)');
      p(pcX - 1, pcY - 1, 84, 76, '#17131E');
      p(pcX, pcY, 82, 74, '#27212D');
      p(pcX + 2, pcY + 2, 78, 70, '#49404A');
      p(pcX + 2, pcY + 2, 78, 2, '#75635A');
      p(pcX + 5, pcY + 5, 72, 64, '#2A2331');
      // Side cooling louver vents & brass corner rivets
      for (let vy = pcY + 14; vy <= pcY + 30; vy += 4) {
        p(pcX + 3, vy, 2, 2, '#17131E');
        p(pcX + 77, vy, 2, 2, '#17131E');
      }
      p(pcX + 4, pcY + 4, 2, 2, '#B0703C');
      p(pcX + 76, pcY + 4, 2, 2, '#B0703C');
      p(pcX + 4, pcY + 48, 2, 2, '#B0703C');
      p(pcX + 76, pcY + 48, 2, 2, '#B0703C');
      // Yellowed post-it note with red pin on monitor bezel
      p(pcX + 67, pcY + 38, 8, 9, '#E8D7B6');
      p(pcX + 70, pcY + 38, 2, 1, '#C24B45');
      p(pcX + 68, pcY + 41, 5, 1, '#74432A');
      p(pcX + 68, pcY + 43, 4, 1, '#74432A');
      // Recessed CRT glass tube & live phosphor dashboard
      p(pcX + 9, pcY + 9, 64, 42, '#17131E');
      p(pcX + 11, pcY + 11, 60, 38, '#0B1C1E');
      p(pcX + 13, pcY + 13, 56, 5, '#57C8C5');
      p(pcX + 14, pcY + 14, 18, 2, '#0B1C1E');
      // Sidebar & live fluctuating telemetry bars
      p(pcX + 13, pcY + 20, 14, 26, '#122A2D');
      p(pcX + 15, pcY + 22, 10, 2, '#E29A3C');
      p(pcX + 15, pcY + 27, 9, 2, '#3B8E8C');
      p(pcX + 15, pcY + 32, 10, 2, '#3B8E8C');
      p(pcX + 15, pcY + 37, 7, 2, '#79883D');
      const barPulse = Math.floor(Math.sin(t * 3) * 3);
      p(pcX + 30, pcY + 21, 34 + barPulse, 3, '#57C8C5');
      p(pcX + 30, pcY + 27, 26 - barPulse, 3, '#3B8E8C');
      p(pcX + 30, pcY + 33, 32, 3, '#3B8E8C');
      p(pcX + 30, pcY + 40, 18, 3, '#E29A3C');
      if (Math.floor(t * 2.4) % 2 === 0) {
        p(pcX + 51, pcY + 40, 3, 3, '#9AF5F2');
      }
      // Subtle CRT phosphor scanline oscillation + curved glass glint
      const crtScanY = pcY + 12 + Math.floor((t * 14) % 36);
      p(pcX + 11, crtScanY, 60, 1, 'rgba(124, 242, 238, 0.22)');
      p(pcX + 12, pcY + 12, 4, 1, 'rgba(232, 215, 182, 0.26)');
      p(pcX + 12, pcY + 13, 2, 1, 'rgba(232, 215, 182, 0.18)');
      // Integrated mechanical keyboard deck & dual status LEDs
      p(pcX + 7, pcY + 54, 68, 12, '#3B3342');
      p(pcX + 7, pcY + 54, 68, 1, '#75635A');
      for (let kx = pcX + 11; kx < pcX + 49; kx += 4) {
        p(kx, pcY + 57, 3, 2, '#17131E');
        p(kx, pcY + 57, 2, 1, '#64534B');
        p(kx, pcY + 60, 3, 2, '#17131E');
        p(kx, pcY + 60, 2, 1, '#564B58');
      }
      p(pcX + 54, pcY + 57, 7, 5, '#221C29');
      p(pcX + 64, pcY + 58, 3, 3, Math.floor(t * 2) % 2 === 0 ? '#79883D' : '#B8CD6A');
      p(pcX + 69, pcY + 58, 2, 3, '#E29A3C');

      }

      // 9. INTERACTIVE OBJECT: Caneca de Café (cork coaster + glazed ceramic mug + metro ripple + steam)
      p(mugX - 1, mugY + 13, 18, 6, '#17131E');
      p(mugX, mugY + 14, 16, 4, '#74432A');
      p(mugX + 1, mugY + 14, 14, 1, '#9A6334');
      p(mugX, mugY, 16, 16, '#17131E');
      p(mugX + 2, mugY + 2, 12, 12, '#DECBA8');
      p(mugX + 10, mugY + 3, 4, 11, '#9B8A72');
      p(mugX + 2, mugY + 2, 12, 3, coffeeSipsLeft > 0 ? '#3A1F14' : '#49404A');
      if (coffeeSipsLeft > 0 && metroActive) {
        p(mugX + 5 + (Math.floor(t * 20) % 4), mugY + 3, 3, 1, '#8A5229');
      }
      p(mugX + 2, mugY + 1, 12, 1, '#F5E9CE');
      // Tiny stamped Carvalho "07" emblem on mug front
      p(mugX + 5, mugY + 7, 5, 4, '#8A4B2A');
      p(mugX + 6, mugY + 8, 3, 2, '#E29A3C');
      p(mugX + 14, mugY + 4, 4, 8, '#17131E');
      p(mugX + 14, mugY + 5, 3, 6, '#DECBA8');
      p(mugX + 14, mugY + 6, 1, 4, '#6E3F27');
      if (coffeeSipsLeft > 0) {
        const s1 = Math.floor((t * 3.8) % 5);
        const s2 = Math.floor((t * 3.8 + 2.5) % 5);
        p(mugX + 4 + (s1 % 2), mugY - 2 - s1, 2, 2, 'rgba(242, 229, 198, 0.48)');
        p(mugX + 9 - (s2 % 2), mugY - 3 - s2, 2, 2, 'rgba(242, 229, 198, 0.34)');
      }

      // 9b. INTERACTIVE OBJECT: Retro Underground Radio (below PC, left of reception tray)
      p(radioX + 2, radioY + radioH - 1, radioW - 2, 3, 'rgba(12, 9, 16, 0.45)');
      // Chrome telescopic antenna
      p(radioX + 4, radioY - 8, 2, 8, '#17131E');
      p(radioX + 4, radioY - 7, 1, 7, '#C2B6C4');
      p(radioX + 3, radioY - 9, 3, 2, '#E29A3C');
      // Wood & brushed-steel radio cabinet
      p(radioX, radioY, radioW, radioH, '#17131E');
      p(radioX + 1, radioY + 1, radioW - 2, radioH - 2, '#74432A');
      p(radioX + 1, radioY + 1, radioW - 2, 2, '#B0703C');
      p(radioX + 3, radioY + 4, radioW - 6, radioH - 7, '#241E2B');
      // Left acoustic speaker grille
      p(radioX + 4, radioY + 5, 16, radioH - 9, '#1A1522');
      for (let sy = radioY + 7; sy < radioY + radioH - 5; sy += 3) {
        p(radioX + 6, sy, 12, 1, '#564B58');
      }
      // Right backlit frequency dial + tuning needle + live VU bar
      p(radioX + 22, radioY + 5, 17, 8, '#17131E');
      p(radioX + 23, radioY + 6, 15, 6, radioOn ? (radioNews ? '#2D2212' : '#0E2426') : '#1B1622');
      if (radioOn) {
        p(radioX + 24, radioY + 8, 13, 1, radioNews ? '#FFB84D' : '#57C8C5');
        const vuLevel = 2 + Math.floor(((Math.sin(t * 9) + 1) / 2) * 11);
        p(radioX + 24, radioY + 10, vuLevel, 1, radioNews ? '#F2E5C6' : '#E29A3C');
        p(radioX + 29, radioY + 6, 1, 6, '#E05A52');
      }
      // Rotary brass knobs + power LED
      p(radioX + 23, radioY + 16, 5, 5, '#49404A');
      p(radioX + 24, radioY + 17, 3, 3, '#E29A3C');
      p(radioX + 30, radioY + 16, 5, 5, '#49404A');
      p(radioX + 31, radioY + 17, 3, 3, '#E29A3C');
      p(radioX + 37, radioY + 17, 2, 2, radioOn ? '#9CD672' : '#A84742');

      if (radioOn) {
        const n1 = Math.floor((t * 3.5) % 6);
        const n2 = Math.floor((t * 3.5 + 3) % 6);
        const noteColor = radioNews ? '#FFB84D' : '#7CF2EE';
        p(radioX + 10, radioY - 3 - n1, 2, 3, noteColor);
        p(radioX + 12, radioY - 3 - n1, 2, 1, noteColor);
        p(radioX + 19, radioY - 2 - n2, 2, 3, '#E29A3C');
        p(radioX + 21, radioY - 2 - n2, 2, 1, '#E29A3C');
      }

      // 10. INTERACTIVE OBJECT: Bandeja de Recepção ("RECEPÇÃO DE ITENS")
      p(trayX + 2, trayY + 27, 38, 3, 'rgba(12, 9, 16, 0.45)');
      p(trayX, trayY, 40, 28, '#17131E');
      p(trayX + 1, trayY + 1, 38, 26, '#49404A');
      p(trayX + 1, trayY + 1, 38, 2, '#75635A');
      p(trayX + 4, trayY + 4, 32, 16, '#231C2B');
      p(trayX + 5, trayY + 5, 30, 14, '#2C2234');
      // Brass corner brackets + front nameplate bar
      p(trayX + 1, trayY + 1, 4, 3, '#B0703C');
      p(trayX + 35, trayY + 1, 4, 3, '#B0703C');
      p(trayX + 6, trayY + 21, 28, 4, panelFocus === 'tray' ? '#E29A3C' : '#64534B');
      p(trayX + 9, trayY + 22, 22, 1, '#17131E');
      if (pendingTrayCount > 0) {
        const itemsShown = Math.min(3, pendingTrayCount);
        for (let k = 0; k < itemsShown; k++) {
          p(trayX + 6 + k * 9, trayY + 6 + (k % 2), 9, 11, '#17131E');
          p(trayX + 7 + k * 9, trayY + 7 + (k % 2), 7, 9, '#74432A');
          p(trayX + 8 + k * 9, trayY + 8 + (k % 2), 5, 3, '#F2E5C6');
          p(trayX + 8 + k * 9, trayY + 12 + (k % 2), 4, 2, '#57C8C5');
        }
        p(trayX + 33, trayY + 5, 3, 3, '#FFB84D');
      }

      // 11. Physical tools with uniform docking slots around the repair mat.
      const toolSlot = (x: number, y: number, w: number, h: number, active: boolean, accent: string) => {
        p(x - 3, y - 3, w + 6, h + 6, '#17131E');
        p(x - 2, y - 2, w + 4, h + 4, '#2A2331');
        p(x - 1, y - 1, w + 2, 1, active ? accent : '#49404A');
        p(x, y + h + 1, w, 1, '#15111A');
      };
      toolSlot(lupaX, lupaY, 22, 20, tools.lupa, '#E29A3C');
      toolSlot(scannerX, scannerY, 24, 22, tools.scanner, '#57C8C5');
      toolSlot(limpadorX, limpadorY, 24, 20, tools.limpador, '#79883D');
      toolSlot(soldaX, soldaY, 24, 22, tools.solda, '#E29A3C');
      toolSlot(kitReparoX, kitReparoY, 24, 20, tools.kitReparo, '#57C8C5');
      toolSlot(etiquetadoraX, etiquetadoraY, 24, 22, tools.etiquetadora, '#E29A3C');
      toolSlot(embaladoraX, embaladoraY, 26, 22, tools.embaladora, '#57C8C5');

      // 11. PHYSICAL TOOLS ON COUNTER (LEFT OF MAT: Lupa, Scanner)
      // Lupa de Bancada with polished brass ring, convex cyan lens glint & turned walnut handle
      p(lupaX + 4, lupaY + 14, 18, 3, 'rgba(12, 9, 16, 0.4)');
      p(lupaX + 3, lupaY + 1, 14, 14, '#17131E');
      p(lupaX + 4, lupaY + 2, 12, 12, '#B0703C');
      p(lupaX + 5, lupaY + 3, 10, 10, '#E29A3C');
      p(lupaX + 6, lupaY + 4, 8, 8, '#1B3E42');
      p(lupaX + 7, lupaY + 5, 6, 6, '#57C8C5');
      p(lupaX + 7, lupaY + 5, 3, 2, '#D9FFFD');
      p(lupaX + 13, lupaY + 12, 10, 5, '#17131E');
      p(lupaX + 14, lupaY + 13, 8, 3, '#6E3F27');
      p(lupaX + 14, lupaY + 13, 6, 1, '#B0703C');
      p(lupaX + 20, lupaY + 13, 2, 3, '#E29A3C');

      // Recessed rubber workshop dock pad for unowned tools (with subtle stenciled slot mark)
      const drawToolDock = (dx: number, dy: number, dw: number, dh: number) => {
        p(dx, dy, dw, dh, '#462615');
        p(dx + 1, dy + 1, dw - 2, dh - 2, '#211B28');
        p(dx + 1, dy + 1, dw - 2, 1, '#15111B');
        p(dx + 2, dy + 2, 2, 2, '#73625A');
        p(dx + dw - 4, dy + 2, 2, 2, '#73625A');
        p(dx + 2, dy + dh - 4, 2, 2, '#73625A');
        p(dx + dw - 4, dy + dh - 4, 2, 2, '#73625A');
        // Subtle dashed stencil outline inside empty slot
        p(dx + 6, dy + Math.floor(dh / 2) - 1, dw - 12, 2, '#32293B');
      };

      // Scanner Diagnóstico
      if (tools.scanner) {
        p(scannerX + 3, scannerY + 19, 21, 3, 'rgba(12, 9, 16, 0.42)');
        p(scannerX + 2, scannerY + 2, 22, 18, '#17131E');
        p(scannerX + 3, scannerY + 3, 20, 16, '#49404A');
        p(scannerX + 4, scannerY + 3, 18, 2, '#75635A');
        p(scannerX + 5, scannerY + 6, 12, 8, '#0D2022');
        p(scannerX + 6, scannerY + 7, 10, 6, '#57C8C5');
        p(scannerX + 7, scannerY + 9, 8, 1, '#E8D7B6');
        p(scannerX + 7, scannerY + 11, 5, 1, '#0D2022');
        p(scannerX + 19, scannerY + 6, 2, 2, scanPulse ? '#FFB84D' : '#7CF2EE');
        p(scannerX + 19, scannerY + 10, 2, 2, '#E29A3C');
        p(scannerX + 19, scannerY + 13, 2, 3, '#231D2A');
      } else {
        drawToolDock(scannerX + 3, scannerY + 3, 20, 16);
      }

      // 12. CENTER: Large Anti-Static ESD Inspection Mat (ALWAYS free when no activeItem)
      p(matX - 3, matY - 2, matW + 6, matH + 5, 'rgba(12, 9, 16, 0.5)');
      p(matX - 2, matY - 2, matW + 4, matH + 4, '#17131E');
      p(matX - 1, matY - 1, matW + 2, matH + 2, '#352D3F');
      p(matX - 1, matY - 1, matW + 2, 1, '#564B58');
      p(matX, matY, matW, matH, '#1B1623');
      // ESD Grounding snap button + grounding cord routed cleanly to top counter lip
      p(matX + 3, counterY + 4, 1, matY - (counterY + 4) + 3, '#17131E');
      p(matX + 2, matY + 2, 3, 3, '#E29A3C');
      p(matX + 3, matY + 3, 1, 1, '#FFE39E');

      // Precision ESD coordinate grid + subtle center calibration crosshair
      for (let gx = matX + 18; gx < matX + matW; gx += 18) {
        p(gx, matY + 1, 1, matH - 2, '#251F30');
      }
      for (let gy = matY + 15; gy < matY + matH; gy += 15) {
        p(matX + 1, gy, matW - 2, 1, '#251F30');
      }
      if (visibleMatItems.length === 0) {
        const mcx = matX + Math.round(matW / 2);
        const mcy = matY + Math.round(matH / 2);
        p(mcx - 5, mcy, 11, 1, '#342B42');
        p(mcx, mcy - 4, 1, 9, '#342B42');
      }
      // Millimeter & centimeter ruler ticks along bottom front edge of mat
      for (let rx = matX + 10; rx < matX + matW - 8; rx += 6) {
        const major = (rx - matX - 10) % 18 === 0;
        p(rx, matY + matH - (major ? 4 : 2), 1, major ? 3 : 2, major ? '#64534B' : '#433A4A');
      }
      // Four amber target brackets on mat perimeter
      const hasMatItems = visibleMatItems.length > 0;
      const bracketColor = hasMatItems ? '#E29A3C' : '#9A6334';
      p(matX + 7, matY + 5, 8, 1, bracketColor);
      p(matX + 7, matY + 5, 1, 7, bracketColor);
      p(matX + matW - 15, matY + 5, 8, 1, bracketColor);
      p(matX + matW - 8, matY + 5, 1, 7, bracketColor);
      p(matX + 7, matY + matH - 7, 8, 1, bracketColor);
      p(matX + 7, matY + matH - 13, 1, 7, bracketColor);
      p(matX + matW - 15, matY + matH - 7, 8, 1, bracketColor);
      p(matX + matW - 8, matY + matH - 13, 1, 7, bracketColor);

      visibleMatItems.forEach((entry, idx) => {
        const slot = matSlots[idx] ?? matSlots[0];
        const sx = slot.cx - Math.round(slot.boxW / 2);
        const sy = slot.cy - Math.round(slot.boxH / 2);
        const isSel = entry.item.id === selectedMatItemId || (visibleMatItems.length === 1 && idx === 0);

        if (isSel) {
          p(sx, sy, slot.boxW, slot.boxH, 'rgba(226, 154, 60, 0.15)');
          ctx.strokeStyle = '#E29A3C';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx + 0.5, sy + 0.5, slot.boxW - 1, slot.boxH - 1);
          p(sx - 1, sy - 1, 6, 2, '#FFD078');
          p(sx - 1, sy - 1, 2, 6, '#FFD078');
          p(sx + slot.boxW - 5, sy - 1, 6, 2, '#FFD078');
          p(sx + slot.boxW - 1, sy - 1, 2, 6, '#FFD078');
          p(sx - 1, sy + slot.boxH - 1, 6, 2, '#FFD078');
          p(sx - 1, sy + slot.boxH - 5, 2, 6, '#FFD078');
          p(sx + slot.boxW - 5, sy + slot.boxH - 1, 6, 2, '#FFD078');
          p(sx + slot.boxW - 1, sy + slot.boxH - 5, 2, 6, '#FFD078');
        } else {
          p(sx, sy, slot.boxW, slot.boxH, 'rgba(20, 16, 27, 0.52)');
          ctx.strokeStyle = '#3B3342';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx + 0.5, sy + 0.5, slot.boxW - 1, slot.boxH - 1);
        }

        const itemY = visibleMatItems.length === 4 ? slot.cy - 3 : slot.cy;
        drawPixelItem(entry.item, slot.cx, itemY, slot.scale);

        if (isSel && scanPulse) {
          const scanY = sy + 4 + Math.floor(((Math.sin(t * 9) + 1) / 2) * (slot.boxH - 8));
          p(sx + 3, Math.max(sy + 2, scanY - 2), slot.boxW - 6, 5, 'rgba(87, 200, 197, 0.22)');
          p(sx + 3, scanY, slot.boxW - 6, 2, '#7CF2EE');
          p(sx + 5, scanY, slot.boxW - 10, 1, '#E6FFFE');
        }
      });

      // 13. PHYSICAL TOOLS ON COUNTER (RIGHT OF MAT: Limpador, Solda, Kit Reparo, Etiquetadora, Embaladora)
      // Kit de Limpeza (trigger spray bottle + folded microfiber cloth)
      p(limpadorX + 3, limpadorY + 17, 22, 3, 'rgba(12, 9, 16, 0.42)');
      p(limpadorX + 2, limpadorY + 4, 10, 14, '#17131E');
      p(limpadorX + 3, limpadorY + 5, 8, 12, '#79883D');
      p(limpadorX + 4, limpadorY + 6, 3, 10, '#B8CD6A');
      p(limpadorX + 4, limpadorY + 2, 5, 3, '#F2E5C6');
      p(limpadorX + 8, limpadorY + 2, 3, 2, '#E29A3C');
      p(limpadorX + 13, limpadorY + 8, 12, 10, '#17131E');
      p(limpadorX + 14, limpadorY + 9, 10, 8, '#C2B6C4');
      p(limpadorX + 14, limpadorY + 9, 10, 2, '#E8D7B6');
      p(limpadorX + 15, limpadorY + 13, 8, 2, '#73625A');

      // Estação / Ferro de Solda
      if (tools.solda) {
        p(soldaX + 3, soldaY + 19, 20, 3, 'rgba(12, 9, 16, 0.42)');
        p(soldaX + 2, soldaY + 8, 16, 12, '#17131E');
        p(soldaX + 3, soldaY + 9, 14, 10, '#49404A');
        p(soldaX + 3, soldaY + 9, 14, 2, '#75635A');
        p(soldaX + 5, soldaY + 12, 5, 4, '#17131E');
        p(soldaX + 6, soldaY + 13, 3, 2, '#E29A3C');
        p(soldaX + 12, soldaY + 13, 2, 2, '#9CD672');
        p(soldaX + 16, soldaY + 2, 6, 13, '#17131E');
        p(soldaX + 17, soldaY + 6, 4, 8, '#9A6334');
        p(soldaX + 18, soldaY + 3, 2, 4, '#C2B6C4');
        p(soldaX + 18, soldaY + 1, 2, 2, '#FF9B42');
      } else {
        drawToolDock(soldaX + 3, soldaY + 4, 20, 16);
      }

      // Kit de Reparo (precision steel case with cyan & amber component trays)
      if (tools.kitReparo) {
        p(kitReparoX + 3, kitReparoY + 18, 21, 3, 'rgba(12, 9, 16, 0.42)');
        p(kitReparoX + 2, kitReparoY + 3, 22, 16, '#17131E');
        p(kitReparoX + 3, kitReparoY + 4, 20, 14, '#49404A');
        p(kitReparoX + 3, kitReparoY + 4, 20, 2, '#75635A');
        p(kitReparoX + 5, kitReparoY + 7, 7, 8, '#17131E');
        p(kitReparoX + 6, kitReparoY + 8, 5, 6, '#57C8C5');
        p(kitReparoX + 13, kitReparoY + 7, 8, 8, '#17131E');
        p(kitReparoX + 14, kitReparoY + 8, 6, 6, '#E29A3C');
        p(kitReparoX + 10, kitReparoY + 3, 6, 1, '#E29A3C');
      } else {
        drawToolDock(kitReparoX + 3, kitReparoY + 4, 20, 14);
      }

      // Etiquetadora Mecânica (copper label gun + emerging cream label tape)
      if (tools.etiquetadora) {
        p(etiquetadoraX + 3, etiquetadoraY + 17, 20, 3, 'rgba(12, 9, 16, 0.42)');
        p(etiquetadoraX + 2, etiquetadoraY + 4, 20, 14, '#17131E');
        p(etiquetadoraX + 3, etiquetadoraY + 5, 17, 12, '#74432A');
        p(etiquetadoraX + 3, etiquetadoraY + 5, 17, 2, '#B0703C');
        p(etiquetadoraX + 6, etiquetadoraY + 8, 6, 5, '#E29A3C');
        p(etiquetadoraX + 7, etiquetadoraY + 9, 4, 3, '#27212D');
        p(etiquetadoraX + 17, etiquetadoraY + 8, 7, 5, '#17131E');
        p(etiquetadoraX + 18, etiquetadoraY + 9, 5, 3, '#F2E5C6');
        p(etiquetadoraX + 19, etiquetadoraY + 10, 2, 1, '#B83B35');
      } else {
        drawToolDock(etiquetadoraX + 3, etiquetadoraY + 5, 19, 13);
      }

      // Embaladora Térmica (film dispenser + cyan cutter bar)
      if (tools.embaladora) {
        p(embaladoraX + 3, embaladoraY + 19, 21, 3, 'rgba(12, 9, 16, 0.42)');
        p(embaladoraX + 2, embaladoraY + 4, 22, 16, '#17131E');
        p(embaladoraX + 3, embaladoraY + 5, 20, 14, '#8A5229');
        p(embaladoraX + 3, embaladoraY + 5, 20, 2, '#C28249');
        p(embaladoraX + 7, embaladoraY + 6, 12, 11, '#F2E5C6');
        p(embaladoraX + 8, embaladoraY + 7, 10, 3, '#C6FAF8');
        p(embaladoraX + 4, embaladoraY + 11, 18, 2, '#57C8C5');
      } else {
        drawToolDock(embaladoraX + 3, embaladoraY + 5, 20, 14);
      }

      // Compact brass counter bell & glass screw jar on far-right edge (non-obstructive)
      if (W - (clipboardX + 44) > 22) {
        const bellX = clipboardX + 44;
        p(bellX, counterY + 11, 16, 11, '#17131E');
        p(bellX + 1, counterY + 18, 14, 3, '#49404A');
        p(bellX + 2, counterY + 13, 12, 5, '#B0703C');
        p(bellX + 4, counterY + 14, 5, 2, '#FFE39E');
        p(bellX + 7, counterY + 10, 2, 2, '#F2E5C6');

        p(bellX + 2, counterY + 29, 14, 19, '#17131E');
        p(bellX + 3, counterY + 30, 12, 3, '#73625A');
        p(bellX + 4, counterY + 33, 10, 13, '#262030');
        p(bellX + 5, counterY + 34, 2, 9, 'rgba(232, 215, 182, 0.2)');
        p(bellX + 5, counterY + 39, 8, 6, '#49404A');
        p(bellX + 6, counterY + 40, 2, 2, '#C2B6C4');
        p(bellX + 10, counterY + 41, 2, 2, '#E29A3C');
      }

      // 14. INTERACTIVE OBJECT: Prancheta Física ("TAREFAS DO DIA") + shop pencil
      p(clipboardX + 2, clipboardY + 46, 38, 3, 'rgba(12, 9, 16, 0.45)');
      p(clipboardX, clipboardY, 40, 48, '#17131E');
      p(clipboardX + 2, clipboardY + 2, 36, 44, '#6E4730');
      p(clipboardX + 2, clipboardY + 2, 36, 1, '#B0703C');
      p(clipboardX + 4, clipboardY + 5, 32, 38, '#EFE0C0');
      p(clipboardX + 4, clipboardY + 41, 32, 2, '#D5C29D');
      // Brushed steel spring clip at top
      p(clipboardX + 12, clipboardY + 1, 16, 6, '#49404A');
      p(clipboardX + 14, clipboardY + 2, 12, 3, '#C2B6C4');
      // Header bar ("TAREFAS DO DIA")
      p(clipboardX + 7, clipboardY + 9, 26, 3, '#231D2A');
      const rowSlots = Math.min(5, tasksTotal);
      for (let r = 0; r < rowSlots; r++) {
        const ry = clipboardY + 15 + r * 5;
        const done = r < tasksCompleted;
        p(clipboardX + 7, ry, 4, 3, done ? '#79883D' : '#B84A44');
        p(clipboardX + 13, ry + 1, 18, 2, done ? '#73625A' : '#49404A');
      }
      // Yellow workshop carpenter pencil beside clipboard
      p(clipboardX + 38, clipboardY + 14, 3, 23, '#17131E');
      p(clipboardX + 39, clipboardY + 15, 1, 2, '#D97B84');
      p(clipboardX + 39, clipboardY + 17, 1, 16, '#E29A3C');
      p(clipboardX + 39, clipboardY + 33, 1, 3, '#F2E5C6');
      if (panelFocus === 'tasks' || taskPulse) {
        ctx.strokeStyle = taskPulse ? '#B8CD6A' : '#E29A3C';
        ctx.lineWidth = 1;
        ctx.strokeRect(clipboardX - 1.5, clipboardY - 1.5, 43, 51);
      }

      // 14b. TACTILE WORKSHOP JUICE: Tool Sweeps & Pixel Particles (Solda, Limpeza, Lupa, Lacre, Café)
      if (fxSweepsRef.current.length > 0) {
        fxSweepsRef.current = fxSweepsRef.current.filter((sw) => {
          const age = t - sw.born;
          if (age < 0 || age > sw.life) return false;
          const prog = age / sw.life;
          const left = sw.cx - Math.round(sw.w / 2);
          const top = sw.cy - Math.round(sw.h / 2);
          if (sw.kind === 'lupa') {
            const sweepX = left + 4 + Math.round(prog * (sw.w - 10));
            p(sweepX, top + 3, 3, sw.h - 6, 'rgba(255, 227, 158, 0.45)');
            ctx.strokeStyle = '#FFD078';
            ctx.lineWidth = 1;
            ctx.strokeRect(left - 1.5, top - 1.5, sw.w + 3, sw.h + 3);
          } else if (sw.kind === 'wrap') {
            const bandX = left + 2 + Math.round(prog * (sw.w - 8));
            p(bandX, top + 2, 5, sw.h - 4, 'rgba(198, 250, 248, 0.5)');
            p(bandX + 2, top + 2, 2, sw.h - 4, 'rgba(255, 255, 255, 0.72)');
          } else if (sw.kind === 'solder') {
            const flashAlpha = (1 - prog) * 0.35;
            p(left + 4, top + 4, sw.w - 8, sw.h - 8, `rgba(255, 210, 120, ${flashAlpha.toFixed(2)})`);
          } else if (sw.kind === 'stamp') {
            p(sw.cx + 8, top + 2, 12, 9, `rgba(242, 229, 198, ${(1 - prog) * 0.75})`);
          }
          return true;
        });
      }

      if (fxParticlesRef.current.length > 0) {
        fxParticlesRef.current = fxParticlesRef.current.filter((pt) => {
          const age = t - pt.born;
          if (age < 0) return true;
          if (age > pt.life) return false;
          const px = pt.x + pt.vx * age;
          const py = pt.y + pt.vy * age + 0.5 * pt.gravity * age * age;
          if (pt.kind === 'glint') {
            p(px - 1, py, 3, 1, '#FFF7DE');
            p(px, py - 1, 1, 3, '#FFF7DE');
          } else {
            p(px, py, pt.size, pt.size, pt.color);
          }
          return true;
        });
      }

      // Camada atmosférica do subsolo: bordas fechadas, centro legível e profundidade.
      ctx.save();
      const depth = ctx.createRadialGradient(cx, wallTop + Math.round((counterY - wallTop) * 0.52), 42, cx, wallTop + Math.round((counterY - wallTop) * 0.52), Math.max(W, H) * 0.7);
      depth.addColorStop(0, 'rgba(5, 7, 15, 0)');
      depth.addColorStop(0.58, 'rgba(5, 7, 15, 0.08)');
      depth.addColorStop(1, 'rgba(5, 7, 15, 0.42)');
      ctx.fillStyle = depth;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(5, 7, 15, 0.18)';
      ctx.fillRect(0, wallTop + 20, W, 5);
      ctx.fillRect(0, counterY - 3, W, 3);
      ctx.restore();

      // 15. Hover Highlight only on pixel canvas (text tooltip rendered crisp in HiDPI DOM overlay)
      if (power === 'apagao') {
        p(0, 0, W, H, 'rgba(5, 7, 15, 0.58)');
      } else if (power === 'falha' && Math.sin(t * 5.7) > 0.86) {
        p(0, 0, W, H, 'rgba(5, 7, 15, 0.28)');
      }
      const activeHover = hoveredRef.current;
      if (activeHover) {
        const hz = entitiesRef.current.find((h) => h.id === activeHover);
        if (hz) {
          ctx.strokeStyle = hz.color;
          ctx.lineWidth = 1;
          ctx.strokeRect(hz.x + 0.5, hz.y + 0.5, hz.w - 1, hz.h - 1);
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    layout,
    power,
    certificates,
    shopName,
    shopOpen,
    radioOn,
    radioNews,
    mode,
    panelFocus,
    tools,
    vitrineItems,
    visibleMatItems,
    matSlots,
    selectedMatItemId,
    client,
    stockCount,
    partsCount,
    suppliesCount,
    pendingTrayCount,
    coffeeSipsLeft,
    tasksCompleted,
    tasksTotal,
    scanPulse,
    taskPulse,
    labels,
  ]);

  const hoveredEntity = hovered ? entitiesRef.current.find((h) => h.id === hovered) ?? null : null;
  const hoverText = hoveredEntity
    ? hoveredEntity.sublabel
      ? `${hoveredEntity.label} · ${hoveredEntity.sublabel}`
      : hoveredEntity.label
    : null;

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        background: '#17131E',
      }}
    >
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(null)}
        onClick={handleClick}
        style={{
          width: '100%',
          height: '100%',
          imageRendering: 'pixelated',
          display: 'block',
          cursor: hovered ? 'pointer' : 'default',
        }}
      />

      <ShopFrames layout={layout} certificates={certificates} off={power === 'apagao'} />

      {/* Crisp HiDPI Native-Resolution Text Overlay (never blurred by pixel-art upscaling) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {/* Shop Painted Metal Sign Text */}
        {(() => {
          const signW = Math.min(208, layout.vitW + 8);
          const signX = layout.cx - Math.round(signW / 2);
          const cleanSign = shopName.trim().slice(0, 30).toUpperCase();
          return (
            <div
              style={{
                position: 'absolute',
                left: `${(signX / layout.W) * 100}%`,
                top: `${((layout.wallTop + 23) / layout.H) * 100}%`,
                width: `${(signW / layout.W) * 100}%`,
                height: `${(19 / layout.H) * 100}%`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: '"Pixelify Sans", monospace',
                fontSize: cleanSign.length > 20 ? 'clamp(10px, 1.08vw, 14px)' : 'clamp(12px, 1.32vw, 17px)',
                fontWeight: 700,
                letterSpacing: '0.05em',
                color: '#F2E5C6',
                textShadow: '0 1px 0 #17131E, 0 0 8px rgba(226, 154, 60, 0.25)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                padding: '0 8px',
              }}
            >
              {cleanSign}
            </div>
          );
        })()}

        {/* Armário Plaque ("PEÇAS & ESTOQUE") */}
        <div
          style={{
            position: 'absolute',
            left: `${(layout.cx / layout.W) * 100}%`,
            top: `${((layout.shelfY - 5.5) / layout.H) * 100}%`,
            transform: 'translateX(-50%)',
            minWidth: `${(90 / layout.W) * 100}%`,
            padding: '1px 7px',
            background: '#231D2B',
            border: `1px solid ${panelFocus === 'armario' ? '#E29A3C' : '#64534B'}`,
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 'clamp(8px, 0.72vw, 10px)',
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: '#E8D7B6',
            textShadow: '0 1px 0 #17131E',
            whiteSpace: 'nowrap',
            boxShadow: '0 1px 0 rgba(0,0,0,0.65)',
          }}
        >
          {labels.armario}
        </div>

        {/* Vitrine Plaque ("VITRINE") — hidden when a client stands right in front of the vitrine */}
        {!(client && mode === 'balcao') && (
          <div
            style={{
              position: 'absolute',
              left: `${(layout.cx / layout.W) * 100}%`,
              top: `${((layout.vitY + 28) / layout.H) * 100}%`,
              transform: 'translateX(-50%)',
              minWidth: `${(52 / layout.W) * 100}%`,
              padding: '1px 8px',
              background: '#231D2B',
              border: `1px solid ${mode === 'vitrine' ? '#57C8C5' : '#49404A'}`,
              borderRadius: '2px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 'clamp(8px, 0.72vw, 10px)',
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: '#57C8C5',
              textShadow: '0 1px 0 #17131E',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 0 rgba(0,0,0,0.65)',
            }}
          >
            {labels.vitrine}
          </div>
        )}

        {/* Button to Expand Mat View when customer brings multiple objects */}
        {client && client.items.length > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExpandMat?.();
            }}
            style={{
              position: 'absolute',
              left: `${(layout.cx / layout.W) * 100}%`,
              top: `${((layout.matY - 2) / layout.H) * 100}%`,
              transform: 'translate(-50%, -100%)',
              zIndex: 35,
              background: 'linear-gradient(180deg, #2E2218 0%, #1A1310 100%)',
              border: '2px solid #E29A3C',
              color: '#FFD078',
              fontFamily: '"Pixelify Sans", monospace',
              fontSize: 'clamp(8px, 0.72vw, 10px)',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '3px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              boxShadow: '0 2px 8px rgba(0,0,0,0.8), 0 0 10px rgba(226, 154, 60, 0.35)',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
            title="Expandir visão da mesa com todos os objetos do lote"
          >
            <span style={{ fontSize: 11, color: '#57C8C5' }}>⤢</span>
            <span>EXPANDIR MESA ({client.items.length} ITENS)</span>
          </button>
        )}

        {/* Bancada de Oficina Plaque ("BANCADA · OFICINA") */}
        <div
          style={{
            position: 'absolute',
            left: `${((layout.benchX + 4) / layout.W) * 100}%`,
            top: `${((layout.benchY - 5.5) / layout.H) * 100}%`,
            padding: '1px 7px',
            background: '#231D2B',
            border: `1px solid ${mode === 'bancada' ? '#E29A3C' : '#9A6334'}`,
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 'clamp(8px, 0.72vw, 10px)',
            fontWeight: 700,
            letterSpacing: '0.05em',
            color: '#E29A3C',
            textShadow: '0 1px 0 #17131E',
            whiteSpace: 'nowrap',
            boxShadow: '0 1px 0 rgba(0,0,0,0.65)',
          }}
        >
          {labels.bancadaSign}
        </div>

        {/* Hanging Clickable Door Sign ("ABERTA" / "FECHADO") */}
        <div
          style={{
            position: 'absolute',
            left: `${((layout.doorSignX + layout.doorSignW / 2) / layout.W) * 100}%`,
            top: `${((layout.doorSignY + layout.doorSignH / 2) / layout.H) * 100}%`,
            transform: 'translate(-50%, -50%)',
            minWidth: `${(layout.doorSignW / layout.W) * 100}%`,
            padding: '2px 7px',
            background: shopOpen ? '#1F2918' : '#2C181B',
            border: `1px solid ${shopOpen ? '#79883D' : '#A84742'}`,
            borderRadius: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 'clamp(9px, 0.78vw, 11px)',
            fontWeight: 800,
            letterSpacing: '0.08em',
            color: shopOpen ? '#B8CD6A' : '#E57C76',
            textShadow: '0 1px 0 #17131E',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 0 rgba(0,0,0,0.75)',
          }}
        >
          {shopOpen ? labels.doorOpen : labels.doorClosed}
        </div>

        {/* Crisp Radio Status Micro-Badge */}
        <div
          style={{
            position: 'absolute',
            left: `${Math.max(1.5, (layout.radioX / layout.W) * 100)}%`,
            top: `${((layout.radioY + layout.radioH + 1) / layout.H) * 100}%`,
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: radioOn ? '#57C8C5' : '#A99AA8',
            background: 'rgba(23, 19, 30, 0.92)',
            border: `1px solid ${radioOn ? '#79883D' : '#49404A'}`,
            padding: '1px 5px',
            borderRadius: '2px',
            whiteSpace: 'nowrap',
          }}
        >
          {radioOn ? labels.radioOnTag : labels.radioOffTag}
        </div>

        {/* Diegetic Radio News Flash Bubble (when random news airs) */}
        {radioOn && radioNews && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.max(1.5, (layout.radioX / layout.W) * 100)}%`,
              bottom: `${Math.min(72, ((layout.H - layout.radioY + 10) / layout.H) * 100)}%`,
              maxWidth: '280px',
              background: 'rgba(23, 19, 30, 0.95)',
              border: '1px solid #E29A3C',
              borderRadius: '3px',
              padding: '6px 9px',
              boxShadow: '0 3px 0 rgba(0, 0, 0, 0.72)',
              fontFamily: '"JetBrains Mono", monospace',
              color: '#E8D7B6',
            }}
          >
            <div
              style={{
                fontSize: '9px',
                fontWeight: 700,
                letterSpacing: '0.07em',
                color: '#E29A3C',
                marginBottom: '2px',
              }}
            >
              {labels.radioStation} · {labels.radioNewsPrefix}
            </div>
            <div style={{ fontSize: '11px', lineHeight: 1.35, color: '#E8D7B6' }}>
              {radioNews}
            </div>
          </div>
        )}

        {/* Crisp Reception Tray Micro-Badge */}
        <div
          style={{
            position: 'absolute',
            left: `${Math.max(1.5, (layout.trayX / layout.W) * 100)}%`,
            top: `${((layout.trayY + 29) / layout.H) * 100}%`,
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: pendingTrayCount > 0 ? '#E29A3C' : '#A99AA8',
            background: 'rgba(23, 19, 30, 0.92)',
            border: '1px solid #49404A',
            padding: '1px 5px',
            borderRadius: '2px',
            whiteSpace: 'nowrap',
          }}
        >
          RECEPÇÃO{pendingTrayCount > 0 ? ` (${pendingTrayCount})` : ''}
        </div>

        {/* Crisp Clipboard Title Tag */}
        <div
          style={{
            position: 'absolute',
            right: `${Math.max(1.5, ((layout.W - (layout.clipboardX + 40)) / layout.W) * 100)}%`,
            top: `${((layout.clipboardY + 49) / layout.H) * 100}%`,
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.03em',
            color: '#E8D7B6',
            background: 'rgba(23, 19, 30, 0.92)',
            border: `1px solid ${tasksCompleted === tasksTotal ? '#79883D' : '#9A6334'}`,
            padding: '1px 5px',
            borderRadius: '2px',
            whiteSpace: 'nowrap',
          }}
        >
          TAREFAS {tasksCompleted}/{tasksTotal}
        </div>

        {/* Crisp Mat Slot Badges (index + price, selected item in destaque) */}
        {visibleMatItems.map((entry, idx) => {
          const slot = matSlots[idx] ?? matSlots[0];
          const isSel =
            entry.item.id === selectedMatItemId || (visibleMatItems.length === 1 && idx === 0);
          const showTag = visibleMatItems.length > 1 || entry.price !== undefined;
          if (!showTag) return null;
          const isGrid4 = visibleMatItems.length === 4;
          const tagY = isGrid4
            ? ((slot.cy + slot.boxH / 2 - 1) / layout.H) * 100
            : ((slot.cy + slot.boxH / 2 + 2) / layout.H) * 100;
          return (
            <div
              key={entry.item.id}
              style={{
                position: 'absolute',
                left: `${(slot.cx / layout.W) * 100}%`,
                top: `${tagY}%`,
                transform: isGrid4 ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: isGrid4 ? '8px' : '9px',
                fontWeight: 700,
                lineHeight: 1.15,
                padding: '1px 4px',
                borderRadius: '2px',
                whiteSpace: 'nowrap',
                color: isSel ? '#17131E' : '#E8D7B6',
                background: isSel ? '#E29A3C' : 'rgba(23, 19, 30, 0.92)',
                border: `1px solid ${isSel ? '#E29A3C' : '#49404A'}`,
                boxShadow: '0 1px 0 rgba(0, 0, 0, 0.65)',
              }}
            >
              #{idx + 1}
              {entry.price !== undefined ? ` · Cr$ ${entry.price}` : ''}
            </div>
          );
        })}

        {/* Crisp Hover Tooltip */}
        {hoveredEntity && hoverText && (
          <div
            style={{
              position: 'absolute',
              left: `${Math.max(8, Math.min(92, ((hoveredEntity.x + hoveredEntity.w / 2) / layout.W) * 100))}%`,
              top: `${Math.max(6, (hoveredEntity.y / layout.H) * 100 - 1.2)}%`,
              transform: 'translate(-50%, -100%)',
              background: '#17131E',
              color: '#E8D7B6',
              border: `1px solid ${hoveredEntity.color}`,
              borderRadius: '2px',
              padding: '3px 8px',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.03em',
              whiteSpace: 'nowrap',
              boxShadow: '0 2px 0 rgba(0, 0, 0, 0.65)',
            }}
          >
            {hoverText}
          </div>
        )}
      </div>
    </div>
  );
};
