import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace, Vector3 } from 'three';
import { architectureNodes, architectureEdges, layerColors, simulationPath } from './architecture';
function FlowParticle() {
  const mesh = useRef();
  useFrame(({ clock }) => {
    const progress = (clock.elapsedTime * 0.65) % (simulationPath.length - 1);
    const index = Math.floor(progress);
    const start = architectureNodes.find((n) => n.id === simulationPath[index]).position;
    const end = architectureNodes.find((n) => n.id === simulationPath[index + 1]).position;
    mesh.current.position.lerpVectors(new Vector3(...start), new Vector3(...end), progress - index);
    mesh.current.position.y += 0.7;
  });
  return (
    <mesh ref={mesh}>
      <sphereGeometry args={[0.12, 12, 12]} />
      <meshBasicMaterial color="#f59e0b" />
    </mesh>
  );
}
function NodeLabel({ name }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 80;
    const context = canvas.getContext('2d');
    context.fillStyle = '#172a46';
    context.fillRect(0, 0, 512, 80);
    context.fillStyle = '#ffffff';
    context.font = '600 42px sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(name, 256, 40);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [name]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, 1, 0]} scale={[4.8, 0.75, 1]}>
      <spriteMaterial map={texture} depthTest={false} toneMapped={false} />
    </sprite>
  );
}
function ServiceNode({ node, selected, onSelect }) {
  const [hover, setHover] = useState(false);
  return (
    <group position={node.position}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
        }}
        onPointerOut={() => setHover(false)}
        scale={selected || hover ? 1.08 : 1}
      >
        <boxGeometry args={[1.35, 0.7, 1]} />
        <meshStandardMaterial
          color={layerColors[node.layer]}
          roughness={0.5}
          metalness={0.12}
          emissive={selected ? '#1e40af' : '#000000'}
          emissiveIntensity={0.3}
        />
      </mesh>
      {(selected || hover) && <NodeLabel name={node.name} />}
    </group>
  );
}
function Workforce({ animate }) {
  const group = useRef();
  const { invalidate } = useThree();
  useFrame(({ clock }) => {
    if (animate) group.current.position.y = Math.sin(clock.elapsedTime * 0.7) * 0.06;
  });
  return (
    <group
      ref={group}
      onPointerMove={(e) => {
        if (animate) {
          group.current.rotation.y = e.point.x * 0.035;
          invalidate();
        }
      }}
      onPointerOut={() => {
        group.current.rotation.y = 0;
        invalidate();
      }}
    >
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[2.4, 2.5, 0.2, 6]} />
        <meshStandardMaterial color="#334c7a" roughness={0.7} />
      </mesh>
      {[-1.2, 0, 1.2].map((x, index) => (
        <group key={x} position={[x, 0, index === 1 ? -0.7 : 0.4]}>
          <mesh position={[0, 0.48, 0]}>
            <sphereGeometry args={[0.24, 16, 16]} />
            <meshStandardMaterial color={index === 1 ? '#a5b4fc' : '#60a5fa'} />
          </mesh>
          <mesh>
            <capsuleGeometry args={[0.25, 0.4, 4, 12]} />
            <meshStandardMaterial color={index === 1 ? '#6366f1' : '#2563eb'} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[1.3 + i * 0.3, -0.2 + i * 0.15, -1]}>
          <boxGeometry args={[0.2, 0.4 + i * 0.3, 0.2]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
      ))}
    </group>
  );
}
export default function InteractiveScene({
  mode = 'architecture',
  selected,
  onSelect,
  simulate = false,
  reduced = false,
  dark = false,
  reset = 0,
  zoom = 1,
}) {
  const workforce = mode === 'workforce';
  return (
    <Canvas
      key={`${reset}-${zoom}`}
      frameloop={!reduced && (simulate || workforce) ? 'always' : 'demand'}
      dpr={[1, 1.5]}
      camera={{
        position: workforce ? [4 / zoom, 3 / zoom, 5 / zoom] : [9 / zoom, 11 / zoom, 13 / zoom],
        fov: workforce ? 35 : 42,
      }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      fallback={<p>WebGL unavailable. Use the static view below.</p>}
    >
      <color attach="background" args={[dark ? '#111e33' : '#f3f7ff']} />
      <ambientLight intensity={1.5} />
      <directionalLight position={[4, 8, 6]} intensity={2.5} />
      {workforce ? (
        <Workforce animate={!reduced} />
      ) : (
        <>
          <group position={[0, 0, -0.5]}>
            {architectureEdges.map(([from, to, type], index) => (
              <Line
                key={index}
                points={[
                  architectureNodes.find((n) => n.id === from).position,
                  architectureNodes.find((n) => n.id === to).position,
                ]}
                color={
                  type === 'Feign'
                    ? '#818cf8'
                    : type === 'Route' || type === 'HTTP'
                      ? '#60a5fa'
                      : '#94a3b8'
                }
                lineWidth={type === 'Feign' ? 2 : 1}
                dashed={['Discovery', 'Configuration', 'Tracing'].includes(type)}
                dashSize={0.16}
                gapSize={0.12}
              />
            ))}
            {architectureNodes.map((node) => (
              <ServiceNode
                key={node.id}
                node={node}
                selected={node.id === selected}
                onSelect={onSelect}
              />
            ))}
            {simulate && !reduced && <FlowParticle />}
          </group>
        </>
      )}
      <OrbitControls
        enablePan={false}
        enableDamping={false}
        minDistance={workforce ? 3 : 6}
        maxDistance={workforce ? 12 : 28}
        maxPolarAngle={Math.PI / 2.1}
      />
    </Canvas>
  );
}
