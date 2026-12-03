'use client'

import { Suspense, ReactNode, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Stars, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { fitDistance } from '@/lib/cameraFit'

function starLightColor(specType: string | null): THREE.Color {
  const t = (specType ?? 'G')[0].toUpperCase()
  const map: Record<string, string> = {
    O: '#88aaff', B: '#b0ccff', A: '#f0f4ff',
    F: '#fff8e0', G: '#fff0c0', K: '#ffd080', M: '#ff9040',
  }
  return new THREE.Color(map[t] ?? map['G'])
}

// Backs the camera off when the viewer is tall and narrow (a phone), so the planet is never cropped.
function FitCamera({ base }: { base: number }) {
  const camera = useThree((state) => state.camera)
  const width  = useThree((state) => state.size.width)
  const height = useThree((state) => state.size.height)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- three.js cameras are mutable by design
    camera.position.z = fitDistance(width / height, base)
    camera.updateProjectionMatrix()
  }, [camera, width, height, base])
  return null
}

export interface PlanetSceneProps {
  children: ReactNode
  hostSpecType?: string | null
  fill?: boolean
  className?: string
}

export function PlanetScene({
  children,
  hostSpecType = 'G',
  fill = false,
  className,
}: PlanetSceneProps) {
  const lightColor = starLightColor(hostSpecType)

  return (
    <div
      className={className}
      style={fill ? { width: '100%', height: '100%' } : { width: 96, height: 96 }}
    >
      <Canvas
        camera={{ position: [0, 0, fill ? 10 : 5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        {fill && <FitCamera base={10} />}
        <Stars radius={80} depth={50} count={4000} factor={3} fade speed={0.6} />
        <ambientLight intensity={0.22} />
        <directionalLight
          color={lightColor}
          intensity={2.2}
          position={[3, 2, 4]}
        />
        <Suspense fallback={null}>
          {children}
        </Suspense>
        <OrbitControls
          enableZoom={fill}
          enablePan={false}
          autoRotate={false}
          minDistance={fill ? 4 : 3}
          maxDistance={fill ? 30 : 10}
        />
      </Canvas>
    </div>
  )
}
