'use client';

import { useRef, useState, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSketchTexture } from '../lib/useSketchTexture';

interface GuideCharacterProps {
  currentRoomIndex: number;
  guideSpeech: string;
  roomDepth: number;
  isUnlocked: boolean;
}

export default function GuideCharacter({
  currentRoomIndex,
  guideSpeech,
  roomDepth,
  isUnlocked,
}: GuideCharacterProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [speechText, setSpeechText] = useState('');
  const [waveCounter, setWaveCounter] = useState(0);

  // Sync speech bubble text upon new room transitions and trigger animations
  useEffect(() => {
    if (guideSpeech && isUnlocked) {
      const timer = setTimeout(() => {
        setSpeechText(guideSpeech);
        setWaveCounter((prev) => prev + 1);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [guideSpeech, currentRoomIndex, isUnlocked]);

  const [avatarImg, setAvatarImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.src = '/first-meet.jpg';
    img.onload = () => {
      setAvatarImg(img);
    };
  }, []);

  // Create wobbly sketch texture for the guide avatar sphere
  const sketchManager = useSketchTexture();
  const avatarTexture = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 120;
    canvas.height = 120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Draw sketchy background and face doodle representing Gio
    ctx.fillStyle = '#FFFBEF';
    ctx.fillRect(0, 0, 120, 120);

    // Sketchy avatar frame border
    sketchManager.drawWobblyRect(ctx, 4, 4, 112, 112, '#1A1A2E', undefined, 3);

    if (avatarImg) {
      // Draw image in a wobbly circular frame
      ctx.save();
      ctx.beginPath();
      ctx.arc(60, 60, 48, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avatarImg, 12, 12, 96, 96);
      ctx.restore();
    } else {
      // Fallback
      ctx.fillStyle = '#1A1A2E';
      ctx.font = '54px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏃‍♂️', 60, 60);
    }

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, [sketchManager, avatarImg]);

  // Float our cute Gio character relative to scroll position
  useFrame(() => {
    if (!meshRef.current) return;

    const time = Date.now() * 0.0015;

    // The guide character should float along the Z axis, staying just in front of the camera.
    // In our CameraRig, camera starts at Z = 6 and goes deeper as we scroll.
    // Let's attach the guide relative to camera so he floats beautifully in view!
    // Since we know camera.position is computed, we can smooth position the mesh ahead.
    const parentZ = -currentRoomIndex * roomDepth;
    
    // Float on the left side of the hallway
    meshRef.current.position.x = -1.25;
    meshRef.current.position.y = -0.65 + Math.sin(time * 1.5) * 0.08;
    // Hover just behind the active threshold so he can greet her
    meshRef.current.position.z = parentZ - 2.8 + Math.cos(time * 1.2) * 0.05;

    // Face the camera
    meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.15;
    meshRef.current.rotation.z = Math.cos(time * 0.7) * 0.08;
  });

  return (
    <group>
      {isUnlocked && (
        <mesh ref={meshRef}>
          <planeGeometry args={[1.0, 1.0]} />
          <meshBasicMaterial 
            map={avatarTexture || undefined} 
            transparent={true} 
            side={THREE.DoubleSide} 
          />
        </mesh>
      )}

      {/* Floating speech bubble 2D interface is rendered inside MemoryWorld overlay, keeping rendering super fast! */}
    </group>
  );
}
