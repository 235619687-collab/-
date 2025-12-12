import React, { useMemo, useRef } from 'react';
import { useFrame, extend, Object3DNode } from '@react-three/fiber';
import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { COLORS, CONFIG } from '../constants';

// Define Custom Shader Material
const FoliageMaterial = shaderMaterial(
  {
    uTime: 0,
    uMorphFactor: 0,
    uColorPrimary: COLORS.EMERALD_DEEP,
    uColorSecondary: COLORS.GOLD_METALLIC,
  },
  // Vertex Shader
  `
    uniform float uTime;
    uniform float uMorphFactor;
    
    attribute vec3 aScatterPos;
    attribute vec3 aTreePos;
    attribute float aRandom;
    attribute float aSize;

    varying float vRandom;
    varying float vAlpha;

    // Cubic Ease In Out for smoother transitions inside shader
    float cubicInOut(float t) {
      return t < 0.5
        ? 4.0 * t * t * t
        : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
    }

    void main() {
      vRandom = aRandom;
      
      // Calculate smooth interpolation
      float t = cubicInOut(uMorphFactor);
      
      // Add some noise/drift based on state
      vec3 noise = vec3(
        sin(uTime * 0.5 + aRandom * 10.0) * 0.2,
        cos(uTime * 0.3 + aRandom * 20.0) * 0.2,
        sin(uTime * 0.7 + aRandom * 5.0) * 0.2
      );
      
      // Drift is stronger when scattered
      vec3 drift = noise * (1.0 - t * 0.8); 

      // Mix positions
      vec3 currentPos = mix(aScatterPos, aTreePos, t);
      vec3 finalPos = currentPos + drift;

      vec4 modelViewPosition = modelViewMatrix * vec4(finalPos, 1.0);
      gl_Position = projectionMatrix * modelViewPosition;

      // Size attenuation
      float breathing = 1.0 + sin(uTime * 2.0 + aRandom * 100.0) * 0.2;
      gl_PointSize = aSize * (300.0 / -modelViewPosition.z) * breathing;
      
      // Fade out slightly when scattered for dreamy look
      vAlpha = 0.6 + 0.4 * t; 
    }
  `,
  // Fragment Shader
  `
    uniform vec3 uColorPrimary;
    uniform vec3 uColorSecondary;
    
    varying float vRandom;
    varying float vAlpha;

    void main() {
      // Circular particle
      vec2 xy = gl_PointCoord.xy - vec2(0.5);
      float ll = length(xy);
      if(ll > 0.5) discard;

      // Gradient from center (gold/light) to edge (emerald)
      float strength = 1.0 - (ll * 2.0);
      strength = pow(strength, 1.5);

      vec3 color = mix(uColorPrimary, uColorSecondary, strength * 0.5 + (vRandom * 0.1));
      
      // Add a sparkly core
      if (ll < 0.1) {
        color += vec3(0.5); 
      }

      gl_FragColor = vec4(color, vAlpha * strength);
    }
  `
);

extend({ FoliageMaterial });

// Add type definition for TS
declare module '@react-three/fiber' {
  interface ThreeElements {
    foliageMaterial: Object3DNode<THREE.ShaderMaterial, typeof FoliageMaterial> & {
      uTime?: number;
      uMorphFactor?: number;
      uColorPrimary?: THREE.Color;
      uColorSecondary?: THREE.Color;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      foliageMaterial: any;
    }
  }
}

interface FoliageProps {
  isTree: boolean;
}

const Foliage: React.FC<FoliageProps> = ({ isTree }) => {
  const materialRef = useRef<any>(null);
  
  // Pre-calculate positions
  const { positions, scatterPos, treePos, randoms, sizes } = useMemo(() => {
    const count = CONFIG.FOLIAGE_COUNT;
    const positions = new Float32Array(count * 3);
    const scatterPos = new Float32Array(count * 3);
    const treePos = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = Math.random();
      randoms[i] = r;
      sizes[i] = Math.random() * 0.5 + 0.5;

      // 1. SCATTERED: Random Sphere/Cloud
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = Math.cbrt(Math.random()) * CONFIG.SCATTER_RADIUS;
      
      scatterPos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      scatterPos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      scatterPos[i3 + 2] = radius * Math.cos(phi);

      // 2. TREE SHAPE: Cone
      // h goes from 0 to TREE_HEIGHT
      const hPercent = Math.random(); 
      // Bias h towards bottom for thicker base (simple linear distribution is cone volume)
      // Actually let's just do linear height for even distribution on surface
      const y = hPercent * CONFIG.TREE_HEIGHT - (CONFIG.TREE_HEIGHT / 2);
      
      // Cone radius at this height
      // At bottom (y = -H/2), radius = R_BASE
      // At top (y = H/2), radius = 0
      const currentRadius = (1.0 - hPercent) * CONFIG.TREE_RADIUS_BASE;
      
      // Random angle around cone
      const angle = Math.random() * Math.PI * 2;
      // Add thickness to the tree shell
      const shellOffset = Math.random() * 0.5; 
      
      treePos[i3] = (currentRadius + shellOffset) * Math.cos(angle);
      treePos[i3 + 1] = y;
      treePos[i3 + 2] = (currentRadius + shellOffset) * Math.sin(angle);
    }

    return { positions, scatterPos, treePos, randoms, sizes };
  }, []);

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uTime = state.clock.elapsedTime;
      
      // Manual lerp for morph factor
      const target = isTree ? 1 : 0;
      const speed = delta * CONFIG.ANIMATION_SPEED;
      
      if (materialRef.current.uMorphFactor < target) {
          materialRef.current.uMorphFactor = Math.min(target, materialRef.current.uMorphFactor + speed);
      } else if (materialRef.current.uMorphFactor > target) {
          materialRef.current.uMorphFactor = Math.max(target, materialRef.current.uMorphFactor - speed);
      }
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions} // Initial buffer, shader ignores this essentially uses aScatter/aTree
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScatterPos"
          count={scatterPos.length / 3}
          array={scatterPos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aTreePos"
          count={treePos.length / 3}
          array={treePos}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      {/* @ts-ignore */}
      <foliageMaterial 
        ref={materialRef} 
        transparent 
        depthWrite={false} 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default Foliage;