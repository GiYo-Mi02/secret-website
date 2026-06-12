'use client';

import { useMemo, useCallback } from 'react';
import * as THREE from 'three';

export function useSketchTexture() {
  const drawWobblyLine = useCallback((
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    thickness: number = 2
  ) => {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';

    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.max(8, Math.floor(len / 12));

    ctx.moveTo(x1, y1);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const x = x1 + dx * t;
      const y = y1 + dy * t;
      // Procedural wobbly offsets
      const offsetAmt = 1.8;
      const rx = (Math.random() - 0.5) * offsetAmt;
      const ry = (Math.random() - 0.5) * offsetAmt;
      ctx.lineTo(x + rx, y + ry);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }, []);

  const drawWobblyRect = useCallback((
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    fillColor?: string,
    thickness: number = 2
  ) => {
    if (fillColor) {
      ctx.fillStyle = fillColor;
      ctx.fillRect(x, y, w, h);
    }

    // Draw the 4 wobbly borders overlapping slightly for sketch feel
    drawWobblyLine(ctx, x - 2, y, x + w + 2, y, color, thickness);
    drawWobblyLine(ctx, x + w, y - 2, x + w, y + h + 2, color, thickness);
    drawWobblyLine(ctx, x + w + 2, y + h, x - 2, y + h, color, thickness);
    drawWobblyLine(ctx, x, y + h + 2, x, y - 2, color, thickness);
  }, [drawWobblyLine]);

  // Generate a procedural notebook paper canvas state
  const createPaperTexture = useCallback((color: string = '#FFF8F0') => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return new THREE.CanvasTexture(canvas);

    // Flat base creamy color
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);

    // Draw sketchy notebook grey grid lines
    ctx.strokeStyle = '#EAE1D4';
    ctx.lineWidth = 1.0;
    const gridSize = 40;
    for (let x = 0; x < 512; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y < 512; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Red sketchbook helper vertical line margin on the left
    ctx.strokeStyle = 'rgba(232, 160, 160, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(75, 0);
    ctx.lineTo(75, 512);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }, []);

  const paperTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    return createPaperTexture('#FFF8F0');
  }, [createPaperTexture]);

  return {
    drawWobblyLine,
    drawWobblyRect,
    createPaperTexture,
    paperTexture,
  };
}
