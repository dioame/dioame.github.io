"use client";

import { useEffect } from "react";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

export default function GsapInit() {
  useEffect(() => {
    const api = getGsap();
    if (!api) return;
    const { gsap, ScrollTrigger } = api;

    if (prefersReducedMotion()) {
      gsap.set(
        ".section-reveal, .reveal-up, .reveal-left, .reveal-scale, .stagger-item",
        { clearProps: "all", opacity: 1, y: 0, x: 0, scale: 1 },
      );
      gsap.set(".line-mask > span", { y: 0 });
      return;
    }

    // Generic section fades
    gsap.utils.toArray<HTMLElement>(".section-reveal, .reveal-up").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          toggleActions: "play none none none",
        },
      });
    });

    gsap.utils.toArray<HTMLElement>(".reveal-left").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        x: 0,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });
    });

    gsap.utils.toArray<HTMLElement>(".reveal-scale").forEach((el) => {
      gsap.to(el, {
        opacity: 1,
        scale: 1,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });
    });

    // Stagger groups — ScrollTrigger.batch (showcase pattern: progressive enter)
    gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
      const items = gsap.utils.toArray<HTMLElement>(
        group.querySelectorAll(".stagger-item"),
      );
      gsap.set(items, { opacity: 0, y: 36 });

      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: "expo.out",
            overwrite: true,
          });
        },
      });
    });

    // Line mask reveals (kinetic type) — skip hero (handles its own entrance)
    gsap.utils
      .toArray<HTMLElement>("main .line-mask > span")
      .filter((span) => !span.closest("#home"))
      .forEach((span) => {
        gsap.to(span, {
          y: 0,
          duration: 0.95,
          ease: "power4.out",
          scrollTrigger: {
            trigger: span.parentElement,
            start: "top 90%",
            toggleActions: "play none none none",
          },
        });
      });

    // Dark section color shift for navbar cue
    const darkSections = gsap.utils.toArray<HTMLElement>("[data-theme='dark']");
    darkSections.forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: "top 80px",
        end: "bottom 80px",
        onEnter: () => document.documentElement.classList.add("on-dark"),
        onEnterBack: () => document.documentElement.classList.add("on-dark"),
        onLeave: () => document.documentElement.classList.remove("on-dark"),
        onLeaveBack: () => document.documentElement.classList.remove("on-dark"),
      });
    });

    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return null;
}
