"use client";

import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { AlienForm } from "@/engine/objects/AlienForm";
import type { PieceDefinition } from "@/collections/types";

/** Exposed API for parent to control the scene */
export interface ProductSceneAPI {
  setColor: (hex: string) => void;
  sweepColor: (hex: string) => void;
  pulseAcquire: () => void;
  flyToCamera: () => void;
}

interface ProductSceneProps {
  piece: PieceDefinition;
}

export const ProductScene = forwardRef<ProductSceneAPI, ProductSceneProps>(
  function ProductScene({ piece }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const dataRef = useRef<{
      alienForm: AlienForm;
      particleMat: THREE.PointsMaterial;
      lights: THREE.PointLight[];
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      setColor: (hex: string) => {
        const data = dataRef.current;
        if (!data) return;
        const target = new THREE.Color(hex);
        data.alienForm.setColor(target);
        gsap.to(data.particleMat.color, {
          r: target.r, g: target.g, b: target.b, duration: 0.8,
        });
        for (const light of data.lights) {
          gsap.to(light.color, {
            r: target.r, g: target.g, b: target.b, duration: 0.8,
          });
        }
        const bgTarget = new THREE.Color(hex).multiplyScalar(0.08);
        gsap.to(data.scene.background as THREE.Color, {
          r: bgTarget.r, g: bgTarget.g, b: bgTarget.b, duration: 0.8,
        });
      },

      sweepColor: (hex: string) => {
        const data = dataRef.current;
        if (!data) return;
        const target = new THREE.Color(hex);

        // Flash white then settle
        data.alienForm.setColor(new THREE.Color(0xffffff));
        setTimeout(() => {
          data.alienForm.setColor(target);
        }, 120);

        // Particles + lights follow
        gsap.to(data.particleMat.color, {
          r: target.r, g: target.g, b: target.b, duration: 1.0, delay: 0.3,
        });
        for (let l = 0; l < data.lights.length; l++) {
          gsap.to(data.lights[l]!.color, {
            r: target.r, g: target.g, b: target.b, duration: 0.6, delay: 0.2 + l * 0.15,
          });
        }
        const bgTarget = new THREE.Color(hex).multiplyScalar(0.08);
        gsap.to(data.scene.background as THREE.Color, {
          r: bgTarget.r, g: bgTarget.g, b: bgTarget.b, duration: 1.4,
        });
      },

      pulseAcquire: () => {
        const data = dataRef.current;
        if (!data) return;
        const g = data.alienForm.group;
        gsap.to(g.position, {
          z: 1.2, duration: 0.6, ease: "power4.in", yoyo: true, repeat: 1,
        });
        gsap.to(g.scale, {
          x: 1.3, y: 1.3, z: 1.3, duration: 0.6, ease: "power4.in", yoyo: true, repeat: 1,
        });
      },

      flyToCamera: () => {
        const data = dataRef.current;
        if (!data) return;
        const g = data.alienForm.group;
        gsap.to(g.position, { z: 3.5, duration: 0.9, ease: "power4.in" });
        gsap.to(g.scale, { x: 4, y: 4, z: 4, duration: 0.9, ease: "power4.in" });
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      let disposed = false;
      const color = new THREE.Color(piece.universeColor ?? "#FFFFFF");
      const bgColor = new THREE.Color(piece.universeBg ?? "#0A0A0A");

      // Renderer
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Scene
      const scene = new THREE.Scene();
      scene.background = bgColor;
      scene.fog = new THREE.FogExp2(bgColor.getHex(), 0.035);

      // Camera
      const camera = new THREE.PerspectiveCamera(
        55, canvas.clientWidth / canvas.clientHeight, 0.1, 100,
      );
      camera.position.set(0, 0, 4);

      // ── Main Alien Form ──
      const seed = piece.slug.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
      const alienForm = new AlienForm(color, 2.5, seed);
      scene.add(alienForm.group);

      // ── Particles ──
      const pCount = 200;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 15;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 15;
        pPos[i * 3 + 2] = (Math.random() - 0.5) * 15;
      }
      pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
      const particleMat = new THREE.PointsMaterial({
        color, size: 0.03, transparent: true, opacity: 0.5,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const particles = new THREE.Points(pGeo, particleMat);
      scene.add(particles);

      // ── Lighting ──
      const ambient = new THREE.AmbientLight(0xffffff, 0.2);
      scene.add(ambient);
      const mainLight = new THREE.PointLight(color, 3, 15, 1.5);
      mainLight.position.set(2, 3, 3);
      scene.add(mainLight);
      const fillLight = new THREE.PointLight(color, 1.5, 10, 2);
      fillLight.position.set(-3, -2, 2);
      scene.add(fillLight);
      const lights = [mainLight, fillLight];

      // Store refs
      dataRef.current = { alienForm, particleMat, lights, renderer, scene };

      // ── Entrance animation ──
      camera.position.z = 0.5;
      alienForm.group.scale.setScalar(0.01);
      gsap.to(camera.position, { z: 4, duration: 2.0, ease: "power3.out" });
      gsap.to(alienForm.group.scale, {
        x: 1, y: 1, z: 1, duration: 1.8, ease: "elastic.out(1, 0.5)",
      });

      // ── Mouse parallax ──
      const mouse = { x: 0, y: 0 };
      const onMouse = (e: MouseEvent): void => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      };
      window.addEventListener("mousemove", onMouse);

      // ── Render loop ──
      const clock = new THREE.Clock();
      const tick = (): void => {
        if (disposed) return;
        const elapsed = clock.getElapsedTime();

        // Slow tumble
        alienForm.group.rotation.y = elapsed * 0.15;
        alienForm.group.rotation.x = Math.sin(elapsed * 0.1) * 0.15;

        // Breathing, spikes, membrane, fragments
        alienForm.update(elapsed);

        // Mouse parallax
        camera.position.x += (mouse.x * 0.6 - camera.position.x) * 0.03;
        camera.position.y += (mouse.y * 0.4 - camera.position.y) * 0.03;
        camera.lookAt(0, 0, 0);

        particles.rotation.y = elapsed * 0.02;

        renderer.render(scene, camera);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);

      // Resize
      const onResize = (): void => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);
      requestAnimationFrame(() => onResize());

      return () => {
        disposed = true;
        window.removeEventListener("mousemove", onMouse);
        window.removeEventListener("resize", onResize);
        alienForm.dispose();
        renderer.dispose();
        scene.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            if (child.material instanceof THREE.Material) child.material.dispose();
          }
        });
        dataRef.current = null;
      };
    }, [piece]);

    return (
      <canvas
        ref={canvasRef}
        className="h-full w-full"
        style={{ display: "block" }}
      />
    );
  },
);
