"use client";

import { useEffect, useRef, useState } from "react";
import { Mark } from "@/components/brand/logo";

/**
 * ChakraView's 3D robot (owner, 2026-12-06): an original six-legged robot in oxblood, built from
 * simple shapes. Its head turns toward the cursor. three.js loads only on the client, lazily.
 * Reduced motion: the robot is drawn once and stays still. No WebGL: the snake mark is shown.
 */
export function RobotMascot({ size = 112 }: { size?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    void import("three").then((THREE) => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(size, size);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      renderer.domElement.setAttribute("aria-hidden", "true");

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, 0.35, 6.2);
      camera.lookAt(0, 0.1, 0);

      scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a2a, 1.6));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(2.5, 3, 4);
      scene.add(key);

      // Materials: oxblood body, graphite joints, black screen, off-white face, teal chest light.
      const body = new THREE.MeshStandardMaterial({ color: 0x7a1e1e, roughness: 0.38, metalness: 0.05 });
      const dark = new THREE.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 0.5 });
      const screen = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.2, metalness: 0.1 });
      const face = new THREE.MeshBasicMaterial({ color: 0xf2f2f3 });
      const chest = new THREE.MeshBasicMaterial({ color: 0x36a99b });
      const owned: { dispose(): void }[] = [body, dark, screen, face, chest];
      const geo = <T extends { dispose(): void }>(g: T) => (owned.push(g), g);

      const robot = new THREE.Group();
      scene.add(robot);

      // Torso
      const torso = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.62, 0.72, 0.9, 32)), body);
      torso.position.y = -0.35;
      robot.add(torso);
      const panel = new THREE.Mesh(geo(new THREE.BoxGeometry(0.46, 0.34, 0.06)), chest);
      panel.position.set(0, -0.3, 0.66);
      robot.add(panel);

      // Six legs around the base
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const leg = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.17, 0.42, 6, 16)), body);
        leg.position.set(Math.sin(a) * 0.78, -1.02, Math.cos(a) * 0.78);
        leg.rotation.set(Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45);
        robot.add(leg);
      }

      // Arms
      for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.13, 0.32, 6, 16)), dark);
        arm.position.set(side * 0.82, -0.25, 0.12);
        arm.rotation.z = side * 1.1;
        robot.add(arm);
      }

      // Head (turns toward the cursor)
      const head = new THREE.Group();
      head.position.y = 0.62;
      robot.add(head);
      const skull = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.7, 0.55, 8, 32)), body);
      skull.rotation.z = Math.PI / 2;
      skull.scale.set(1, 1, 0.92);
      head.add(skull);
      const visor = new THREE.Mesh(geo(new THREE.CapsuleGeometry(0.42, 0.5, 8, 32)), screen);
      visor.rotation.z = Math.PI / 2;
      visor.scale.set(1, 1, 0.35);
      visor.position.z = 0.5;
      head.add(visor);
      for (const side of [-1, 1]) {
        const eye = new THREE.Mesh(geo(new THREE.TorusGeometry(0.13, 0.03, 8, 32)), face);
        eye.position.set(side * 0.27, 0.08, 0.66);
        head.add(eye);
        const ear = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 32)), dark);
        ear.rotation.z = Math.PI / 2;
        ear.position.set(side * 1.02, 0, 0);
        head.add(ear);
      }
      const smile = new THREE.Mesh(geo(new THREE.TorusGeometry(0.14, 0.028, 8, 32, Math.PI)), face);
      smile.rotation.z = Math.PI;
      smile.position.set(0, -0.12, 0.66);
      head.add(smile);

      robot.rotation.y = -0.25;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        target.y = Math.max(-0.9, Math.min(0.9, dx * 2.4));
        target.x = Math.max(-0.5, Math.min(0.5, dy * 1.6));
      };

      let raf = 0;
      const frame = () => {
        head.rotation.y += (target.y - head.rotation.y) * 0.12;
        head.rotation.x += (target.x - head.rotation.x) * 0.12;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };

      if (reduce) {
        renderer.render(scene, camera);
      } else {
        window.addEventListener("pointermove", onMove, { passive: true });
        raf = requestAnimationFrame(frame);
      }

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
        owned.forEach((o) => o.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }, () => setFailed(true));

    return () => {
      disposed = true;
      cleanup();
    };
  }, [size]);

  if (failed) return <Mark height={Math.round(size * 0.6)} />;
  return <div ref={host} style={{ width: size, height: size }} />;
}
