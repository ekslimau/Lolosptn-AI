/*
 * Gerak halaman (Lenis + GSAP ScrollTrigger). Hanya dimuat lewat import() dari PageFx.
 * Semua tween memakai gsap.from: tanpa JS atau dengan hemat gerak, siswa melihat keadaan akhir.
 * Hero dan angka hasil hitungan tidak pernah dianimasikan.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function startPageMotion(): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const lenis = new Lenis({ anchors: true, stopInertiaOnNavigate: true });
    const raf = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const all = (fx: string) => gsap.utils.toArray<Element>(`[data-fx="${fx}"]`);
    // Hanya yang masih di bawah layar: yang sudah terlihat tidak boleh berkedip hilang
    const below = (fx: string) =>
      all(fx).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.9);
    const once = (trigger: Element, start = "top 88%") => ({ trigger, start, once: true });

    for (const el of below("rise")) {
      gsap.from(el, { y: 16, opacity: 0, duration: 0.5, ease: "power3.out", scrollTrigger: once(el) });
    }
    for (const el of below("line")) {
      gsap.from(el, {
        strokeDashoffset: 1,
        duration: 0.7,
        delay: 0.15,
        ease: "power2.inOut",
        scrollTrigger: once(el),
      });
    }
    for (const el of below("stamp")) {
      gsap.from(el, {
        // 1.02: lebih besar membuat tanda sudut melewati lebar layar
        scale: 1.02,
        opacity: 0,
        duration: 0.35,
        ease: "back.out(2)",
        scrollTrigger: once(el, "top 85%"),
      });
    }
    const marks = below("mark");
    if (marks.length > 0) {
      gsap.from(marks, {
        scale: 0.15,
        opacity: 0,
        duration: 0.28,
        stagger: 0.08,
        scrollTrigger: once(marks[0].closest("table") ?? marks[0], "top 75%"),
      });
    }
    const bubbles = all("bubble");
    if (bubbles.length > 0) {
      gsap.from(bubbles, {
        scale: 0,
        stagger: 0.2,
        ease: "none",
        scrollTrigger: {
          trigger: bubbles[0].closest("section"),
          start: "top 80%",
          end: "center 45%",
          scrub: true,
        },
      });
    }

    // Tinggi halaman berubah (accordion, font): hitung ulang posisi pemicu
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    observer.observe(document.body);

    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  });

  return () => mm.revert();
}
