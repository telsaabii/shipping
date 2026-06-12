// Activates R3F's JSX augmentation for intrinsic elements (<group>, <primitive>).
// Type-only so it's fully erased at runtime — the Canvas already loads fiber.
import type {} from '@react-three/fiber'
import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Box3, Mesh, Vector3, type Object3D } from 'three'

type ModelProps = {
  url: string
  /** Fit the chosen native dimension to this many world units. */
  targetSize?: number
  /** Which native dimension maps to targetSize. Default 'max'. */
  fitAxis?: 'x' | 'y' | 'z' | 'max'
  /** 'base' sits the model on y=0; 'center' centers it. Default 'base'. */
  align?: 'base' | 'center'
  position?: [number, number, number]
  rotationY?: number
  /** Per-instance flat color override (traverses meshes, clones materials). */
  tint?: string
  /** Cast/receive shadows on every mesh (defaults: cast on, receive off). */
  castShadow?: boolean
  receiveShadow?: boolean
}

export function Model({
  url,
  targetSize,
  fitAxis = 'max',
  align = 'base',
  position = [0, 0, 0],
  rotationY = 0,
  tint,
  castShadow = true,
  receiveShadow = false,
}: ModelProps) {
  const { scene } = useGLTF(url)
  const { object, scale } = useMemo(() => {
    // clone(true) → repeated instances (containers, buildings) never share or
    // move a single object; each gets its own transform and (when tinted) material.
    const obj = scene.clone(true)
    const box = new Box3().setFromObject(obj)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    // Recenter X/Z, drop base to y=0 (native units; scaled by the wrapper below).
    obj.position.x -= center.x
    obj.position.z -= center.z
    obj.position.y -= align === 'base' ? box.min.y : center.y
    obj.traverse((o: Object3D) => {
      if (o instanceof Mesh) {
        o.castShadow = castShadow
        o.receiveShadow = receiveShadow
        if (tint && o.material) {
          o.material = o.material.clone()
          o.material.color?.set(tint)
        }
      }
    })
    const native = fitAxis === 'max' ? Math.max(size.x, size.y, size.z) : size[fitAxis]
    const s = targetSize && native > 0 ? targetSize / native : 1
    return { object: obj, scale: s }
  }, [scene, targetSize, fitAxis, align, tint, castShadow, receiveShadow])

  return (
    <group position={position} rotation-y={rotationY}>
      <group scale={scale}>
        <primitive object={object} />
      </group>
    </group>
  )
}
