'use client';

import { useRef, useMemo, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSketchTexture } from '../lib/useSketchTexture';
import { useIsMobile } from '../hooks/use-mobile';

interface WallItemProps {
  title: string;
  subtitle: string;
  caption: string;
  easterEgg: string;
  isSpecialPhotoBooth?: boolean;
  photoPath: string;
  onClicked: () => void;
  position: [number, number, number];
  rotation: [number, number, number];
}

export default function WallItem({
  title,
  subtitle,
  caption,
  easterEgg,
  isSpecialPhotoBooth = false,
  photoPath,
  onClicked,
  position,
  rotation,
}: WallItemProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);

  const sketchManager = useSketchTexture();
  const isMobile = useIsMobile();

  // Load the photo image asynchronously
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.src = photoPath;
    img.onload = () => {
      setPhotoImg(img);
    };
  }, [photoPath]);

  // Create customized hand-drawn Polaroid doodle frame texture
  const sketchTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Fill white polaroid background paper
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 256, 300);

    // Sketch organic outer border
    sketchManager.drawWobblyRect(ctx, 4, 4, 248, 292, '#1A1A2E', undefined, 2.5);

    // If image is loaded, draw it inside the inner bounds [20, 20, 216, 200]
    if (photoImg) {
      ctx.drawImage(photoImg, 20, 20, 216, 200);
      // Sketch organic border over the photo to make it blend into the sketchbook
      sketchManager.drawWobblyRect(ctx, 20, 20, 216, 200, '#1A1A2E', undefined, 2);
    } else {
      // Inner photo square
      sketchManager.drawWobblyRect(ctx, 20, 20, 216, 200, '#1A1A2E', '#D4C5E2', 2);
    }

    // Draw the corner emoji sticker on top of the photo!
    const stickerX = 210;
    const stickerY = 40;
    
    // Draw a small sticker backing
    ctx.beginPath();
    ctx.arc(stickerX, stickerY, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF8F0';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#1A1A2E';
    ctx.stroke();

    // Draw the emoji
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    let emoji = '🌸';
    if (isSpecialPhotoBooth) {
      emoji = '📸';
    } else if (title.includes('Confession') || title.includes('Heart')) {
      emoji = '❤️';
    } else if (title.includes('Chat') || title.includes('Late')) {
      emoji = '📱';
    }
    ctx.fillText(emoji, stickerX, stickerY + 1);

    // Hand-cursive styling for item title
    ctx.font = 'bold 16px Georgia, sans-serif';
    ctx.fillStyle = '#E8A0A0';
    ctx.fillText(title, 128, 250);

    // Subtitle caption
    ctx.font = '10px monospace';
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('Tap to expand • View', 128, 275);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, [title, isSpecialPhotoBooth, sketchManager, photoImg]);

  // Handle gentle hover tilt expansion and breathing pulse when idle on mobile
  const timeRef = useRef(0);
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;
    const pulse = Math.sin(timeRef.current * 3) * 0.03 + 1.0;
    const targetScale = hovered ? 1.08 : (isMobile ? pulse : 1.0);
    meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, 1.0), 0.1);
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onClicked();
      }}
    >
      <planeGeometry args={isMobile ? [1.75, 2.1] : [1.5, 1.8]} />
      <meshBasicMaterial 
        map={sketchTexture || undefined} 
        transparent={true} 
        side={THREE.DoubleSide} 
      />
    </mesh>
  );
}
