import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COLORS, CONFIG } from '../constants';

interface StarProps {
  isTree: boolean;
}

const Star: React.FC<StarProps> = ({ isTree }) => {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  // Initial random position for scatter
  const scatterPos = new THREE.Vector3(0, 10, 0); 
  // Top of the tree
  const treePos = new THREE.Vector3(0, CONFIG.TREE_HEIGHT / 2 + 0.5, 0);
  
  const currentPos = useRef(new THREE.Vector3().copy(scatterPos));

  useFrame((state, delta) => {
    const targetPos = isTree ? treePos : scatterPos;
    
    // Lerp position
    currentPos.current.lerp(targetPos, delta * CONFIG.ANIMATION_SPEED);
    
    if (groupRef.current) {
        // Floating motion
        const floatY = isTree ? 0 : Math.sin(state.clock.elapsedTime) * 1;
        
        groupRef.current.position.copy(currentPos.current);
        groupRef.current.position.y += floatY;
        
        // Rotate star
        groupRef.current.rotation.y += delta * 0.5;
        groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }

    // Pulsate light intensity
    if (lightRef.current) {
        lightRef.current.intensity = 2 + Math.sin(state.clock.elapsedTime * 3) * 0.5;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Visual Star */}
      <mesh>
        <octahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial 
            color={COLORS.GOLD_METALLIC} 
            emissive={COLORS.GOLD_METALLIC}
            emissiveIntensity={2}
            roughness={0}
            metalness={1}
        />
      </mesh>
      
      {/* Inner Glow */}
      <mesh scale={0.5}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="white" />
      </mesh>

      {/* Light Source */}
      <pointLight 
        ref={lightRef} 
        distance={20} 
        decay={2} 
        color={COLORS.GOLD_ROSE} 
      />
    </group>
  );
};

export default Star;