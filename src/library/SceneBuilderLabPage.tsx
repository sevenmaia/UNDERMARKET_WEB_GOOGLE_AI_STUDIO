import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  Copy,
  Download,
  Eye,
  EyeOff,
  FolderOpen,
  ImagePlus,
  Layers,
  Lock,
  MapPin,
  MousePointer,
  Play,
  Plus,
  Route,
  Save,
  Square,
  Trash2,
  Undo2,
  Unlock,
  Upload,
} from 'lucide-react';
import { drawUnifiedCharacter, type CharacterPose } from '../engine/unifiedCharacter';
import {
  LIBRARY_CHARACTERS,
  LIBRARY_ENV_ASSETS,
  LIBRARY_FACADES,
  LIBRARY_STREET_PROPS,
  SALAS_INDEPENDENTES,
  type GalleryAssetEntry,
} from './libraryCatalog';
import {
  clampNum,
  createBlankTemplate,
  createStreetParallaxTemplate,
  createTopDownTemplate,
  DEFAULT_PLANE_PARALLAX,
  deleteProjectFromStorage,
  findSnapYOnWalkLines,
  loadSavedProjects,
  MODE_LABELS,
  parseImportedProjectJson,
  PLANE_LABELS,
  PLANE_ORDER,
  resolveSideScrollStep,
  resolveTopDownMove,
  saveProjectToStorage,
  uid,
  type BuilderTool,
  type LayerPlane,
  type SceneBuilderMode,
  type SceneLayerItem,
  type SceneProjectData,
} from './sceneBuilderTypes';

type RightTab = 'layers' | 'guides' | 'saved';
type AcervoCat = 'fundos' | 'fachadas' | 'rua' | 'box07';

