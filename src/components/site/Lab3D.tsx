"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/lib/icons";
import { Words } from "./Words";

/** Shishe serumi dhe kavanoz kremi në 3D, që rrotullohen me maus ose gisht. */
export function Lab3D() {
  const host = useRef<HTMLDivElement>(null);
  const modelRef = useRef<"serum" | "jar">("serum");
  const [model, setModel] = useState<"serum" | "jar">("serum");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    modelRef.current = model;
  }, [model]);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    (async () => {
      const THREE = await import("three");
      const el = host.current;
      if (!el || cancelled) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      cam.position.set(0, 0.35, 9.4);

      const env = new THREE.Scene();
      env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x4a3330, side: THREE.BackSide })));
      const panels: [number, number, number, number, number, number, number][] = [
        [0, 6, 0, 10, 4, 0xfff1ea, 3],
        [-7, 1, 2, 3, 8, 0xffffff, 2.2],
        [7, 2, -1, 3, 8, 0xffd9cc, 1.8],
        [0, 0, 8, 6, 3, 0xffffff, 1.2],
      ];
      panels.forEach(([x, y, z, w, h, c, i]) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        env.add(m);
      });
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(env, 0.04).texture;
      scene.add(new THREE.AmbientLight(0xffffff, 0.3));
      const key = new THREE.DirectionalLight(0xfff0e8, 1.4);
      key.position.set(4, 6, 5);
      scene.add(key);

      const V = (a: number[][]) => a.map(([x, y]) => new THREE.Vector2(x, y));
      const glass = new THREE.MeshPhysicalMaterial({ color: 0xfbeee9, roughness: 0.08, transmission: 1, thickness: 0.9, ior: 1.45, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, envMapIntensity: 1.4 });
      const rosegold = new THREE.MeshStandardMaterial({ color: 0xe0b49e, metalness: 1, roughness: 0.22, envMapIntensity: 1.25 });
      const label = () => {
        const c = document.createElement("canvas");
        c.width = 1024;
        c.height = 256;
        const g = c.getContext("2d")!;
        g.fillStyle = "#fcf7f3";
        g.fillRect(0, 0, 1024, 256);
        g.textAlign = "center";
        [256, 768].forEach((x) => {
          g.fillStyle = "#2a1c19";
          g.font = '600 92px "Playfair Display", Georgia, serif';
          g.fillText("H A E N", x, 148);
          g.fillStyle = "#c4675a";
          g.font = "700 22px Manrope, Arial";
          g.fillText("SEOUL  SKIN  ATELIER", x, 198);
        });
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return t;
      };

      const serum = new THREE.Group();
      serum.add(new THREE.Mesh(new THREE.LatheGeometry(V([[0, -1.6], [0.78, -1.6], [0.86, -1.5], [0.9, -1.3], [0.9, 0.55], [0.84, 0.8], [0.62, 1.02], [0.36, 1.12], [0.32, 1.2], [0.32, 1.38], [0, 1.38]]), 96), glass));
      serum.add(new THREE.Mesh(new THREE.LatheGeometry(V([[0, -1.5], [0.78, -1.5], [0.82, -1.3], [0.82, 0.35], [0, 0.35]]), 96), new THREE.MeshPhysicalMaterial({ color: 0xf2a68c, roughness: 0.15, transmission: 0.55, thickness: 1.5, ior: 1.35, transparent: true, opacity: 0.95 })));
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.5, 64), rosegold);
      collar.position.y = 1.55;
      serum.add(collar);
      serum.add(new THREE.Mesh(new THREE.LatheGeometry(V([[0, 1.8], [0.3, 1.8], [0.34, 1.95], [0.33, 2.3], [0.28, 2.5], [0.16, 2.62], [0, 2.65]]), 64), new THREE.MeshStandardMaterial({ color: 0x3b2421, roughness: 0.5 })));
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 2.6, 24), glass);
      pipe.position.y = 0.05;
      serum.add(pipe);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.915, 0.915, 0.9, 96, 1, true), new THREE.MeshStandardMaterial({ map: label(), roughness: 0.6 }));
      band.position.y = -0.45;
      serum.add(band);

      const jar = new THREE.Group();
      const ceramic = new THREE.MeshPhysicalMaterial({ color: 0xf6e2d8, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2 });
      jar.add(new THREE.Mesh(new THREE.LatheGeometry(V([[0, -1.2], [1.25, -1.2], [1.4, -1.05], [1.45, -0.6], [1.45, 0.55], [1.38, 0.7], [1.2, 0.72], [1.2, 0.9], [1.1, 0.9], [1.1, 0.55], [0, 0.55]]), 96), ceramic));
      const creamMat = new THREE.MeshPhysicalMaterial({ color: 0xfffaf6, roughness: 0.45, clearcoat: 0.4 });
      const cream = new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), creamMat);
      cream.scale.y = 0.28;
      cream.position.y = 0.6;
      jar.add(cream);
      const swirl = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.09, 16, 64), creamMat);
      swirl.rotation.x = Math.PI / 2;
      swirl.position.y = 0.86;
      jar.add(swirl);
      const lid = new THREE.Group();
      lid.add(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.55, 96), rosegold));
      const lidTop = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.5, 0.08, 96), rosegold);
      lidTop.position.y = 0.31;
      lid.add(lidTop);
      jar.add(lid);
      const jband = new THREE.Mesh(new THREE.CylinderGeometry(1.465, 1.465, 0.7, 96, 1, true), new THREE.MeshStandardMaterial({ map: label(), roughness: 0.6 }));
      jband.position.y = -0.25;
      jar.add(jband);
      jar.position.y = -0.2;

      const grp = new THREE.Group();
      grp.add(serum, jar);
      scene.add(grp);

      const dropMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transmission: 1, thickness: 0.4, ior: 1.33, clearcoat: 1 });
      const drops = Array.from({ length: 8 }, () => {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.06 + Math.random() * 0.09, 32, 32), dropMat);
        d.userData = { r: 2 + Math.random() * 0.9, a: Math.random() * 6.28, y: -1.2 + Math.random() * 2.8, s: 0.15 + Math.random() * 0.25 };
        scene.add(d);
        return d;
      });

      const sc = document.createElement("canvas");
      sc.width = sc.height = 256;
      const sg = sc.getContext("2d")!;
      const gr = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, "rgba(59,36,33,.42)");
      gr.addColorStop(1, "rgba(59,36,33,0)");
      sg.fillStyle = gr;
      sg.fillRect(0, 0, 256, 256);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = -1.95;
      scene.add(sh);

      let drag = false,
        px = 0,
        vel = 0.004,
        rotY = 0.6,
        visible = true,
        mix = 0,
        raf = 0;
      const cv = renderer.domElement;
      const down = (e: PointerEvent) => {
        drag = true;
        px = e.clientX;
        cv.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - px;
        px = e.clientX;
        rotY += dx * 0.01;
        vel = dx * 0.0012;
      };
      const up = () => (drag = false);
      cv.addEventListener("pointerdown", down);
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", up);
      cv.addEventListener("pointercancel", up);
      const io = new IntersectionObserver((es) => (visible = es[0].isIntersecting));
      io.observe(cv);
      const size = () => {
        const w = el.clientWidth,
          h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        cam.position.z = w < 460 ? 11 : 9.4;
        cam.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(size);
      ro.observe(el);
      size();
      const clock = new THREE.Clock();
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        const t = clock.getElapsedTime();
        mix += ((modelRef.current === "jar" ? 1 : 0) - mix) * 0.08;
        serum.scale.setScalar(Math.max(0.001, 1 - mix));
        jar.scale.setScalar(Math.max(0.001, mix));
        serum.visible = mix < 0.99;
        jar.visible = mix > 0.01;
        if (!drag) {
          vel += (0.004 - vel) * 0.02;
          rotY += reduce ? 0 : vel;
        }
        grp.rotation.y = rotY;
        grp.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.08;
        lid.position.y = 1.05 + (reduce ? 0.4 : (Math.sin(t * 0.8) * 0.5 + 0.5) * 0.9);
        lid.rotation.z = (reduce ? 0 : Math.sin(t * 0.8)) * 0.12;
        sh.scale.setScalar(1 - grp.position.y * 0.6);
        drops.forEach((d) => {
          const u = d.userData as { r: number; a: number; y: number; s: number };
          u.a += reduce ? 0 : u.s * 0.01;
          d.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t + u.a) * 0.12, Math.sin(u.a) * u.r);
        });
        renderer.render(scene, cam);
      };
      loop();
      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        renderer.dispose();
        cv.remove();
      };
    })().catch(() => setFailed(true));
    return () => {
      cancelled = true;
      stop();
    };
  }, []);

  return (
    <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
      <div className="md:col-span-4">
        <p className="eyebrow rv">
          <Icon name="drop" size="sm" /> Brenda shishes
        </p>
        <h2 className="split mt-5 font-display text-[clamp(34px,4.4vw,56px)] leading-[1.04]">
          <Words text="Shikojeni nga çdo kënd." />
          <em className="text-rose">
            <Words text="Dijeni çfarë vini në lëkurë." base={0.25} />
          </em>
        </h2>
        <p className="rv mt-6 max-w-[380px] text-[16px] leading-[1.8] text-soft">
          Për çdo produkt ju tregojmë përbërësit kryesorë dhe çfarë bëjnë. Pa fjalë boshe marketingu.
        </p>
        <div className="rv mt-8 inline-flex rounded-full bg-paper/70 p-1.5 backdrop-blur">
          {(["serum", "jar"] as const).map((k) => (
            <button key={k} onClick={() => setModel(k)} className={`h-11 rounded-full px-6 text-[14px] font-semibold transition ${model === k ? "bg-ink text-paper" : "text-soft"}`}>
              {k === "serum" ? "Serum" : "Krem"}
            </button>
          ))}
        </div>
        <p className="rv mt-5 flex items-center gap-2.5 text-[13px] font-semibold text-soft">
          <Icon name="rotate" size="sm" /> Tërhiqeni për ta rrotulluar
        </p>
      </div>
      <div className="relative h-[380px] md:col-span-5 md:h-[580px]">
        <div ref={host} className="lab3d absolute inset-0">
          {failed && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/img/packaging.jpg" alt="" className="h-full w-full rounded-[28px] object-cover" />
          )}
        </div>
      </div>
      <div className="snap -mx-5 gap-3 px-5 md:col-span-3 md:mx-0 md:block md:space-y-3 md:px-0">
        {[
          ["leaf", "Heartleaf", "Qetëson skuqjet dhe forcon barrierën."],
          ["drop", "Acid hialuronik", "Tërheq dhe mban ujin në lëkurë."],
          ["pore", "BHA 2%", "Hyn në pore dhe i pastron nga brenda."],
          ["sun", "Niacinamid", "Njëtrajtëson tonin, zbeh njollat."],
        ].map(([i, t, d], k) => (
          <div key={t} className="rv glass flex w-[78%] gap-4 rounded-[22px] p-5 sm:w-[46%] md:w-auto" style={{ ["--d" as string]: `${0.1 + k * 0.08}s` }}>
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-rose text-white">
              <Icon name={i} size="sm" />
            </span>
            <div>
              <p className="font-display text-[19px] font-semibold leading-tight">{t}</p>
              <p className="mt-1 text-[14px] leading-snug text-soft">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
