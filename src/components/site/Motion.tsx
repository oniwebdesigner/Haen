"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { useStore } from "./Store";

/** Scroll i butë, kursori, vija e progresit, animacionet kur shfaqen seksionet. */
export function Motion() {
  const path = usePathname();
  const { panel } = useStore();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) {
      const l = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
      lenis.current = l;
      let id = 0;
      const raf = (t: number) => {
        l.raf(t);
        id = requestAnimationFrame(raf);
      };
      id = requestAnimationFrame(raf);
      return () => {
        cancelAnimationFrame(id);
        l.destroy();
        lenis.current = null;
      };
    }
  }, []);

  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true });
  }, [path]);

  useEffect(() => {
    if (panel) {
      lenis.current?.stop();
      document.body.classList.add("noscroll");
    } else {
      lenis.current?.start();
      document.body.classList.remove("noscroll");
    }
  }, [panel]);

  // shfaq elementet kur hyjnë në ekran
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    const scan = () => document.querySelectorAll(".rv:not(.in), .split:not(.in), .imgrv:not(.in)").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [path]);

  // vija e progresit dhe paralaksi
  useEffect(() => {
    const prog = document.getElementById("prog");
    const on = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (prog) prog.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
      document.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
        const r = el.parentElement!.getBoundingClientRect();
        el.style.transform = `translateY(${(r.top + r.height / 2 - innerHeight / 2) * -0.08}px)`;
      });
    };
    addEventListener("scroll", on, { passive: true });
    on();
    return () => removeEventListener("scroll", on);
  }, [path]);

  // kursori, efekti 3D në karta dhe butonat magnetikë
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cur = document.getElementById("cur");
    let mx = -100,
      my = -100,
      cx = -100,
      cy = -100,
      id = 0;
    const move = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!cur) return;
      cur.style.opacity = "1";
      const t = e.target as HTMLElement;
      if (!t.closest) return;
      const img = t.closest(".card a.zoom, [data-concern], .lab3d");
      cur.classList.toggle("big", !!img);
      cur.textContent = img ? (t.closest(".lab3d") ? "Rrotullo" : "Shiko") : "";
      const el = t.closest<HTMLElement>("[data-tilt]");
      document.querySelectorAll<HTMLElement>("[data-tilt].tilting").forEach((x) => {
        if (x !== el) {
          x.classList.remove("tilting");
          x.style.transform = "";
        }
      });
      if (el) {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add("tilting");
        el.style.transform = `perspective(1000px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
      }
      const m = t.closest<HTMLElement>(".btn");
      document.querySelectorAll<HTMLElement>(".btn.mag").forEach((x) => {
        if (x !== m) {
          x.classList.remove("mag");
          x.style.translate = "";
        }
      });
      if (m) {
        const r = m.getBoundingClientRect();
        m.classList.add("mag");
        m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.15}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
      }
    };
    const leave = () => cur && (cur.style.opacity = "0");
    const loop = () => {
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      if (cur) cur.style.transform = `translate(${cx}px,${cy}px)`;
      id = requestAnimationFrame(loop);
    };
    addEventListener("mousemove", move);
    document.addEventListener("mouseleave", leave);
    id = requestAnimationFrame(loop);
    return () => {
      removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <>
      <div id="prog" />
      <div id="cur" />
    </>
  );
}

/** Hyrja me logo, vetëm herën e parë në çdo vizitë. */
export function Preloader() {
  useEffect(() => {
    const pre = document.getElementById("pre");
    if (!pre) return;
    const t1 = setTimeout(() => pre.classList.add("go"), 1500);
    const t2 = setTimeout(() => {
      pre.remove();
      document.documentElement.classList.remove("pl");
    }, 2600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `try{var r=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!sessionStorage.getItem('haen-pre')&&!r){sessionStorage.setItem('haen-pre','1');document.documentElement.classList.add('pl');var d=document.createElement('div');d.id='pre';d.innerHTML='<p class="font-display text-[46px] tracking-[0.4em]">HAEN</p><p class="mt-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-paper/60">Seoul Skin Atelier, Tiranë</p><div class="bar"><i></i></div>';document.body.appendChild(d)}}catch(e){}`,
      }}
    />
  );
}
