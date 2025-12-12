import React from 'react';
import { PerspectiveCamera, OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { COLORS } from '../constants';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import Star from './Star';

interface SceneProps {
  isTree: boolean;
}

const Scene: React.FC<SceneProps> = ({ isTree }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 2, 25]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        maxPolarAngle={Math.PI / 2 + 0.1}
        minPolarAngle={Math.PI / 4}
        maxDistance={40}
        minDistance={10}
        autoRotate={isTree} // Rotate slowly when formed
        autoRotateSpeed={0.5}
      />

      {/* Lighting */}
      <ambientLight intensity={0.2} color={COLORS.EMERALD_DEEP} />
      
      {/* Key Light */}
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.5} 
        penumbra={1} 
        intensity={2} 
        color={COLORS.WHITE_WARM} 
        castShadow 
      />
      
      {/* Fill Light (Gold) */}
      <pointLight position={[-10, 5, -10]} intensity={1.5} color={COLORS.GOLD_ROSE} />

      {/* Environment Reflections */}
      <Environment preset="city" />

      {/* Content */}
      <group position={[0, -2, 0]}>
        <Foliage isTree={isTree} />
        <Ornaments isTree={isTree} />
        <Star isTree={isTree} />
        
        {/* Floor Shadows */}
        <ContactShadows 
            opacity={0.6} 
            scale={40} 
            blur={2} 
            far={10} 
            resolution={256} 
            color="#000000" 
        />
      </group>

      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom 
            luminanceThreshold={0.8} // Only very bright things glow
            mipmapBlur 
            intensity={1.5} 
            radius={0.6}
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </>
  );
};

export default Scene;