"use client";

import { useEffect, useRef, useCallback } from "react";
import * as THREE from "three";
import { pass } from "three/tsl";
import { PostProcessing, WebGPURenderer } from "three/webgpu";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";
import { WorldManager } from "@/engine/world/WorldManager";
import { SpatialController } from "@/engine/camera/SpatialController";
import { ArcaneWorld } from "@/engine/world/collections/ArcaneWorld";
import { getActiveCollection } from "@/collections/registry";
import { useWorldStore } from "@/stores/useWorldStore";
import { useSignalStore } from "@/stores/useSignalStore";
import { AlienForm } from "@/engine/objects/AlienForm";
import type { CollectionDefinition } from "@/collections/types";

export function WorldCanvas(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<WebGPURenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const worldManagerRef = useRef<WorldManager | null>(null);
  const spatialRef = useRef<SpatialController | null>(null);
  const postRef = useRef<PostProcessing | null>(null);
  const timerRef = useRef<THREE.Timer>(new THREE.Timer());
  const rafRef = useRef<number>(0);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());

  const setWorldLoaded = useWorldStore((s) => s.setWorldLoaded);
  const setActiveCollection = useWorldStore((s) => s.setActiveCollection);
  const setActiveZone = useWorldStore((s) => s.setActiveZone);
  const setHoveredProduct = useWorldStore((s) => s.setHoveredProduct);

  // Signal tracking refs
  const signalIncrementTime = useSignalStore((s) => s.incrementTime);
  const signalAddHover = useSignalStore((s) => s.addProductHover);
  const signalCanReveal = useSignalStore((s) => s.canRevealEasterEgg);
  const signalSetRevealed = useSignalStore((s) => s.setEasterEggRevealed);
  const easterEggRef = useRef<AlienForm | null>(null);
  const easterEggRevealedRef = useRef(false);

  const checkProductHover = useCallback((): void => {
    const camera = cameraRef.current;
    const world = worldManagerRef.current?.getWorld();
    if (!camera || !world) return;

    raycasterRef.current.setFromCamera(mouseRef.current, camera);

    const products = world.getAllProducts();
    const meshes = products.map((p) => p.mesh).filter(Boolean);
    const intersects = raycasterRef.current.intersectObjects(meshes, true);

    for (const product of products) {
      product.isHovered = false;
    }

    if (intersects.length > 0) {
      const hit = intersects[0]!;
      let obj: THREE.Object3D | null = hit.object;
      while (obj && !obj.userData?.slug) {
        obj = obj.parent;
      }
      if (obj?.userData?.slug) {
        const slug = obj.userData.slug as string;
        const product = products.find((p) => p.definition.slug === slug);
        if (product) {
          product.isHovered = true;
          setHoveredProduct(product.definition.slug);
          signalAddHover(product.definition.slug);
          return;
        }
      }
    }

    setHoveredProduct(null);
  }, [setHoveredProduct, signalAddHover]);

  const initWorld = useCallback(
    async (collection: CollectionDefinition): Promise<void> => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Renderer
      const renderer = new WebGPURenderer({
        canvas,
        antialias: true,
        alpha: false,
      });
      await renderer.init();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      rendererRef.current = renderer;

      // Scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(collection.theme.fogColor);
      scene.fog = new THREE.FogExp2(
        new THREE.Color(collection.theme.fogColor).getHex(),
        collection.theme.fogDensity,
      );
      sceneRef.current = scene;

      // Camera
      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        200,
      );
      cameraRef.current = camera;

      // Spatial controller — smooth mouse + scroll navigation
      const spatial = new SpatialController(camera);
      spatial.setHome(
        new THREE.Vector3(0, 0, 8),
        new THREE.Vector3(0, 0, -15),
      );
      spatial.setBounds(-20, 8);
      spatial.attach(canvas);
      spatialRef.current = spatial;

      // World Manager
      const worldManager = new WorldManager(scene);
      worldManagerRef.current = worldManager;

      const world = await worldManager.loadWorld(collection);

      if (world.activeZone) {
        setActiveZone(world.activeZone.definition.slug);
      }

      // Post-processing
      try {
        const post = new PostProcessing(renderer);
        const scenePass = pass(scene, camera);
        const scenePassColor = scenePass.getTextureNode("output");
        const bloomPass = bloom(scenePassColor, 0.6, 0.3, 0.15);
        post.outputNode = scenePassColor.add(bloomPass);
        postRef.current = post;
      } catch {
        console.warn("[VOID] Bloom not available in world");
      }

      setActiveCollection(collection.slug);
      setWorldLoaded(true);
    },
    [setWorldLoaded, setActiveCollection, setActiveZone],
  );

  useEffect(() => {
    const collection = getActiveCollection();
    if (!collection) {
      console.error("[VOID] No active collection found");
      return;
    }

    let disposed = false;

    void initWorld(collection).then(() => {
      if (disposed) return;

      const tick = (): void => {
        if (disposed) return;

        timerRef.current.update();
        const elapsed = timerRef.current.getElapsed();
        const delta = Math.min(timerRef.current.getDelta(), 0.05);

        // Update spatial camera
        spatialRef.current?.update(delta);

        // Notify world of camera position for color shuffling
        if (cameraRef.current) {
          const world = worldManagerRef.current?.getWorld();
          if (world instanceof ArcaneWorld) {
            world.onCameraMove(cameraRef.current.position.z);
          }
        }

        // Update world
        worldManagerRef.current?.update(elapsed);

        // Product hover detection
        checkProductHover();

        // Signal: track exploration time
        signalIncrementTime(delta);

        // Easter egg: check conditions and reveal Gant Spectre
        if (!easterEggRevealedRef.current && signalCanReveal()) {
          easterEggRevealedRef.current = true;
          signalSetRevealed();
          // Create the hidden piece
          if (sceneRef.current) {
            const ghostColor = new THREE.Color("#22D3EE");
            const ghost = new AlienForm(ghostColor, 1.0, 9999);
            ghost.group.position.set(-2, -6, -18);
            ghost.group.name = "piece-gant-spectre";
            ghost.group.userData = { type: "product", slug: "gant-spectre", zone: "zone-abime" };
            sceneRef.current.add(ghost.group);
            easterEggRef.current = ghost;
            console.log("[VOID] Easter egg revealed: Gant Spectre");
          }
        }

        // Update easter egg form if it exists
        if (easterEggRef.current) {
          easterEggRef.current.update(elapsed);
          easterEggRef.current.group.rotation.y = elapsed * 0.1;
        }

        // Render
        if (postRef.current) {
          postRef.current.render();
        } else if (
          rendererRef.current &&
          sceneRef.current &&
          cameraRef.current
        ) {
          rendererRef.current.render(sceneRef.current, cameraRef.current);
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    });

    const handleResize = (): void => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };

    const handleMouseMove = (e: MouseEvent): void => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      spatialRef.current?.detach();
      postRef.current?.dispose();
      worldManagerRef.current?.dispose();
      rendererRef.current?.dispose();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [initWorld, checkProductHover, signalIncrementTime, signalCanReveal, signalSetRevealed]);

  return (
    <canvas
      ref={canvasRef}
      className="void-canvas"
      style={{ cursor: "none" }}
    />
  );
}
