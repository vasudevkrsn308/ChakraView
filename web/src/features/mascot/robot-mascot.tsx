"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/logo";
import type { BufferGeometry, Material } from "three";

/**
 * ChakraView's 3D robot (owner, 2026-12-06): an original six-legged robot in glossy white with a
 * black visor, built from simple shapes and lit like a product shot. Its head and glowing eyes
 * follow the cursor, it blinks, floats gently and its chest light breathes. three.js loads lazily
 * on the client. Reduced motion: one still frame. No WebGL: the snake mark is shown instead.
 */
export function RobotMascot({ size = 360, label }: { size?: number; label?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    void Promise.all([import("three"), import("three/examples/jsm/environments/RoomEnvironment.js")]).then(
      ([THREE, { RoomEnvironment }]) => {
        if (disposed) return;
        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
          setFailed(true);
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(size, size);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.domElement.setAttribute("aria-hidden", "true");
        el.appendChild(renderer.domElement);

        const owned: { dispose(): void }[] = [];
        const keep = <T extends { dispose(): void }>(x: T) => (owned.push(x), x);

        const scene = new THREE.Scene();
        const pmrem = keep(new THREE.PMREMGenerator(renderer));
        const envTex = keep(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
        scene.environment = envTex;

        const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
        camera.position.set(0, 0.55, 7.4);
        camera.lookAt(0, 0.05, 0);

        const key = new THREE.DirectionalLight(0xffffff, 2.4);
        key.position.set(3, 5, 4);
        key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.radius = 6;
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xffffff, 1.6);
        rim.position.set(-4, 2, -3);
        scene.add(rim);
        scene.add(new THREE.AmbientLight(0xffffff, 0.25));

        // Materials
        const shell = keep(new THREE.MeshPhysicalMaterial({ color: 0xf4f4f2, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }));
        const joint = keep(new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.35, metalness: 0.6 }));
        const visorMat = keep(new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.05, metalness: 0.2, clearcoat: 1 }));
        const glow = keep(new THREE.MeshBasicMaterial({ color: 0xffffff }));
        const teal = keep(new THREE.MeshBasicMaterial({ color: 0x3fd0bd }));
        const ox = keep(new THREE.MeshPhysicalMaterial({ color: 0x7a1e1e, roughness: 0.3, clearcoat: 1 }));
        const shadowMat = keep(new THREE.ShadowMaterial({ opacity: 0.22 }));

        const robot = new THREE.Group();
        scene.add(robot);
        const mesh = (g: BufferGeometry, m: Material) => {
          keep(g);
          const x = new THREE.Mesh(g, m);
          x.castShadow = true;
          return x;
        };

        // Floor that only shows the soft shadow
        const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(3, 48)), shadowMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -1.48;
        floor.receiveShadow = true;
        scene.add(floor);

        // Body (floats as a whole)
        const bodyGroup = new THREE.Group();
        robot.add(bodyGroup);
        const torso = mesh(new THREE.CylinderGeometry(0.6, 0.74, 0.86, 48), shell);
        torso.position.y = -0.38;
        bodyGroup.add(torso);
        const belt = mesh(new THREE.TorusGeometry(0.73, 0.06, 12, 64), joint);
        belt.rotation.x = Math.PI / 2;
        belt.position.y = -0.8;
        bodyGroup.add(belt);
        const chestFrame = mesh(new THREE.BoxGeometry(0.56, 0.42, 0.1), visorMat);
        chestFrame.position.set(0, -0.32, 0.64);
        chestFrame.rotation.x = -0.08;
        bodyGroup.add(chestFrame);
        const chest = mesh(new THREE.BoxGeometry(0.42, 0.28, 0.02), teal);
        chest.position.set(0, -0.32, 0.7);
        chest.rotation.x = -0.08;
        bodyGroup.add(chest);
        const badge = mesh(new THREE.CircleGeometry(0.07, 24), ox);
        badge.position.set(0.42, -0.12, 0.57);
        badge.rotation.y = 0.6;
        bodyGroup.add(badge);

        // Six legs with dark knees
        const legs: InstanceType<typeof THREE.Group>[] = [];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
          const leg = new THREE.Group();
          leg.position.set(Math.sin(a) * 0.66, -0.86, Math.cos(a) * 0.66);
          leg.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5);
          const knee = mesh(new THREE.SphereGeometry(0.13, 20, 16), joint);
          const shin = mesh(new THREE.CapsuleGeometry(0.16, 0.34, 8, 20), shell);
          shin.position.y = -0.3;
          leg.add(knee, shin);
          robot.add(leg);
          legs.push(leg);
        }

        // Arms with claw tips
        const arms: InstanceType<typeof THREE.Group>[] = [];
        for (const side of [-1, 1]) {
          const arm = new THREE.Group();
          arm.position.set(side * 0.7, -0.2, 0.1);
          const shoulder = mesh(new THREE.SphereGeometry(0.16, 20, 16), joint);
          const fore = mesh(new THREE.CapsuleGeometry(0.12, 0.34, 8, 20), shell);
          fore.position.set(side * 0.26, -0.08, 0.12);
          fore.rotation.z = side * 1.15;
          const tip = mesh(new THREE.SphereGeometry(0.1, 16, 12), joint);
          tip.position.set(side * 0.48, -0.18, 0.2);
          arm.add(shoulder, fore, tip);
          bodyGroup.add(arm);
          arms.push(arm);
        }

        // Head
        const head = new THREE.Group();
        head.position.y = 0.6;
        bodyGroup.add(head);
        const skull = mesh(new THREE.CapsuleGeometry(0.68, 0.62, 12, 48), shell);
        skull.rotation.z = Math.PI / 2;
        skull.scale.set(1, 1, 0.94);
        head.add(skull);
        const visor = mesh(new THREE.CapsuleGeometry(0.5, 0.66, 12, 48), visorMat);
        visor.rotation.z = Math.PI / 2;
        visor.scale.set(1, 1, 0.42);
        visor.position.z = 0.44;
        head.add(visor);
        for (const side of [-1, 1]) {
          const ear = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 40), joint);
          ear.rotation.z = Math.PI / 2;
          ear.position.x = side * 1.0;
          const ring = mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 40), shell);
          ring.rotation.y = Math.PI / 2;
          ring.position.x = side * 1.08;
          head.add(ear, ring);
        }
        const antenna = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 12), joint);
        antenna.position.set(0.25, 0.82, 0);
        const bulb = mesh(new THREE.SphereGeometry(0.07, 16, 12), teal);
        bulb.position.set(0.25, 1.0, 0);
        head.add(antenna, bulb);

        // Face on the visor: ring eyes (they look around) and a smile
        const faceGroup = new THREE.Group();
        faceGroup.position.z = 0.67;
        head.add(faceGroup);
        const eyes: InstanceType<typeof THREE.Mesh>[] = [];
        for (const side of [-1, 1]) {
          const eye = mesh(new THREE.TorusGeometry(0.12, 0.032, 12, 40), glow);
          eye.position.set(side * 0.26, 0.08, 0);
          eye.castShadow = false;
          faceGroup.add(eye);
          eyes.push(eye);
        }
        const smile = mesh(new THREE.TorusGeometry(0.13, 0.026, 10, 40, Math.PI), glow);
        smile.rotation.z = Math.PI;
        smile.position.set(0, -0.12, 0);
        smile.castShadow = false;
        faceGroup.add(smile);

        robot.rotation.y = -0.18;

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const target = { x: 0, y: 0 };
        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(window.innerWidth / 2, 1);
          const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(window.innerHeight / 2, 1);
          target.y = Math.max(-1, Math.min(1, dx)) * 0.5;
          target.x = Math.max(-1, Math.min(1, dy)) * 0.3;
        };

        const timer = new THREE.Timer();
        let nextBlink = 2.5;
        let raf = 0;
        let visible = true;
        const frame = () => {
          timer.update();
          const t = timer.getElapsed();
          // head + eyes follow, eyes lead slightly
          head.rotation.y += (target.y - head.rotation.y) * 0.08;
          head.rotation.x += (target.x - head.rotation.x) * 0.08;
          faceGroup.position.x += (target.y * 0.12 - faceGroup.position.x) * 0.15;
          faceGroup.position.y += (-target.x * 0.1 - faceGroup.position.y) * 0.15;
          // float + breathe
          bodyGroup.position.y = Math.sin(t * 1.6) * 0.05;
          robot.rotation.y = -0.18 + Math.sin(t * 0.5) * 0.06 + head.rotation.y * 0.2;
          arms.forEach((a, i) => (a.rotation.x = Math.sin(t * 1.6 + i * Math.PI) * 0.12));
          legs.forEach((l, i) => (l.position.y = -0.86 + Math.max(0, Math.sin(t * 3 + i)) * 0.02));
          const pulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2));
          teal.color.setRGB(0.25 * pulse, 0.82 * pulse, 0.74 * pulse);
          // blink
          if (t > nextBlink) {
            const k = (t - nextBlink) / 0.16;
            const s = k < 1 ? Math.abs(1 - 2 * k) : 1;
            eyes.forEach((e) => (e.scale.y = Math.max(0.08, s)));
            if (k >= 1) nextBlink = t + 2.5 + Math.random() * 3;
          }
          renderer.render(scene, camera);
          if (visible) raf = requestAnimationFrame(frame);
        };

        const io = new IntersectionObserver(([en]) => {
          visible = Boolean(en?.isIntersecting);
          if (visible && !reduce) {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
          }
        });

        if (reduce) {
          renderer.render(scene, camera);
        } else {
          window.addEventListener("pointermove", onMove, { passive: true });
          io.observe(el);
        }

        cleanup = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          window.removeEventListener("pointermove", onMove);
          owned.forEach((o) => o.dispose());
          renderer.dispose();
          renderer.domElement.remove();
        };
      },
      () => setFailed(true),
    );

    return () => {
      disposed = true;
      cleanup();
    };
  }, [size]);

  if (failed) return <Mark height={size} />;
  return <div ref={host} role={label ? "img" : undefined} aria-label={label} style={{ width: size, height: size }} />;
}
