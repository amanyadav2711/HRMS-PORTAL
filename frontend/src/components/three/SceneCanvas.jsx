import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
// Demand rendering avoids a continuous loop; no auto-rotation or motion.
export default function SceneCanvas({ children }) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [4, 3, 5], fov: 40 }}
      fallback={<p>WebGL is unavailable. Use the accompanying text view.</p>}
    >
      <ambientLight intensity={1} />
      <directionalLight position={[3, 4, 5]} intensity={2} />
      <OrbitControls enablePan={false} enableDamping={false} />
      {children}
    </Canvas>
  );
}
