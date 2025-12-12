import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CONFIG, COLORS } from '../constants';
import { DualPosition } from '../types';

interface OrnamentsProps {
  isTree: boolean;
}

const Ornaments: React.FC<OrnamentsProps> = ({ isTree }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const giftMeshRef = useRef<THREE.InstancedMesh>(null);

  // Generate data for Orbs and Gifts
  const { orbsData, giftsData } = useMemo(() => {
    const orbs: DualPosition[] = [];
    const gifts: DualPosition[] = [];

    // Helper to generate tree position
    const getTreePos = (yMin: number, yMax: number, radiusScale: number) => {
        const y = THREE.MathUtils.lerp(yMin, yMax, Math.random());
        const hPercent = (y + CONFIG.TREE_HEIGHT / 2) / CONFIG.TREE_HEIGHT;
        const r = (1.0 - hPercent) * CONFIG.TREE_RADIUS_BASE * radiusScale; // Slightly inside foliage
        const angle = Math.random() * Math.PI * 2;
        return new THREE.Vector3(r * Math.cos(angle), y, r * Math.sin(angle));
    };

    // Helper to generate scatter position
    const getScatterPos = () => {
        const r = CONFIG.SCATTER_RADIUS * 0.8;
        return new THREE.Vector3(
            (Math.random() - 0.5) * r * 2,
            (Math.random() - 0.5) * r * 2,
            (Math.random() - 0.5) * r * 2
        );
    };

    for (let i = 0; i < CONFIG.ORNAMENT_COUNT; i++) {
      const isGift = Math.random() > 0.7; // 30% gifts
      const data: DualPosition = {
        treePosition: getTreePos(-CONFIG.TREE_HEIGHT/2, CONFIG.TREE_HEIGHT/2 * 0.8, 0.9),
        scatterPosition: getScatterPos(),
        rotationSpeed: new THREE.Vector3(
            Math.random() * 2, Math.random() * 2, Math.random() * 2
        ),
        scale: isGift ? Math.random() * 0.5 + 0.3 : Math.random() * 0.4 + 0.2,
        type: isGift ? 'GIFT' : 'ORB',
        color: isGift 
            ? (Math.random() > 0.5 ? COLORS.RED_VELVET : COLORS.GOLD_ROSE)
            : (Math.random() > 0.6 ? COLORS.GOLD_METALLIC : COLORS.EMERALD_LIGHT)
      };

      if (isGift) gifts.push(data);
      else orbs.push(data);
    }
    return { orbsData: orbs, giftsData: gifts };
  }, []);

  // Update Logic
  const tempObj = new THREE.Object3D();
  const currentMorphFactor = useRef(0);

  useFrame((state, delta) => {
    // Smooth transition logic
    const target = isTree ? 1 : 0;
    const speed = delta * (CONFIG.ANIMATION_SPEED * 0.8); // Ornaments move slightly slower/heavier
    
    if (currentMorphFactor.current < target) {
        currentMorphFactor.current = Math.min(target, currentMorphFactor.current + speed);
    } else if (currentMorphFactor.current > target) {
        currentMorphFactor.current = Math.max(target, currentMorphFactor.current - speed);
    }

    const t = THREE.MathUtils.smoothstep(currentMorphFactor.current, 0, 1);

    // Update Orbs
    if (meshRef.current) {
        orbsData.forEach((data, i) => {
            // Lerp Position
            tempObj.position.lerpVectors(data.scatterPosition, data.treePosition, t);
            
            // Add floaty movement when scattered
            if (t < 0.99) {
                tempObj.position.y += Math.sin(state.clock.elapsedTime + i) * 0.02 * (1-t);
                tempObj.rotation.x += data.rotationSpeed.x * delta * (1-t);
                tempObj.rotation.y += data.rotationSpeed.y * delta * (1-t);
            } else {
                // Stabilize rotation when in tree
                tempObj.rotation.set(0,0,0);
            }
            
            tempObj.scale.setScalar(data.scale);
            tempObj.updateMatrix();
            meshRef.current!.setMatrixAt(i, tempObj.matrix);
        });
        meshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update Gifts
    if (giftMeshRef.current) {
        giftsData.forEach((data, i) => {
             tempObj.position.lerpVectors(data.scatterPosition, data.treePosition, t);
             
             // Gifts tumble more
             if (t < 0.99) {
                tempObj.position.y += Math.cos(state.clock.elapsedTime * 0.5 + i) * 0.03 * (1-t);
                tempObj.rotation.x += data.rotationSpeed.x * delta * 0.5;
                tempObj.rotation.z += data.rotationSpeed.z * delta * 0.5;
             } else {
                 // Gifts align slightly to gravity but keep some jaunty angles
                 tempObj.rotation.set(0, data.rotationSpeed.y, 0);
             }

             tempObj.scale.setScalar(data.scale);
             tempObj.updateMatrix();
             giftMeshRef.current!.setMatrixAt(i, tempObj.matrix);
        });
        giftMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  // Color initialization
  useLayoutEffect(() => {
    if (meshRef.current) {
        orbsData.forEach((data, i) => meshRef.current!.setColorAt(i, data.color));
        meshRef.current.instanceColor!.needsUpdate = true;
    }
    if (giftMeshRef.current) {
        giftsData.forEach((data, i) => giftMeshRef.current!.setColorAt(i, data.color));
        giftMeshRef.current.instanceColor!.needsUpdate = true;
    }
  }, [orbsData, giftsData]);

  return (
    <group>
        {/* ORBS */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, orbsData.length]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial 
            roughness={0.1} 
            metalness={0.9} 
            envMapIntensity={1.5}
        />
      </instancedMesh>

      {/* GIFTS */}
      <instancedMesh
        ref={giftMeshRef}
        args={[undefined, undefined, giftsData.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
            roughness={0.4} 
            metalness={0.3}
            envMapIntensity={0.8}
        />
      </instancedMesh>
    </group>
  );
};

export default Ornaments;