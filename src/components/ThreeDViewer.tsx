import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture, PerspectiveCamera, Center } from "@react-three/drei";
import { Suspense, useRef, useMemo, Component, type ReactNode } from "react";
import * as THREE from "three";

interface ThreeDViewerProps {
    image?: string;
}

const BackgroundRemovalMaterial = ({ texture }: { texture: THREE.Texture }) => {
    const shaderArgs = useMemo(() => ({
        uniforms: {
            uTexture: { value: texture },
            uThreshold: { value: 0.95 },
            uSmoothing: { value: 0.05 },
        },
        vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
        fragmentShader: `
      uniform sampler2D uTexture;
      uniform float uThreshold;
      uniform float uSmoothing;
      varying vec2 vUv;
      void main() {
        vec4 color = texture2D(uTexture, vUv);
        float brightness = (color.r + color.g + color.b) / 3.0;
        float alpha = 1.0 - smoothstep(uThreshold - uSmoothing, uThreshold, brightness);
        gl_FragColor = vec4(color.rgb, color.a * alpha);
        if (gl_FragColor.a < 0.01) discard;
      }
    `
    }), [texture]);

    return <shaderMaterial
        args={[shaderArgs]}
        transparent={true}
        side={THREE.DoubleSide}
    />;
};

const FloatingImage = ({ url }: { url: string }) => {
    const meshRef = useRef<THREE.Mesh>(null!);
    const texture = useTexture(url);

    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.colorSpace = THREE.SRGBColorSpace;

    useFrame((state) => {
        const { mouse } = state;
        if (meshRef.current) {
            const targetRotationX = -mouse.y * 0.3;
            const targetRotationY = mouse.x * 0.3;

            meshRef.current.rotation.x = THREE.MathUtils.lerp(
                meshRef.current.rotation.x,
                targetRotationX,
                0.08
            );
            meshRef.current.rotation.y = THREE.MathUtils.lerp(
                meshRef.current.rotation.y,
                targetRotationY,
                0.08
            );

            meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
        }
    });

    return (
        <mesh ref={meshRef}>
            <planeGeometry args={[2.4, 3.2]} />
            <BackgroundRemovalMaterial texture={texture} />
        </mesh>
    );
};

class TextureErrorBoundary extends Component<
    { fallback: ReactNode; children: ReactNode },
    { hasError: boolean }
> {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error: unknown) {
        console.warn("3D viewer texture failed, falling back to image:", error);
    }

    render() {
        if (this.state.hasError) return this.props.fallback;
        return this.props.children;
    }
}

const FlatFallback = ({ image }: { image: string }) => (
    <div className="w-full h-[500px] flex items-center justify-center bg-muted/30">
        <img src={image} alt="" className="max-h-full max-w-full object-contain" />
    </div>
);

const ThreeDViewer = ({ image }: ThreeDViewerProps) => {
    if (!image) return null;

    const chrome = (
        <>
            <div className="absolute inset-0 z-0 bg-radial-gradient from-primary/5 to-transparent pointer-events-none" />
            <div className="absolute top-6 left-6 z-10 pointer-events-none">
                <div className="flex flex-col gap-1">
                    <span className="text-[8px] tracking-[0.4em] uppercase text-primary font-bold">Atelier View</span>
                    <div className="w-8 h-px bg-primary/30" />
                </div>
            </div>
            <div className="absolute inset-12 border border-primary/5 pointer-events-none" />
        </>
    );

    return (
        <div className="w-full h-[500px] bg-transparent rounded-lg overflow-hidden relative group cursor-none">
            <TextureErrorBoundary key={image} fallback={<FlatFallback image={image} />}>
                {chrome}
                <Canvas gl={{ alpha: true }}>
                    <PerspectiveCamera makeDefault position={[0, 0, 4]} fov={45} />
                    <Suspense fallback={null}>
                        <Center>
                            <FloatingImage url={image} />
                        </Center>
                    </Suspense>
                </Canvas>
            </TextureErrorBoundary>
        </div>
    );
};

export default ThreeDViewer;
