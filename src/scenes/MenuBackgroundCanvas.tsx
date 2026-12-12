import React, { useEffect, useRef } from 'react';
import { createDistrictEngine } from '../engine/engine.js';
import { playTrainPassAudio, stopTrainPassAudio } from '../engine/sfx';

interface MenuBackgroundCanvasProps {
  shopName?: string;
}

export function MenuBackgroundCanvas({ shopName }: MenuBackgroundCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handle = createDistrictEngine(canvas, {
      menuMode: true,
      initialShopName: shopName || 'SUA LOJA · BOX 07',
      onTrainPass: () => {
        playTrainPassAudio();
      },
    });

    return () => {
      stopTrainPassAudio();
      handle.destroy();
    };
  }, [shopName]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        imageRendering: 'pixelated',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}
