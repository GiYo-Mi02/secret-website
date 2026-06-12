'use client';

import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSketchTexture } from '../lib/useSketchTexture';
import WallItem from './WallItem';
import { useIsMobile } from '../hooks/use-mobile';

interface RoomSegmentProps {
  roomIndex: number;
  roomId: string;
  roomTitle: string;
  roomSubtitle: string;
  memoryCaption: string;
  easterEggMessage: string;
  guideSpeech: string;
  roomDepth: number;
  onItemClicked: (data: {
    title: string;
    subtitle: string;
    caption: string;
    easterEgg: string;
    isSpecialPhotoBooth?: boolean;
  }) => void;
  onItemFocused: (worldPosition: [number, number, number], roomIndex: number) => void;
  onLetterOpen: () => void;
  onLetterFocused: (worldPosition: [number, number, number]) => void;
  isLetterInteracted: boolean;
  wallsTexture: THREE.CanvasTexture | null;
}

export default function RoomSegment({
  roomIndex,
  roomId,
  roomTitle,
  roomSubtitle,
  memoryCaption,
  easterEggMessage,
  roomDepth,
  onItemClicked,
  onItemFocused,
  onLetterOpen,
  onLetterFocused,
  isLetterInteracted,
  wallsTexture,
}: RoomSegmentProps) {
  const segmentZ = -roomIndex * roomDepth;

  const sketchManager = useSketchTexture();
  const isMobile = useIsMobile();
  const heartRef = useRef<THREE.Mesh>(null);
  const letterRef = useRef<THREE.Mesh>(null);

  // Map roomIndex to the corresponding photo file path
  const photoPath = useMemo(() => {
    switch (roomIndex) {
      case 0: return '/firs-samgyupsal.jpg';
      case 1: return '/train.jpg';
      case 2: return '/first-date.jpg';
      case 3: return '/favorite-spot.jpg';
      default: return '/first-meet.jpg';
    }
  }, [roomIndex]);



  // Create custom floating framed plaque for each room sequence
  const plaqueTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 380;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Soft yellow label tag
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(0, 0, 380, 200);

    // Sketch dual outer frame borders
    sketchManager.drawWobblyRect(ctx, 4, 4, 372, 192, '#1A1A2E', undefined, 2.5);
    sketchManager.drawWobblyRect(ctx, 10, 10, 360, 180, '#E8A0A0', undefined, 1.2);

    // Render subtitle
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#E8A0A0';
    ctx.textAlign = 'center';
    ctx.fillText(roomSubtitle.toUpperCase(), 190, 45);

    // Render title in display Georgia font
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText(roomTitle, 190, 85);

    // Help description text spacing
    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#1a1a2e';
    ctx.fillText('Tap opposite Polaroid to explore details', 190, 140);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, [roomSubtitle, roomTitle, sketchManager]);

  // Final Letter Table / Pedestal Pedestal texture
  const letterStandTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFF8F0';
    ctx.fillRect(0, 0, 256, 256);
    sketchManager.drawWobblyRect(ctx, 10, 10, 236, 236, '#1A1A2E', '#F7C5C5', 3);

    ctx.fillStyle = '#1A1A2E';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Gio ♥ Bri', 128, 110);
    ctx.font = '12px monospace';
    ctx.fillText(isLetterInteracted ? '💌 READ' : '💌 OPEN', 128, 160);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, [sketchManager, isLetterInteracted]);

  const [letterHovered, setLetterHovered] = useState(false);

  // Handle continuous rotation and breathing animation in frame loop
  const timeRef = useRef(0);
  useFrame((state, delta) => {
    timeRef.current += delta;
    
    // Heart spin
    if (heartRef.current) {
      heartRef.current.rotation.y = timeRef.current * 1.5;
    }

    // Letter breathing pulse
    if (letterRef.current) {
      const pulse = Math.sin(timeRef.current * 3.5) * 0.03 + 1.0;
      const targetScale = letterHovered ? 1.15 : (isMobile ? pulse : 1.0);
      letterRef.current.scale.set(targetScale, targetScale, targetScale);
    }
  });

  return (
    <group position={[0, 0, segmentZ]}>
      {/* Physical Room Structure (Floor, Left Wall, Right Wall, Ceiling) */}
      
      {/* Left Wall (Plaques detailing room milestones) */}
      <mesh position={[-2.5, 0, -roomDepth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[roomDepth, 4.2]} />
        <meshBasicMaterial map={wallsTexture || undefined} side={THREE.DoubleSide} />
      </mesh>

      {/* Detail plaque mounted on the left wall */}
      <mesh position={[-2.45, 0.4, -roomDepth / 2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3.2, 1.8]} />
        <meshBasicMaterial map={plaqueTexture || undefined} transparent={true} />
      </mesh>

      {/* Right Wall (Holds interactive polaroids detailing memories) */}
      <mesh position={[2.5, 0, -roomDepth / 2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[roomDepth, 4.2]} />
        <meshBasicMaterial map={wallsTexture || undefined} side={THREE.DoubleSide} />
      </mesh>

      {/* Memory Wall Polaroid doodle mounted on the right wall */}
      <WallItem
        title={roomTitle}
        subtitle={roomSubtitle}
        caption={memoryCaption}
        easterEgg={easterEggMessage}
        isSpecialPhotoBooth={roomIndex === 0} // Make first date a custom photo booth snapshot
        photoPath={photoPath}
        onClicked={() => {
          // Compute the world position of this wall item
          const worldPos: [number, number, number] = [2.45, 0.4, segmentZ + (-roomDepth / 2)];
          onItemFocused(worldPos, roomIndex);
        }}
        position={[2.45, 0.4, -roomDepth / 2]}
        rotation={[0, -Math.PI / 2, 0]}
      />

      {/* Solid black ink guidelines framing each room segment end to add comic/storybook pages division depth */}
      <mesh position={[0, -2.1, -roomDepth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, roomDepth]} />
        <meshBasicMaterial color="#FFFBEF" />
      </mesh>

      <mesh position={[0, 2.1, -roomDepth / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, roomDepth]} />
        <meshBasicMaterial color="#FFFBEF" />
      </mesh>

      {/* Floor / ceiling grid divider line rings */}
      <mesh position={[0, -2.09, -roomDepth]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 0.08]} />
        <meshBasicMaterial color="#1A1A2E" opacity={0.65} transparent={true} />
      </mesh>

      {/* If this is the LAST ROOM, render the cute Love Letter stand/interactive table */}
      {roomIndex === 3 && (
        <group position={[0, -1.0, -roomDepth + 2.5]}>
          {/* Circular pedestal stand */}
          <mesh rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.7, 0.8, 1.4, 32]} />
            <meshBasicMaterial color="#F7C5C5" />
          </mesh>

          {/* pedestal top sketch outline */}
          <mesh position={[0, 0.701, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.71]} />
            <meshBasicMaterial map={letterStandTexture || undefined} />
          </mesh>

          {/* Floating red origami love letter on pedestal */}
          <mesh
            ref={letterRef}
            position={[0, 0.95, 0]}
            rotation={[0.3, Math.PI / 4, 0]}
            onPointerOver={() => setLetterHovered(true)}
            onPointerOut={() => setLetterHovered(false)}
          onClick={(e) => {
              e.stopPropagation();
              // Compute world position of the letter pedestal
              const letterWorldPos: [number, number, number] = [0, -1.0 + 0.95, segmentZ + (-roomDepth + 2.5)];
              onLetterFocused(letterWorldPos);
            }}
          >
            <boxGeometry args={isMobile ? [0.65, 0.22, 0.45] : [0.45, 0.15, 0.3]} />
            <meshBasicMaterial color={letterHovered ? "#E8A0A0" : "#F7C5C5"} />
          </mesh>

          {/* Heart indicator over the pedestal */}
          <mesh ref={heartRef} position={[0, 1.35, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.1]} />
            <meshBasicMaterial color="#E8A0A0" />
          </mesh>
        </group>
      )}
    </group>
  );
}