interface DragState {
  kind: 'move_layer' | 'resize_layer' | 'draw_walk_line' | 'draw_walk_area' | 'draw_block';
  layerId?: string;
  startScreenX: number;
  startScreenY: number;
  startWorldX: number;
  startWorldY: number;
  curWorldX: number;
  curWorldY: number;
  origX?: number;
  origY?: number;
  origH?: number;
  snapshotBefore?: SceneProjectData;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export const SceneBuilderLabPage: React.FC = () => {
  const [project, setProject] = useState<SceneProjectData>(() => createStreetParallaxTemplate());
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(() => null);
  const [tool, setTool] = useState<BuilderTool>('select');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [rightTab, setRightTab] = useState<RightTab>('layers');
  const [showAcervo, setShowAcervo] = useState<boolean>(false);
  const [acervoCat, setAcervoCat] = useState<AcervoCat>('fundos');
  const [savedProjects, setSavedProjects] = useState<SceneProjectData[]>(() => loadSavedProjects());
  const [cameraX, setCameraX] = useState<number>(0);
  const [dragHover, setDragHover] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>(
    'Arraste imagens do GPT para o palco ou use a barra lateral. Pressione [Tab] para testar o personagem!',
  );
  const [, setImgLoadTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const undoStackRef = useRef<SceneProjectData[]>([]);
  const dragRef = useRef<DragState | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const cameraXRef = useRef<number>(0);
  cameraXRef.current = cameraX;

  const isTopDown = project.mode === 'interior_topdown';
  const viewW = isTopDown ? 800 : 960;
  const viewH = isTopDown ? 600 : 540;

  const playerRuntimeRef = useRef<{
    x: number;
    y: number;
    facing: 1 | -1;
    pose: CharacterPose;
    frameAccum: number;
    blockedPing: number;
  }>({
    x: project.spawn.x,
    y: project.spawn.y,
    facing: 1,
    pose: isTopDown ? 'front_idle' : 'side_idle',
    frameAccum: 0,
    blockedPing: 0,
  });

  // Mantém uma camada inicial selecionada quando carrega um template
  useEffect(() => {
    if (!selectedLayerId && project.layers.length > 0) {
      setSelectedLayerId(project.layers[0].id);
    }
  }, [project.layers, selectedLayerId]);

  const selectedLayer = useMemo(
    () => project.layers.find((l) => l.id === selectedLayerId) ?? null,
    [project.layers, selectedLayerId],
  );

  const selectedChar = useMemo(
    () =>
      LIBRARY_CHARACTERS.find((c) => c.id === project.characterId) ?? LIBRARY_CHARACTERS[0],
    [project.characterId],
  );

  const acervoItems = useMemo<GalleryAssetEntry[]>(() => {
    if (acervoCat === 'fundos') {
      return [
        ...SALAS_INDEPENDENTES,
        ...LIBRARY_FACADES.filter((f) => f.subgroup.includes('Fundos')),
        ...LIBRARY_ENV_ASSETS.filter((e) => e.subgroup.includes('Fundos')),
      ];
    }
    if (acervoCat === 'fachadas') {
      return LIBRARY_FACADES.filter((f) => !f.subgroup.includes('Fundos'));
    }
    if (acervoCat === 'rua') {
      return LIBRARY_STREET_PROPS;
    }
    return LIBRARY_ENV_ASSETS.filter((e) => e.subgroup.startsWith('Box 07'));
  }, [acervoCat]);

  const commitProject = useCallback(
    (updater: (prev: SceneProjectData) => SceneProjectData, pushUndo = true) => {
      setProject((prev) => {
        if (pushUndo) {
          undoStackRef.current = [...undoStackRef.current.slice(-24), prev];
        }
        return updater(prev);
      });
    },
    [],
  );

  const handleUndo = useCallback(() => {
    const stack = undoStackRef.current;
    if (stack.length === 0) {
      setStatusMsg('Nada para desfazer.');
      return;
    }
    const previous = stack[stack.length - 1];
    undoStackRef.current = stack.slice(0, -1);
    setProject(previous);
    setStatusMsg('Ação anterior desfeita.');
  }, []);

  const getCachedImage = useCallback((src: string): HTMLImageElement | null => {
    const cache = imageCacheRef.current;
    let img = cache.get(src);
    if (!img) {
      img = new Image();
      img.onload = () => setImgLoadTick((t) => t + 1);
      img.src = src;
      cache.set(src, img);
    }
    return img.complete && img.naturalWidth > 0 ? img : null;
  }, []);

  const getDrawSize = useCallback(
    (layer: SceneLayerItem): { drawW: number; drawH: number; img: HTMLImageElement | null } => {
      const img = getCachedImage(layer.src);
      if (!img) {
        return { drawW: Math.round(layer.height * 1.4), drawH: layer.height, img: null };
      }
      const drawW = Math.max(8, Math.round(layer.height * (img.naturalWidth / img.naturalHeight)));
      return { drawW, drawH: layer.height, img };
    },
    [getCachedImage],
  );

  const getLayerScreenX = useCallback(
    (
      layer: SceneLayerItem,
      camX: number,
      playerX: number,
      mode: SceneBuilderMode,
      worldW: number,
      tdStrength: number,
    ): number => {
      if (mode === 'interior_topdown') {
        const normOffset = worldW > 0 ? (playerX - worldW / 2) / (worldW / 2) : 0;
        return layer.x - normOffset * tdStrength * (layer.parallaxX - 1);
      }
      return layer.x - camX * layer.parallaxX;
    },
    [],
  );

  // Importa imagem externa (arquivo GPT do PC) ou asset do acervo UNDERMARKET
  const addImageLayer = useCallback(
    (src: string, rawName: string, hintBg = false) => {
      const probe = new Image();
      probe.onload = () => {
        const nw = probe.naturalWidth || 320;
        const nh = probe.naturalHeight || 240;
        const looksLikeBackdrop = hintBg || (nw / nh >= 1.35 && nh >= 260);
        const curMode = snapshotRef.current.project.mode;
        const curCam = snapshotRef.current.cameraX;
        const curViewW = curMode === 'interior_topdown' ? 800 : 960;
        const curViewH = curMode === 'interior_topdown' ? 600 : 540;

        const targetPlane: LayerPlane = looksLikeBackdrop ? 'bg_far' : 'world';
        const targetH = looksLikeBackdrop
          ? curMode === 'interior_topdown'
            ? curViewH
            : 460
          : clampNum(Math.round(nh * 0.42), 90, 320);

        const spawnX = looksLikeBackdrop
          ? Math.round(curCam)
          : Math.round(curCam + curViewW * 0.42);
        const spawnY = looksLikeBackdrop
          ? 0
          : curMode === 'interior_topdown'
            ? 240
            : Math.max(40, 468 - targetH);

        const newLayer: SceneLayerItem = {
          id: uid('lyr'),
          name: rawName.replace(/\.[a-z0-9]+$/i, '').slice(0, 46) || 'Camada GPT',
          src,
          plane: targetPlane,
          x: spawnX,
          y: spawnY,
          height: targetH,
          parallaxX: DEFAULT_PLANE_PARALLAX[targetPlane],
          tileX: looksLikeBackdrop && curMode === 'street_parallax',
          flipX: false,
          opacity: 1,
          visible: true,
          locked: false,
          ySortOffset: 0,
        };

        commitProject((prev) => ({
          ...prev,
          layers: [...prev.layers, newLayer],
        }));
        setSelectedLayerId(newLayer.id);
        setRightTab('layers');
        setTool('select');
        setIsPlaying(false);
        setStatusMsg(`Camada "${newLayer.name}" adicionada (${nw}×${nh}px).`);
      };
      probe.src = src;
    },
    [commitProject],
  );

  const handleFilesUpload = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            addImageLayer(reader.result, file.name);
          }
        };
        reader.readAsDataURL(file);
      });
    },
    [addImageLayer],
  );

  const togglePlayMode = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (next) {
        const snapY =
          project.mode === 'interior_topdown'
            ? project.spawn.y
            : findSnapYOnWalkLines(project.spawn.x, project.spawn.y, project.walkLines);
        playerRuntimeRef.current = {
          x: project.spawn.x,
          y: snapY,
          facing: 1,
          pose: project.mode === 'interior_topdown' ? 'front_idle' : 'side_idle',
          frameAccum: 0,
          blockedPing: 0,
        };
        setStatusMsg('Testando ao vivo! Use WASD / Setas (+ Shift para correr). Pressione [Tab] para voltar a editar.');
      } else {
        setStatusMsg('Modo Edição ativo.');
      }
      return next;
    });
  }, [project.mode, project.spawn, project.walkLines]);

  const switchMode = useCallback(
    (nextMode: SceneBuilderMode) => {
      commitProject((prev) => {
        const nextTopDown = nextMode === 'interior_topdown';
        const nextW =
          nextMode === 'street_parallax' ? Math.max(prev.worldWidth, 2200) : nextMode === 'interior_parallax' ? 1280 : 800;
        const nextH = nextTopDown ? 600 : 540;
        return {
          ...prev,
          mode: nextMode,
          worldWidth: nextW,
          worldHeight: nextH,
          topdownParallaxStrength: nextTopDown ? prev.topdownParallaxStrength || 14 : 0,
          characterScale: nextTopDown ? 2.15 : 2.0,
          walkLines:
            !nextTopDown && prev.walkLines.length === 0
              ? [{ id: uid('wk'), label: 'Linha de Piso 1', x1: 40, y1: 468, x2: nextW - 40, y2: 468 }]
              : prev.walkLines,
          walkAreas:
            nextTopDown && prev.walkAreas.length === 0
              ? [{ id: uid('wa'), label: 'Área Caminhável 1', x: 96, y: 210, w: 608, h: 310 }]
              : prev.walkAreas,
        };
      });
      setCameraX(0);
      setIsPlaying(false);
      setStatusMsg(`Modo alterado para ${MODE_LABELS[nextMode]}. Suas camadas foram mantidas.`);
    },
    [commitProject],
  );

  const loadTemplateProject = useCallback((tpl: SceneProjectData) => {
    undoStackRef.current = [];
    setProject(tpl);
    setSelectedLayerId(tpl.layers[0]?.id ?? null);
    setCameraX(0);
    setIsPlaying(false);
    playerRuntimeRef.current = {
      x: tpl.spawn.x,
      y: tpl.spawn.y,
      facing: 1,
      pose: tpl.mode === 'interior_topdown' ? 'front_idle' : 'side_idle',
      frameAccum: 0,
      blockedPing: 0,
    };
    setStatusMsg(`Carregado: "${tpl.name}".`);
  }, []);

  const handleSaveLocal = useCallback(() => {
    const res = saveProjectToStorage(project);
    setSavedProjects(res.list);
    if (res.ok) {
      setStatusMsg(`Cena "${project.name}" salva no navegador!`);
    } else {
      setStatusMsg(res.error ?? 'Erro ao salvar no navegador.');
    }
  }, [project]);

  const handleExportJson = useCallback(() => {
    const payload = JSON.stringify({ ...project, updatedAt: new Date().toISOString() }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'cena_undermarket'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Projeto exportado em JSON!');
  }, [project]);

  const handleImportJsonFile = useCallback((files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const parsed = parseImportedProjectJson(reader.result);
      if (!parsed) {
        setStatusMsg('Arquivo JSON inválido ou incompatível com o Montador de Cenas.');
        return;
      }
      loadTemplateProject(parsed);
      setStatusMsg(`Projeto "${parsed.name}" importado com sucesso!`);
    };
    reader.readAsText(file);
  }, [loadTemplateProject]);

  // Snapshot para o loop RAF e callbacks
  const snapshotRef = useRef({
    project,
    selectedLayerId,
    tool,
    isPlaying,
    showGuides,
    cameraX,
    selectedChar,
    viewW,
    viewH,
  });
  snapshotRef.current = {
    project,
    selectedLayerId,
    tool,
    isPlaying,
    showGuides,
    cameraX,
    selectedChar,
    viewW,
    viewH,
  };

  // Atalhos de teclado
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      keysRef.current[e.code] = true;

      if (e.code === 'Tab') {
        e.preventDefault();
        togglePlayMode();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (!snapshotRef.current.isPlaying && !e.repeat) {
        if (e.code === 'KeyV') setTool('select');
        else if (e.code === 'KeyG') setTool('walk_line');
        else if (e.code === 'KeyB') setTool('block_zone');
        else if (e.code === 'KeyP') setTool('spawn');
        else if (e.code === 'Delete' || e.code === 'Backspace') {
          const sel = snapshotRef.current.selectedLayerId;
          if (sel) {
            commitProject((prev) => ({
              ...prev,
              layers: prev.layers.filter((l) => l.id !== sel),
            }));
            setSelectedLayerId(null);
            setStatusMsg('Camada selecionada removida.');
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [commitProject, handleUndo, togglePlayMode]);

  // Loop principal 2D (Física no modo Jogar + Renderização em Tempo Real)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const drawLayerSingle = (
      ctx: CanvasRenderingContext2D,
      layer: SceneLayerItem,
      sx: number,
      sy: number,
      drawW: number,
      drawH: number,
      img: HTMLImageElement | null,
    ) => {
      ctx.save();
      ctx.globalAlpha = clampNum(layer.opacity, 0.05, 1);
      if (img) {
        if (layer.flipX) {
          ctx.translate(sx + drawW, sy);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, drawW, drawH);
        } else {
          ctx.drawImage(img, Math.round(sx), Math.round(sy), drawW, drawH);
        }
      } else {
        ctx.fillStyle = 'rgba(87, 200, 197, 0.16)';
        ctx.fillRect(Math.round(sx), Math.round(sy), drawW, drawH);
        ctx.strokeStyle = 'rgba(87, 200, 197, 0.5)';
        ctx.strokeRect(Math.round(sx), Math.round(sy), drawW, drawH);
      }
      ctx.restore();
    };

    const drawSceneLayer = (
      ctx: CanvasRenderingContext2D,
      layer: SceneLayerItem,
      camX: number,
      playerX: number,
      proj: SceneProjectData,
      vW: number,
    ) => {
      const { drawW, drawH, img } = getDrawSize(layer);
      const baseScreenX = getLayerScreenX(
        layer,
        camX,
        playerX,
        proj.mode,
        proj.worldWidth,
        proj.topdownParallaxStrength,
      );

      if (layer.tileX && proj.mode !== 'interior_topdown' && drawW > 8) {
        let startX = ((baseScreenX % drawW) + drawW) % drawW;
        if (startX > 0) startX -= drawW;
        for (let tx = startX; tx < vW; tx += drawW) {
          drawLayerSingle(ctx, layer, tx, layer.y, drawW, drawH, img);
        }
      } else {
        drawLayerSingle(ctx, layer, baseScreenX, layer.y, drawW, drawH, img);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const snap = snapshotRef.current;
      const proj = snap.project;
      const pr = playerRuntimeRef.current;

      // Atualiza física quando está no modo Testar ao Vivo
      if (snap.isPlaying) {
        const k = keysRef.current;
        let mx = 0;
        let my = 0;
        if (k.KeyA || k.ArrowLeft) mx -= 1;
        if (k.KeyD || k.ArrowRight) mx += 1;
        if (k.KeyW || k.ArrowUp) my -= 1;
        if (k.KeyS || k.ArrowDown) my += 1;

        const running = Boolean(k.ShiftLeft || k.ShiftRight);
        const speed = running ? 255 : 152;
        pr.blockedPing = Math.max(0, pr.blockedPing - dt);

        if (proj.mode === 'interior_topdown') {
          const len = Math.hypot(mx, my);
          const nx = len > 0 ? mx / len : 0;
          const ny = len > 0 ? my / len : 0;
          const step = resolveTopDownMove(
            pr.x,
            pr.y,
            pr.x + nx * speed * dt,
            pr.y + ny * speed * dt,
            proj.worldWidth,
            proj.worldHeight,
            proj.walkAreas,
            proj.blockZones,
          );
          pr.x = step.x;
          pr.y = step.y;
          if (step.blocked) pr.blockedPing = 0.25;

          if (Math.abs(mx) > 0) pr.facing = mx > 0 ? 1 : -1;
          if (len > 0) {
            pr.pose = running ? 'side_run' : 'side_walk';
            pr.frameAccum += dt * (running ? 11 : 7);
          } else {
            pr.pose = my < 0 ? 'back_idle' : 'front_idle';
            pr.frameAccum += dt * 3;
          }
        } else {
          const step = resolveSideScrollStep(
            pr.x,
            pr.y,
            mx * speed * dt,
            my,
            proj.worldWidth,
            proj.worldHeight,
            proj.walkLines,
            proj.blockZones,
          );
          pr.x = step.x;
          pr.y = step.y;
          if (step.blocked) pr.blockedPing = 0.25;

          if (mx !== 0) {
            pr.facing = mx > 0 ? 1 : -1;
            pr.pose = running ? 'side_run' : 'side_walk';
            pr.frameAccum += dt * (running ? 11 : 7);
          } else {
            pr.pose = 'side_idle';
            pr.frameAccum += dt * 3;
          }

          // Câmera acompanha suavemente o personagem na rua/corredor parallax
          const maxCam = Math.max(0, proj.worldWidth - snap.viewW);
          const targetCam = clampNum(pr.x - snap.viewW * 0.45, 0, maxCam);
          const smoothed = cameraXRef.current + (targetCam - cameraXRef.current) * Math.min(1, dt * 8);
          cameraXRef.current = smoothed;
        }
      } else {
        pr.frameAccum += dt * 2.5;
      }

      // Renderização no Canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const camX = snap.isPlaying ? cameraXRef.current : snap.cameraX;
        const vW = snap.viewW;
        const vH = snap.viewH;
        const charX = snap.isPlaying ? pr.x : proj.spawn.x;
        const charY = snap.isPlaying ? pr.y : proj.spawn.y;

        ctx.imageSmoothingEnabled = false;

        // Fundo subterrâneo base (sem céu externo)
        const grad = ctx.createLinearGradient(0, 0, 0, vH);
        grad.addColorStop(0, '#090d14');
        grad.addColorStop(1, '#121824');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, vW, vH);

        // Grade técnica sutil atrás das camadas
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
        ctx.lineWidth = 1;
        const gridOffset = -((camX * 0.5) % 48);
        for (let gx = gridOffset; gx < vW; gx += 48) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, vH);
          ctx.stroke();
        }
        for (let gy = 0; gy < vH; gy += 48) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(vW, gy);
          ctx.stroke();
        }

        const visibleLayers = proj.layers.filter((l) => l.visible);
        const byPlane = (plane: LayerPlane) => visibleLayers.filter((l) => l.plane === plane);

        // Camadas de fundo distante e plano médio
        for (const l of byPlane('bg_far')) drawSceneLayer(ctx, l, camX, charX, proj, vW);
        for (const l of byPlane('bg_mid')) drawSceneLayer(ctx, l, camX, charX, proj, vW);

        // Plano Principal ('world') + Personagem (com Y-Sorting automático em Top-Down!)
        const playerScreenX = proj.mode === 'interior_topdown' ? charX : charX - camX;
        const playerFootY = charY;

        const drawPlayerCharacter = () => {
          drawUnifiedCharacter(ctx, snap.selectedChar.profile, {
            x: playerScreenX,
            footY: playerFootY,
            scale: proj.characterScale,
            pose: snap.isPlaying ? pr.pose : proj.mode === 'interior_topdown' ? 'front_idle' : 'side_idle',
            facing: snap.isPlaying ? pr.facing : 1,
            frameIndex: Math.floor(pr.frameAccum),
            shadow: true,
          });
        };

        if (proj.mode === 'interior_topdown') {
          const worldDrawables: Array<{ footY: number; kind: 'layer' | 'player'; layer?: SceneLayerItem }> = [
            ...byPlane('world').map((l) => ({
              footY: l.y + l.height + l.ySortOffset,
              kind: 'layer' as const,
              layer: l,
            })),
            { footY: playerFootY, kind: 'player' as const },
          ];
          worldDrawables.sort((a, b) => a.footY - b.footY);
          for (const item of worldDrawables) {
            if (item.kind === 'player') drawPlayerCharacter();
            else if (item.layer) drawSceneLayer(ctx, item.layer, camX, charX, proj, vW);
          }
        } else {
          for (const l of byPlane('world')) drawSceneLayer(ctx, l, camX, charX, proj, vW);
          drawPlayerCharacter();
        }

        // Camadas em Primeiro Plano (à frente do personagem)
        for (const l of byPlane('fg')) drawSceneLayer(ctx, l, camX, charX, proj, vW);

        // Guias visuais (Piso caminhável verde, bloqueios vermelhos, spawn e caixa de edição)
        const shouldDrawGuides = !snap.isPlaying || snap.showGuides;
        if (shouldDrawGuides) {
          const offsetWorldX = proj.mode === 'interior_topdown' ? 0 : -camX;

          // Zonas caminháveis (Top-Down)
          for (const wa of proj.walkAreas) {
            ctx.save();
            ctx.fillStyle = 'rgba(34, 197, 94, 0.14)';
            ctx.fillRect(wa.x + offsetWorldX, wa.y, wa.w, wa.h);
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(wa.x + offsetWorldX, wa.y, wa.w, wa.h);
            ctx.fillStyle = '#86efac';
            ctx.font = 'bold 10px ui-monospace, monospace';
            ctx.fillText(`ANDA: ${wa.label}`, wa.x + offsetWorldX + 6, wa.y + 14);
            ctx.restore();
          }

          // Linhas de piso/rampa (Parallax)
          for (const wl of proj.walkLines) {
            ctx.save();
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(wl.x1 + offsetWorldX, wl.y1);
            ctx.lineTo(wl.x2 + offsetWorldX, wl.y2);
            ctx.stroke();

            ctx.fillStyle = '#bbf7d0';
            ctx.fillRect(wl.x1 + offsetWorldX - 4, wl.y1 - 4, 8, 8);
            ctx.fillRect(wl.x2 + offsetWorldX - 4, wl.y2 - 4, 8, 8);
            ctx.font = 'bold 10px ui-monospace, monospace';
            ctx.fillText(wl.label, (wl.x1 + wl.x2) / 2 + offsetWorldX - 30, (wl.y1 + wl.y2) / 2 - 8);
            ctx.restore();
          }

          // Áreas bloqueadas (Vermelho - Não anda)
          for (const bz of proj.blockZones) {
            ctx.save();
            ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
            ctx.fillRect(bz.x + offsetWorldX, bz.y, bz.w, bz.h);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 2;
            ctx.strokeRect(bz.x + offsetWorldX, bz.y, bz.w, bz.h);
            ctx.fillStyle = '#fecaca';
            ctx.font = 'bold 10px ui-monospace, monospace';
            ctx.fillText(`✕ ${bz.label}`, bz.x + offsetWorldX + 5, bz.y + 13);
            ctx.restore();
          }

          // Ponto de Spawn
          if (!snap.isPlaying) {
            const sx = proj.spawn.x + offsetWorldX;
            const sy = proj.spawn.y;
            ctx.save();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, sy, 9, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 10px ui-monospace, monospace';
            ctx.fillText('SPAWN', sx - 16, sy + 20);
            ctx.restore();
          }
        }

        // Borda + alça de redimensionamento da camada selecionada no Modo Editar
        if (!snap.isPlaying && snap.selectedLayerId) {
          const sel = proj.layers.find((l) => l.id === snap.selectedLayerId && l.visible);
          if (sel) {
            const { drawW, drawH } = getDrawSize(sel);
            const sx = getLayerScreenX(
              sel,
              camX,
              charX,
              proj.mode,
              proj.worldWidth,
              proj.topdownParallaxStrength,
            );
            ctx.save();
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 3]);
            ctx.strokeRect(sx, sel.y, drawW, drawH);
            ctx.setLineDash([]);
            // Alça inferior direita (resize proporcional)
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(sx + drawW - 7, sel.y + drawH - 7, 14, 14);
            ctx.strokeStyle = '#111827';
            ctx.strokeRect(sx + drawW - 7, sel.y + drawH - 7, 14, 14);
            const labelText = `${sel.name} · ${PLANE_LABELS[sel.plane]} · pX=${sel.parallaxX.toFixed(2)}`;
            ctx.font = 'bold 11px ui-monospace, monospace';
            const textW = Math.ceil(ctx.measureText(labelText).width);
            const labelY = sel.y < 24 ? sel.y + 18 : sel.y - 6;
            ctx.fillStyle = 'rgba(9, 12, 18, 0.82)';
            ctx.fillRect(Math.max(4, sx + 2), labelY - 12, textW + 10, 16);
            ctx.fillStyle = '#fef3c7';
            ctx.fillText(labelText, Math.max(9, sx + 7), labelY);
            ctx.restore();
          }
        }

        // Prévia de desenho ativo durante arraste (Linha verde ou Retângulo verde/vermelho)
        const d = dragRef.current;
        if (!snap.isPlaying && d) {
          const offsetWorldX = proj.mode === 'interior_topdown' ? 0 : -camX;
          if (d.kind === 'draw_walk_line') {
            ctx.save();
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 4;
            ctx.setLineDash([7, 4]);
            ctx.beginPath();
            ctx.moveTo(d.startWorldX + offsetWorldX, d.startWorldY);
            ctx.lineTo(d.curWorldX + offsetWorldX, d.curWorldY);
            ctx.stroke();
            ctx.restore();
          } else if (d.kind === 'draw_walk_area' || d.kind === 'draw_block') {
            const rx = Math.min(d.startWorldX, d.curWorldX) + offsetWorldX;
            const ry = Math.min(d.startWorldY, d.curWorldY);
            const rw = Math.abs(d.curWorldX - d.startWorldX);
            const rh = Math.abs(d.curWorldY - d.startWorldY);
            ctx.save();
            ctx.fillStyle =
              d.kind === 'draw_walk_area' ? 'rgba(34, 197, 94, 0.25)' : 'rgba(239, 68, 68, 0.28)';
            ctx.fillRect(rx, ry, rw, rh);
            ctx.strokeStyle = d.kind === 'draw_walk_area' ? '#4ade80' : '#f87171';
            ctx.lineWidth = 2;
            ctx.strokeRect(rx, ry, rw, rh);
            ctx.restore();
          }
        }

        // Ping discreto de bloqueio ao testar
        if (snap.isPlaying && pr.blockedPing > 0) {
          ctx.save();
          ctx.fillStyle = '#f87171';
          ctx.font = 'bold 11px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('BLOQUEADO', playerScreenX, playerFootY - 94);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [getDrawSize, getLayerScreenX]);

  // Converte evento do mouse no canvas para coordenadas do palco/mundo
  const getPointerCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * viewW;
    const sy = ((e.clientY - rect.top) / rect.height) * viewH;
    const camX = isPlaying ? cameraXRef.current : cameraX;
    const wx = isTopDown ? sx : sx + camX;
    return { sx, sy, wx, wy: sy };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPlaying || e.button !== 0) return;
    const { sx, sy, wx, wy } = getPointerCoords(e);

    if (tool === 'spawn') {
      const clampedX = Math.round(clampNum(wx, 24, project.worldWidth - 24));
      const clampedY = Math.round(clampNum(wy, 60, project.worldHeight - 14));
      commitProject((prev) => ({ ...prev, spawn: { x: clampedX, y: clampedY } }));
      playerRuntimeRef.current.x = clampedX;
      playerRuntimeRef.current.y = clampedY;
      setStatusMsg(`Spawn definido em (${clampedX}, ${clampedY}).`);
      return;
    }

    if (tool === 'walk_line') {
      dragRef.current = {
        kind: isTopDown ? 'draw_walk_area' : 'draw_walk_line',
        startScreenX: sx,
        startScreenY: sy,
        startWorldX: wx,
        startWorldY: wy,
        curWorldX: wx,
        curWorldY: wy,
      };
      return;
    }

    if (tool === 'block_zone') {
      dragRef.current = {
        kind: 'draw_block',
        startScreenX: sx,
        startScreenY: sy,
        startWorldX: wx,
        startWorldY: wy,
        curWorldX: wx,
        curWorldY: wy,
      };
      return;
    }

    // Ferramenta 'select': verifica primeiro alça de resize da camada selecionada
    if (selectedLayer && selectedLayer.visible && !selectedLayer.locked) {
      const { drawW, drawH } = getDrawSize(selectedLayer);
      const lScreenX = getLayerScreenX(
        selectedLayer,
        cameraX,
        project.spawn.x,
        project.mode,
        project.worldWidth,
        project.topdownParallaxStrength,
      );
      const hx = lScreenX + drawW;
      const hy = selectedLayer.y + drawH;
      if (Math.abs(sx - hx) <= 14 && Math.abs(sy - hy) <= 14) {
        dragRef.current = {
          kind: 'resize_layer',
          layerId: selectedLayer.id,
          startScreenX: sx,
          startScreenY: sy,
          startWorldX: wx,
          startWorldY: wy,
          curWorldX: wx,
          curWorldY: wy,
          origH: selectedLayer.height,
          snapshotBefore: project,
        };
        return;
      }
    }

    // Hit-test das camadas visíveis e desbloqueadas de cima para baixo (ordem visual)
    const visualOrder: SceneLayerItem[] = [];
    (['fg', 'world', 'bg_mid', 'bg_far'] as LayerPlane[]).forEach((pl) => {
      const group = project.layers.filter((l) => l.visible && !l.locked && l.plane === pl);
      for (let i = group.length - 1; i >= 0; i--) visualOrder.push(group[i]);
    });

    for (const l of visualOrder) {
      const { drawW, drawH } = getDrawSize(l);
      const lScreenX = getLayerScreenX(
        l,
        cameraX,
        project.spawn.x,
        project.mode,
        project.worldWidth,
        project.topdownParallaxStrength,
      );
      const hitX =
        l.tileX && !isTopDown
          ? sx >= 0 && sx <= viewW
          : sx >= lScreenX && sx <= lScreenX + drawW;
      const hitY = sy >= l.y && sy <= l.y + drawH;

      if (hitX && hitY) {
        setSelectedLayerId(l.id);
        dragRef.current = {
          kind: 'move_layer',
          layerId: l.id,
          startScreenX: sx,
          startScreenY: sy,
          startWorldX: wx,
          startWorldY: wy,
          curWorldX: wx,
          curWorldY: wy,
          origX: l.x,
          origY: l.y,
          snapshotBefore: project,
        };
        return;
      }
    }

    setSelectedLayerId(null);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d || isPlaying) return;
    const { sx, sy, wx, wy } = getPointerCoords(e);

    if (d.kind === 'draw_walk_line') {
      d.curWorldX = wx;
      d.curWorldY = e.shiftKey ? d.startWorldY : wy;
      return;
    }

    d.curWorldX = wx;
    d.curWorldY = wy;

    if (d.kind === 'move_layer' && d.layerId && d.origX !== undefined && d.origY !== undefined) {
      const dx = Math.round(sx - d.startScreenX);
      const dy = Math.round(sy - d.startScreenY);
      setProject((prev) => ({
        ...prev,
        layers: prev.layers.map((l) =>
          l.id === d.layerId ? { ...l, x: d.origX! + dx, y: d.origY! + dy } : l,
        ),
      }));
    } else if (d.kind === 'resize_layer' && d.layerId && d.origH !== undefined) {
      const dy = Math.round(sy - d.startScreenY);
      const nextH = clampNum(d.origH + dy, 24, 1200);
      setProject((prev) => ({
        ...prev,
        layers: prev.layers.map((l) => (l.id === d.layerId ? { ...l, height: nextH } : l)),
      }));
    }
  };

  const handleCanvasMouseUp = () => {
    const d = dragRef.current;
    if (!d) return;
    dragRef.current = null;

    if ((d.kind === 'move_layer' || d.kind === 'resize_layer') && d.snapshotBefore) {
      undoStackRef.current = [...undoStackRef.current.slice(-24), d.snapshotBefore];
      return;
    }

    if (d.kind === 'draw_walk_line') {
      const len = Math.hypot(d.curWorldX - d.startWorldX, d.curWorldY - d.startWorldY);
      if (len >= 18) {
        commitProject((prev) => ({
          ...prev,
          walkLines: [
            ...prev.walkLines,
            {
              id: uid('wk'),
              label: `Piso ${prev.walkLines.length + 1}`,
              x1: Math.round(d.startWorldX),
              y1: Math.round(d.startWorldY),
              x2: Math.round(d.curWorldX),
              y2: Math.round(d.curWorldY),
            },
          ],
        }));
        setStatusMsg('Linha de piso caminhável adicionada!');
      }
      return;
    }

    if (d.kind === 'draw_walk_area') {
      const x = Math.round(Math.min(d.startWorldX, d.curWorldX));
      const y = Math.round(Math.min(d.startWorldY, d.curWorldY));
      const w = Math.round(Math.abs(d.curWorldX - d.startWorldX));
      const h = Math.round(Math.abs(d.curWorldY - d.startWorldY));
      if (w >= 16 && h >= 16) {
        commitProject((prev) => ({
          ...prev,
          walkAreas: [
            ...prev.walkAreas,
            { id: uid('wa'), label: `Zona ${prev.walkAreas.length + 1}`, x, y, w, h },
          ],
        }));
        setStatusMsg('Área caminhável adicionada!');
      }
      return;
    }

    if (d.kind === 'draw_block') {
      const x = Math.round(Math.min(d.startWorldX, d.curWorldX));
      const y = Math.round(Math.min(d.startWorldY, d.curWorldY));
      const w = Math.round(Math.abs(d.curWorldX - d.startWorldX));
      const h = Math.round(Math.abs(d.curWorldY - d.startWorldY));
      if (w >= 14 && h >= 14) {
        commitProject((prev) => ({
          ...prev,
          blockZones: [
            ...prev.blockZones,
            { id: uid('blk'), label: `Bloqueio ${prev.blockZones.length + 1}`, x, y, w, h },
          ],
        }));
        setStatusMsg('Área de bloqueio adicionada!');
      }
    }
  };

  const updateSelectedLayer = (patch: Partial<SceneLayerItem>, recordUndo = false) => {
    if (!selectedLayerId) return;
    commitProject(
      (prev) => ({
        ...prev,
        layers: prev.layers.map((l) => (l.id === selectedLayerId ? { ...l, ...patch } : l)),
      }),
      recordUndo,
    );
  };

  const moveLayerOrder = (id: string, delta: -1 | 1) => {
    commitProject((prev) => {
      const idx = prev.layers.findIndex((l) => l.id === id);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.layers.length) return prev;
      const arr = [...prev.layers];
      const [moved] = arr.splice(idx, 1);
      arr.splice(nextIdx, 0, moved);
      return { ...prev, layers: arr };
    });
  };

  const maxEditCam = Math.max(0, project.worldWidth - viewW);

  return (
    <section className="lib-panel sb-page">
      {/* Cabeçalho & Ações de Projeto */}
      <div className="sb-top-bar">
        <div className="sb-title-group">
          <input
            type="text"
            className="lib-input sb-name-input"
            value={project.name}
            onChange={(e) => setProject((prev) => ({ ...prev, name: e.target.value }))}
            aria-label="Nome da cena"
          />
          <select
            className="lib-select"
            value={project.mode}
            onChange={(e) => switchMode(e.target.value as SceneBuilderMode)}
            aria-label="Modo da cena"
          >
            <option value="street_parallax">Rua Parallax (Side-Scroll)</option>
            <option value="interior_parallax">Interior Parallax (Corte 2.5D)</option>
            <option value="interior_topdown">Interior Top-Down 3/4 (Y-Sort)</option>
          </select>

          {!isTopDown && (
            <label className="sb-inline-field" title="Largura total da rua/corredor parallax">
              <span>Largura:</span>
              <input
                type="number"
                className="lib-input sb-num-input"
                min={960}
                max={6400}
                step={200}
                value={project.worldWidth}
                onChange={(e) =>
                  setProject((prev) => ({
                    ...prev,
                    worldWidth: clampNum(Number(e.target.value) || 960, 960, 6400),
                  }))
                }
              />
            </label>
          )}
        </div>

        <div className="sb-action-group">
          <button
            type="button"
            className={`lib-btn ${isPlaying ? 'is-active' : 'is-primary'}`}
            onClick={togglePlayMode}
            title="Alternar entre Edição e Teste do Personagem [Tab]"
          >
            {isPlaying ? <MousePointer size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Voltar p/ Editor [Tab]' : 'Testar Personagem [Tab]'}</span>
          </button>
          <button
            type="button"
            className="lib-btn"
            onClick={() => loadTemplateProject(createBlankTemplate(project.mode))}
            title="Começar cena vazia neste modo para subir suas imagens do GPT"
          >
            <Plus size={14} /> <span>Nova Cena</span>
          </button>
          <button
            type="button"
            className="lib-btn"
            onClick={() => loadTemplateProject(createStreetParallaxTemplate())}
          >
            Ex. Rua Parallax
          </button>
          <button
            type="button"
            className="lib-btn"
            onClick={() => loadTemplateProject(createTopDownTemplate())}
          >
            Ex. Top-Down
          </button>
          <button type="button" className="lib-btn" onClick={handleSaveLocal}>
            <Save size={14} /> <span>Salvar</span>
          </button>
          <button type="button" className="lib-btn" onClick={handleExportJson}>
            <Download size={14} /> <span>Exportar JSON</span>
          </button>
          <button
            type="button"
            className="lib-btn"
            onClick={() => jsonInputRef.current?.click()}
          >
            <FolderOpen size={14} /> <span>Importar JSON</span>
          </button>
        </div>
      </div>

      {/* Barra de Ferramentas & Upload */}
      <div className="sb-tools-bar">
        <div className="sb-tools-left">
          <button
            type="button"
            className={`lib-btn ${!isPlaying && tool === 'select' ? 'is-primary' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setTool('select');
            }}
          >
            <MousePointer size={14} /> <span>Mover / Escalar [V]</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${!isPlaying && tool === 'walk_line' ? 'is-primary' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setTool('walk_line');
            }}
            title={
              isTopDown
                ? 'Desenhar retângulo verde onde o personagem pode andar'
                : 'Desenhar linha verde de chão/rampa (segure Shift para linha reta)'
            }
          >
            <Route size={14} />
            <span>{isTopDown ? 'Zona Anda (Verde) [G]' : 'Linha Piso (Verde) [G]'}</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${!isPlaying && tool === 'block_zone' ? 'is-primary' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setTool('block_zone');
            }}
            title="Desenhar área vermelha onde o personagem NÃO passa"
          >
            <Ban size={14} /> <span>Bloqueio (Vermelho) [B]</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${!isPlaying && tool === 'spawn' ? 'is-primary' : ''}`}
            onClick={() => {
              setIsPlaying(false);
              setTool('spawn');
            }}
          >
            <MapPin size={14} /> <span>Spawn [P]</span>
          </button>
          <button type="button" className="lib-btn" onClick={handleUndo} title="Desfazer (Ctrl+Z)">
            <Undo2 size={14} /> <span>Desfazer</span>
          </button>
        </div>

        <div className="sb-tools-right">
          <button
            type="button"
            className="lib-btn is-primary"
            onClick={() => imageInputRef.current?.click()}
          >
            <Upload size={14} /> <span>+ Subir Imagem (GPT / PC)</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${showAcervo ? 'is-active' : ''}`}
            onClick={() => setShowAcervo((v) => !v)}
          >
            <ImagePlus size={14} /> <span>+ Acervo UNDERMARKET</span>
          </button>
          <button
            type="button"
            className={`lib-btn ${showGuides ? 'is-active' : ''}`}
            onClick={() => setShowGuides((v) => !v)}
          >
            {showGuides ? <Eye size={14} /> : <EyeOff size={14} />}
            <span>Guias</span>
          </button>
        </div>
      </div>

      {/* Inputs ocultos de upload de imagem e JSON */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          handleFilesUpload(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={jsonInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          handleImportJsonFile(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Gaveta Rápida do Acervo UNDERMARKET */}
      {showAcervo && (
        <div className="sb-acervo-drawer">
          <div className="sb-acervo-head">
            <div className="sb-acervo-cats">
              {(
                [
                  ['fundos', 'Fundos & Interiores Base'],
                  ['fachadas', 'Fachadas D03 & D04'],
                  ['rua', 'Decorações de Rua'],
                  ['box07', 'Box 07 & Ferramentas'],
                ] as Array<[AcervoCat, string]>
              ).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  className={`lib-btn ${acervoCat === cat ? 'is-primary' : ''}`}
                  onClick={() => setAcervoCat(cat)}
                >
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="lib-btn" onClick={() => setShowAcervo(false)}>
              Fechar
            </button>
          </div>
          <div className="sb-acervo-strip">
            {acervoItems.map((asset) => (
              <button
                key={asset.id}
                type="button"
                className="sb-acervo-card"
                onClick={() =>
                  addImageLayer(
                    asset.src,
                    asset.name,
                    acervoCat === 'fundos' || asset.subgroup.includes('Fundos'),
                  )
                }
                title={`Adicionar "${asset.name}" na cena`}
              >
                <img src={asset.src} alt={asset.name} loading="lazy" />
                <span>{asset.shortLabel ?? asset.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Área Principal: Palco Canvas (Esquerda) + Inspetor de Camadas/Colisões (Direita) */}
      <div className="sb-workspace">
        <div className="sb-stage-col">
          <div className="sb-status-bar">
            <span className={`lib-badge ${isPlaying ? 'local' : 'amber'}`}>
              {isPlaying ? '▶ TESTANDO AO VIVO (WASD + SHIFT)' : `✏️ EDITANDO · ${tool.toUpperCase()}`}
            </span>
            <span className="combat-hud-event">{statusMsg}</span>
          </div>

          <div
            className={`pg-stage-wrap sb-stage-drop ${dragHover ? 'is-drop-active' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragHover(true);
            }}
            onDragLeave={() => setDragHover(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragHover(false);
              handleFilesUpload(e.dataTransfer.files);
            }}
          >
            <canvas
              ref={canvasRef}
              width={viewW}
              height={viewH}
              className="sb-canvas"
              style={{
                aspectRatio: `${viewW} / ${viewH}`,
                cursor: isPlaying ? 'default' : tool === 'select' ? 'grab' : 'crosshair',
              }}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
            />
            {dragHover && (
              <div className="sb-drop-overlay">
                <Upload size={28} />
                <span>Solte as imagens do GPT aqui para adicionar camadas na cena</span>
              </div>
            )}
          </div>

          {/* Barra inferior do palco: Pan X + Personagem + Parallax 2.5D */}
          <div className="sb-stage-footer">
            {!isPlaying && maxEditCam > 0 && (
              <label className="sb-pan-control">
                <span>Câmera X (Percorrer Rua): {Math.round(cameraX)}px</span>
                <input
                  type="range"
                  min={0}
                  max={maxEditCam}
                  value={cameraX}
                  onChange={(e) => setCameraX(Number(e.target.value))}
                />
              </label>
            )}

            <div className="sb-char-controls">
              <label className="sb-inline-field">
                <span>Personagem:</span>
                <select
                  className="lib-select"
                  value={project.characterId}
                  onChange={(e) =>
                    setProject((prev) => ({ ...prev, characterId: e.target.value }))
                  }
                >
                  {LIBRARY_CHARACTERS.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name} ({ch.roleLabel})
                    </option>
                  ))}
                </select>
              </label>

              <label className="sb-inline-field">
                <span>Escala ({project.characterScale.toFixed(1)}×):</span>
                <input
                  type="range"
                  min={1.0}
                  max={3.5}
                  step={0.1}
                  value={project.characterScale}
                  onChange={(e) =>
                    setProject((prev) => ({ ...prev, characterScale: Number(e.target.value) }))
                  }
                />
              </label>

              {isTopDown && (
                <label className="sb-inline-field">
                  <span>Parallax 2.5D:</span>
                  <select
                    className="lib-select"
                    value={project.topdownParallaxStrength}
                    onChange={(e) =>
                      setProject((prev) => ({
                        ...prev,
                        topdownParallaxStrength: Number(e.target.value),
                      }))
                    }
                  >
                    <option value={0}>Plano (0px)</option>
                    <option value={14}>Sutil (14px)</option>
                    <option value={26}>Profundo (26px)</option>
                  </select>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Painel Lateral Direito: Camadas, Pisos & Bloqueios e Salvos */}
        <aside className="sb-inspector">
          <div className="sb-inspector-tabs">
            <button
              type="button"
              className={`lib-btn ${rightTab === 'layers' ? 'is-primary' : ''}`}
              onClick={() => setRightTab('layers')}
            >
              <Layers size={13} /> <span>Camadas ({project.layers.length})</span>
            </button>
            <button
              type="button"
              className={`lib-btn ${rightTab === 'guides' ? 'is-primary' : ''}`}
              onClick={() => setRightTab('guides')}
            >
              <Square size={13} />{' '}
              <span>
                Piso ({(isTopDown ? project.walkAreas.length : project.walkLines.length) + project.blockZones.length})
              </span>
            </button>
            <button
              type="button"
              className={`lib-btn ${rightTab === 'saved' ? 'is-primary' : ''}`}
              onClick={() => setRightTab('saved')}
            >
              <Save size={13} /> <span>Salvos ({savedProjects.length})</span>
            </button>
          </div>

          {rightTab === 'layers' && (
            <div className="sb-inspector-body">
              <div className="sb-layer-list">
                {project.layers.length === 0 && (
                  <p className="sb-empty-hint">
                    Nenhuma camada ainda. Arraste uma imagem do GPT sobre o palco ou clique em{' '}
                    <strong>+ Subir Imagem</strong>.
                  </p>
                )}
                {[...project.layers].reverse().map((lyr) => {
                  const isSel = lyr.id === selectedLayerId;
                  return (
                    <div
                      key={lyr.id}
                      className={`sb-layer-row ${isSel ? 'is-selected' : ''}`}
                      onClick={() => {
                        setSelectedLayerId(lyr.id);
                        setTool('select');
                      }}
                    >
                      <div className="sb-layer-main">
                        <span className="sb-layer-name">{lyr.name}</span>
                        <span className="sb-layer-meta">
                          {PLANE_LABELS[lyr.plane]} · pX {lyr.parallaxX.toFixed(2)}
                        </span>
                      </div>
                      <div
                        className="sb-layer-btns"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="Mover para frente"
                          onClick={() => moveLayerOrder(lyr.id, 1)}
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="Mover para trás"
                          onClick={() => moveLayerOrder(lyr.id, -1)}
                        >
                          <ArrowDown size={12} />
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title={lyr.visible ? 'Ocultar' : 'Mostrar'}
                          onClick={() =>
                            commitProject((prev) => ({
                              ...prev,
                              layers: prev.layers.map((item) =>
                                item.id === lyr.id ? { ...item, visible: !item.visible } : item,
                              ),
                            }))
                          }
                        >
                          {lyr.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title={lyr.locked ? 'Destravar' : 'Travar no palco'}
                          onClick={() =>
                            commitProject((prev) => ({
                              ...prev,
                              layers: prev.layers.map((item) =>
                                item.id === lyr.id ? { ...item, locked: !item.locked } : item,
                              ),
                            }))
                          }
                        >
                          {lyr.locked ? <Lock size={12} /> : <Unlock size={12} />}
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn"
                          title="Duplicar camada"
                          onClick={() => {
                            const copy: SceneLayerItem = {
                              ...lyr,
                              id: uid('lyr'),
                              name: `${lyr.name} (Cópia)`,
                              x: lyr.x + 28,
                              y: lyr.y + 12,
                            };
                            commitProject((prev) => ({
                              ...prev,
                              layers: [...prev.layers, copy],
                            }));
                            setSelectedLayerId(copy.id);
                          }}
                        >
                          <Copy size={12} />
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn is-danger"
                          title="Excluir camada"
                          onClick={() => {
                            commitProject((prev) => ({
                              ...prev,
                              layers: prev.layers.filter((item) => item.id !== lyr.id),
                            }));
                            if (selectedLayerId === lyr.id) setSelectedLayerId(null);
                          }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedLayer && (
                <div className="sb-layer-props">
                  <h4>Propriedades da Camada</h4>
                  <label className="sb-prop-field">
                    <span>Nome</span>
                    <input
                      type="text"
                      className="lib-input"
                      value={selectedLayer.name}
                      onChange={(e) => updateSelectedLayer({ name: e.target.value })}
                    />
                  </label>

                  <label className="sb-prop-field">
                    <span>Plano / Ordem</span>
                    <select
                      className="lib-select"
                      value={selectedLayer.plane}
                      onChange={(e) => {
                        const plane = e.target.value as LayerPlane;
                        updateSelectedLayer(
                          { plane, parallaxX: DEFAULT_PLANE_PARALLAX[plane] },
                          true,
                        );
                      }}
                    >
                      {(Object.keys(PLANE_LABELS) as LayerPlane[]).map((pl) => (
                        <option key={pl} value={pl}>
                          {PLANE_LABELS[pl]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="sb-prop-field">
                    <span>Parallax X ({selectedLayer.parallaxX.toFixed(2)})</span>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.02}
                      value={selectedLayer.parallaxX}
                      onChange={(e) =>
                        updateSelectedLayer({ parallaxX: Number(e.target.value) })
                      }
                    />
                  </label>

                  <div className="sb-prop-row2">
                    <label className="sb-prop-field">
                      <span>Altura (px)</span>
                      <input
                        type="number"
                        className="lib-input"
                        min={24}
                        max={1200}
                        value={selectedLayer.height}
                        onChange={(e) =>
                          updateSelectedLayer({
                            height: clampNum(Number(e.target.value) || 24, 24, 1200),
                          })
                        }
                      />
                    </label>
                    <label className="sb-prop-field">
                      <span>Opacidade ({Math.round(selectedLayer.opacity * 100)}%)</span>
                      <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={selectedLayer.opacity}
                        onChange={(e) =>
                          updateSelectedLayer({ opacity: Number(e.target.value) })
                        }
                      />
                    </label>
                  </div>

                  <div className="sb-prop-row2">
                    <label className="sb-prop-field">
                      <span>X</span>
                      <input
                        type="number"
                        className="lib-input"
                        value={selectedLayer.x}
                        onChange={(e) =>
                          updateSelectedLayer({ x: Number(e.target.value) || 0 })
                        }
                      />
                    </label>
                    <label className="sb-prop-field">
                      <span>Y</span>
                      <input
                        type="number"
                        className="lib-input"
                        value={selectedLayer.y}
                        onChange={(e) =>
                          updateSelectedLayer({ y: Number(e.target.value) || 0 })
                        }
                      />
                    </label>
                  </div>

                  {isTopDown && (
                    <label className="sb-prop-field">
                      <span>Ajuste Y-Sort ({selectedLayer.ySortOffset}px)</span>
                      <input
                        type="range"
                        min={-80}
                        max={80}
                        step={2}
                        value={selectedLayer.ySortOffset}
                        onChange={(e) =>
                          updateSelectedLayer({ ySortOffset: Number(e.target.value) })
                        }
                      />
                    </label>
                  )}

                  <div className="sb-prop-checks">
                    {!isTopDown && (
                      <label className="sb-check-label">
                        <input
                          type="checkbox"
                          checked={selectedLayer.tileX}
                          onChange={(e) =>
                            updateSelectedLayer({ tileX: e.target.checked }, true)
                          }
                        />
                        <span>Repetir X (Loop)</span>
                      </label>
                    )}
                    <label className="sb-check-label">
                      <input
                        type="checkbox"
                        checked={selectedLayer.flipX}
                        onChange={(e) =>
                          updateSelectedLayer({ flipX: e.target.checked }, true)
                        }
                      />
                      <span>Espelhar Horizontal</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {rightTab === 'guides' && (
            <div className="sb-inspector-body">
              <p className="sb-empty-hint">
                <strong>Verde = onde o personagem anda</strong> (em Parallax use [G] e segure{' '}
                <code>Shift</code> para linha reta; em Top-Down arraste a área do piso).{' '}
                <strong>Vermelho = área bloqueada</strong> onde não pode passar [B].
              </p>

              <div className="sb-guide-section">
                <div className="sb-guide-head">
                  <span>
                    {isTopDown
                      ? `Zonas Caminháveis (${project.walkAreas.length})`
                      : `Linhas de Piso / Rampas (${project.walkLines.length})`}
                  </span>
                  <button
                    type="button"
                    className="sb-icon-btn is-danger"
                    onClick={() =>
                      commitProject((prev) =>
                        isTopDown
                          ? { ...prev, walkAreas: [] }
                          : { ...prev, walkLines: [] },
                      )
                    }
                  >
                    Limpar
                  </button>
                </div>

                {!isTopDown &&
                  project.walkLines.map((wl) => (
                    <div key={wl.id} className="sb-guide-row is-walk">
                      <span>
                        {wl.label} ({wl.x1},{wl.y1} → {wl.x2},{wl.y2})
                      </span>
                      <button
                        type="button"
                        className="sb-icon-btn is-danger"
                        onClick={() =>
                          commitProject((prev) => ({
                            ...prev,
                            walkLines: prev.walkLines.filter((item) => item.id !== wl.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}

                {isTopDown &&
                  project.walkAreas.map((wa) => (
                    <div key={wa.id} className="sb-guide-row is-walk">
                      <span>
                        {wa.label} ({wa.x},{wa.y} · {wa.w}×{wa.h})
                      </span>
                      <button
                        type="button"
                        className="sb-icon-btn is-danger"
                        onClick={() =>
                          commitProject((prev) => ({
                            ...prev,
                            walkAreas: prev.walkAreas.filter((item) => item.id !== wa.id),
                          }))
                        }
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
              </div>

              <div className="sb-guide-section">
                <div className="sb-guide-head">
                  <span>Áreas Bloqueadas ({project.blockZones.length})</span>
                  <button
                    type="button"
                    className="sb-icon-btn is-danger"
                    onClick={() =>
                      commitProject((prev) => ({ ...prev, blockZones: [] }))
                    }
                  >
                    Limpar
                  </button>
                </div>
                {project.blockZones.map((bz) => (
                  <div key={bz.id} className="sb-guide-row is-block">
                    <span>
                      {bz.label} ({bz.x},{bz.y} · {bz.w}×{bz.h})
                    </span>
                    <button
                      type="button"
                      className="sb-icon-btn is-danger"
                      onClick={() =>
                        commitProject((prev) => ({
                          ...prev,
                          blockZones: prev.blockZones.filter((item) => item.id !== bz.id),
                        }))
                      }
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {rightTab === 'saved' && (
            <div className="sb-inspector-body">
              {savedProjects.length === 0 ? (
                <p className="sb-empty-hint">
                  Nenhuma cena salva no navegador ainda. Monte uma cena e clique em{' '}
                  <strong>Salvar</strong> acima, ou use <strong>Exportar JSON</strong>.
                </p>
              ) : (
                <div className="sb-layer-list">
                  {savedProjects.map((sp) => (
                    <div key={sp.id} className="sb-layer-row">
                      <div className="sb-layer-main">
                        <span className="sb-layer-name">{sp.name}</span>
                        <span className="sb-layer-meta">
                          {MODE_LABELS[sp.mode]} · {sp.layers.length} camadas
                        </span>
                      </div>
                      <div className="sb-layer-btns">
                        <button
                          type="button"
                          className="lib-btn"
                          onClick={() => loadTemplateProject(sp)}
                        >
                          Abrir
                        </button>
                        <button
                          type="button"
                          className="sb-icon-btn is-danger"
                          onClick={() => setSavedProjects(deleteProjectFromStorage(sp.id))}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
