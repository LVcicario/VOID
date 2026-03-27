"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import Link from "next/link";

const PARTICLE_COUNT = 800;

export default function NotFoundPage(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      50, window.innerWidth / window.innerHeight, 0.1, 100,
    );
    camera.position.z = 3;

    // ── The dying form: starts as a solid AlienForm-like shape ──
    const coreGeo = new THREE.IcosahedronGeometry(0.5, 2);
    // Deform it
    const pos = coreGeo.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const noise = Math.sin(x * 7) * Math.cos(y * 5) * Math.sin(z * 6) * 0.12;
      const dir = new THREE.Vector3(x, y, z).normalize();
      pos.setX(i, x + dir.x * noise);
      pos.setY(i, y + dir.y * noise);
      pos.setZ(i, z + dir.z * noise);
    }
    pos.needsUpdate = true;
    coreGeo.computeVertexNormals();

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xc026d3,
      emissive: 0xc026d3,
      emissiveIntensity: 0.5,
      metalness: 0.3,
      roughness: 0.7,
      flatShading: true,
      transparent: true,
      opacity: 1,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    // Wireframe shell
    const shellGeo = new THREE.IcosahedronGeometry(0.65, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0xc026d3,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    scene.add(shell);

    // ── Particles that the form will decompose into ──
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    const opacities = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Start at center (the form's position)
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 0.3 + Math.random() * 0.2;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Outward velocity (will activate during decomposition)
      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;

      opacities[i] = 0;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xc026d3,
      size: 0.015,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particles.visible = false;
    scene.add(particles);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.15);
    scene.add(ambient);
    const light = new THREE.PointLight(0xc026d3, 2, 10, 1.5);
    light.position.set(1, 2, 2);
    scene.add(light);

    // ── Animation timeline ──
    // 0-2s: form floats peacefully
    // 2-5s: form dissolves into particles
    // 5s+: particles drift forever
    const startTime = Date.now();
    const DISSOLVE_START = 2000;
    const DISSOLVE_DURATION = 3000;

    const clock = new THREE.Clock();
    const mouse = { x: 0, y: 0 };
    const onMouse = (e: MouseEvent): void => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouse);

    const tick = (): void => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      const timeSinceStart = Date.now() - startTime;

      // Camera parallax
      camera.position.x += (mouse.x * 0.3 - camera.position.x) * 0.03;
      camera.position.y += (mouse.y * 0.2 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      // Phase 1: form floats
      core.rotation.y = elapsed * 0.2;
      core.rotation.x = Math.sin(elapsed * 0.15) * 0.2;
      shell.rotation.y = -elapsed * 0.1;
      core.position.y = Math.sin(elapsed * 0.5) * 0.05;

      // Phase 2: dissolve
      if (timeSinceStart > DISSOLVE_START) {
        const dissolveProgress = Math.min(
          1,
          (timeSinceStart - DISSOLVE_START) / DISSOLVE_DURATION,
        );

        // Core fades out
        coreMat.opacity = 1 - dissolveProgress;
        shellMat.opacity = 0.15 * (1 - dissolveProgress);
        coreMat.emissiveIntensity = 0.5 * (1 - dissolveProgress);

        // Core shrinks
        const shrink = 1 - dissolveProgress * 0.5;
        core.scale.setScalar(shrink);
        shell.scale.setScalar(shrink);

        // Particles emerge
        particles.visible = true;
        particleMat.opacity = dissolveProgress * 0.6;

        // Move particles outward
        const pPos = particleGeo.attributes.position!;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const speed = dissolveProgress * 0.003;
          pPos.setX(i, pPos.getX(i) + velocities[i * 3]! * 60 * speed);
          pPos.setY(i, pPos.getY(i) + velocities[i * 3 + 1]! * 60 * speed);
          pPos.setZ(i, pPos.getZ(i) + velocities[i * 3 + 2]! * 60 * speed);
        }
        pPos.needsUpdate = true;
      }

      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    const onResize = (): void => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-black">
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Text — appears at the bottom */}
      <div className="absolute inset-x-0 bottom-12 z-10 flex flex-col items-center gap-4">
        <p className="font-mono text-[11px] italic text-white/25">
          Cette page n&apos;existe pas. Cette piece, si.
        </p>
        <Link
          href="/monde"
          className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--void-color-accent)]/40 transition-all duration-500 hover:tracking-[0.5em] hover:text-[var(--void-color-accent)]"
        >
          Entrer dans le monde
        </Link>
      </div>
    </main>
  );
}
