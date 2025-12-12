import * as THREE from 'three';

export enum AppState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE'
}

export interface DualPosition {
  treePosition: THREE.Vector3;
  scatterPosition: THREE.Vector3;
  rotationSpeed: THREE.Vector3;
  scale: number;
  type: 'GIFT' | 'ORB';
  color: THREE.Color;
}

export interface FoliageUniforms {
  uTime: { value: number };
  uMorphFactor: { value: number };
  uColorPrimary: { value: THREE.Color };
  uColorSecondary: { value: THREE.Color };
}