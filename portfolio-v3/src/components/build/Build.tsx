"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { BuildEngine, Rect } from "@/lib/build/engine";
import { NIGHT_FROM, stages, type Stage } from "@/lib/build/stages";
import { publicOrg, resume, site, workExperience } from "@/lib/content";

const last = stages.length - 1;

function Skills({ rows }: { rows: NonNullable<Stage["rows"]> }) {
  return (
    <dl className="mt-6 border-t border-line">
      {rows.map((r) => (
        <div key={r.label} className="grid grid-cols-[7rem_1fr] gap-3 border-b border-line py-2.5">
          <dt className="text-soft">{r.label}</dt>
          <dd className="font-medium">{r.skills.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

function Apps({ apps }: { apps: NonNullable<Stage["apps"]> }) {
  return (
    <ul className="mt-5 flex flex-wrap gap-4">
      {apps.map((a) => (
        <li key={a.title}>
          <a
            href={a.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${a.title} on Google Play`}
            className="focus-ring group block w-22 rounded-2xl text-center"
          >
            <Image
              src={`/images/icons/${a.icon}.jpg`}
              alt=""
              width={256}
              height={256}
              className="app-icon size-22 rounded-2xl transition-transform duration-200 group-hover:-translate-y-1"
            />
            <span className="mt-2 block text-sm font-medium leading-tight group-hover:underline">{a.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Links({ links }: { links: NonNullable<Stage["links"]> }) {
  return (
    <ul className="mt-4">
      {links.map((l) => (
        <li key={l.title}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-ring group inline-flex min-h-11 flex-wrap items-center gap-x-2 rounded"
          >
            <span className="inline-flex items-center gap-1 font-semibold underline decoration-accent decoration-2 underline-offset-4">
              {l.title}
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </span>
            <span className="text-soft">{l.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Extra({ id }: { id: string }) {
  if (id === "plans")
    return (
      <>
      <div className="mt-6 flex items-center gap-4">
        <Image
          src="/images/profile.png"
          alt=""
          width={495}
          height={470}
          priority
          className="portrait size-24 rounded-md object-cover object-[44%_0]"
        />
        <p>
          <span className="block text-lg font-semibold">{site.legalName}</span>
          <span className="block text-soft">Full-stack developer, 7+ years</span>
        </p>
      </div>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
        <a
          href="#groundwork"
          className="focus-ring inline-flex min-h-12 items-center gap-2 rounded-md bg-accent px-6 font-semibold text-white transition-colors hover:bg-accent-deep"
        >
          Start building
          <ArrowDown className="size-4" aria-hidden />
        </a>
      </div>
      </>
    );
  if (id === "groundwork")
    return (
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end">
        <Image
          src="/images/profile.png"
          alt={`Portrait of ${site.fullName}`}
          width={495}
          height={470}
          className="portrait aspect-[4/5] w-full max-w-72 shrink-0 rounded-md object-cover object-[46%_0] sm:w-60"
        />
        <dl className="space-y-3">
          <div>
            <dt className="text-soft">Shipped</dt>
            <dd className="font-medium">
              A considerable number of web and mobile apps
            </dd>
          </div>
          <div>
            <dt className="text-soft">Credentials</dt>
            <dd className="font-medium">
              BS Information Technology, Caraga State University. {resume.certification.title}, DICT and CSC.
            </dd>
          </div>
          <div>
            <dt className="text-soft">Published</dt>
            <dd>
              <a
                href={resume.publication.href}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-ring rounded font-medium underline decoration-accent decoration-2 underline-offset-4"
              >
                IEEE Xplore
              </a>
            </dd>
          </div>
        </dl>
      </div>
    );
  if (id === "track-record")
    return (
      <ol className="mt-5 border-t border-line">
        {workExperience.map((r) => (
          <li key={r.id} className="border-b border-line py-2.5">
            <p className="flex flex-wrap justify-between gap-x-4">
              <span className="font-semibold">{r.position}</span>
              <span className="text-soft">{r.period}</span>
            </p>
            <p className="text-soft">{publicOrg(r.organization)}</p>
          </li>
        ))}
      </ol>
    );
  if (id === "contact")
    return (
      <>
        <a
          href={`mailto:${site.email}?subject=${encodeURIComponent("Project enquiry")}`}
          className="focus-ring mt-7 inline-flex min-h-14 max-w-full items-center rounded-md bg-accent px-5 py-3 text-[clamp(1rem,4.4vw,1.125rem)] font-semibold text-white transition-colors hover:bg-accent-deep"
        >
          {site.email}
        </a>
        <p className="mt-5 text-soft">
          Or message{" "}
          <a href={`tel:${site.phoneTel}`} className="focus-ring rounded font-semibold text-fg">
            {site.phone}
          </a>
          . Please message before calling.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 border-t border-line pt-3 font-semibold">
          {[
            ["GitHub", site.github],
            ["LinkedIn", site.linkedin],
            ["Facebook", site.codingPage],
            ["Rendovations", site.rendovations],
          ].map(([label, href]) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="focus-ring inline-flex min-h-11 items-center rounded hover:underline">
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link prefetch={false} href="/resume" className="focus-ring inline-flex min-h-11 items-center rounded hover:underline">
              Resume
            </Link>
          </li>
          <li>
            <Link prefetch={false} href="/cover-letter" className="focus-ring inline-flex min-h-11 items-center rounded hover:underline">
              Cover letter
            </Link>
          </li>
        </ul>
      </>
    );
  return null;
}

export default function Build() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nameRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current!;
    const html = document.documentElement;
    const sections = [...root.querySelectorAll<HTMLElement>("[data-stage]")];
    const copies = sections.map((s) => s.querySelector<HTMLElement>("[data-copy]")!);
    const ticks = [...root.querySelectorAll<HTMLElement>("[data-tick]")];
    const notes = [...root.querySelectorAll<HTMLElement>("[data-note]")].map((el) => ({
      el,
      stage: Number(el.dataset.note),
      at: el.dataset.at!.split(",").map(Number) as [number, number, number],
      line: el.querySelector<HTMLElement>("i")!,
      tag: el.querySelector<HTMLElement>("span")!,
    }));
    const bar = root.querySelector<HTMLElement>("[data-bar]")!;
    const wide = matchMedia("(min-width: 1024px)");

    let engine: BuildEngine | null = null;
    let cancelled = false;
    let anchors: number[] = [];
    let current = -1;

    /* Scroll position at which each stage begins, plus the end of the page. */
    const measure = () => {
      const max = html.scrollHeight - window.innerHeight;
      const lead = wide.matches ? 0 : window.innerHeight * 0.55;
      anchors = sections.map((s, i) => (i === 0 ? 0 : s.getBoundingClientRect().top + window.scrollY - lead));
      anchors.push(Math.max(max, anchors[last] + 1));
      engine?.resize();
    };
    const progress = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < last && y >= anchors[i + 1]) i++;
      // A page opened in a background tab can have no height yet, so the span may be 0.
      const span = Math.max(1, anchors[i + 1] - anchors[i]);
      return i + Math.min(1, Math.max(0, (y - anchors[i]) / span));
    };

    const freeRect = (): Rect => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!wide.matches) return { x: 12, y: 72, w: w - 24, h: h * 0.62 };
      const left = copies[0].getBoundingClientRect().right + 32;
      return { x: left, y: 76, w: w - left - 190, h: h - 76 - 40 };
    };

    /** Text and gauge follow the same clock as the model. */
    const paint = (t: number) => {
      const at = Math.min(last, Math.floor(t));
      if (at !== current) {
        current = at;
        html.toggleAttribute("data-night", at >= NIGHT_FROM);
        ticks.forEach((el, i) => {
          el.toggleAttribute("data-on", i === at);
          el.toggleAttribute("data-done", i < at);
          if (i === at) el.setAttribute("aria-current", "step");
          else el.removeAttribute("aria-current");
        });
        if (nameRef.current) nameRef.current.textContent = stages[at].name;
      }
      bar.style.transform = `scaleX(${t / stages.length})`;
      if (!wide.matches) return;
      copies.forEach((el, i) => {
        const f = t - i;
        const inn = i === 0 ? 1 : Math.min(1, Math.max(0, (f - 0.02) / 0.12));
        const out = i === last ? 1 : Math.min(1, Math.max(0, (0.98 - f) / 0.1));
        const o = Math.min(inn, out);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${((1 - inn) * 28 - (1 - out) * 28).toFixed(1)}px)`;
        el.style.pointerEvents = o > 0.5 ? "auto" : "none";
      });
    };

    const annotate = (t: number, project: (p: readonly [number, number, number]) => [number, number]) => {
      paint(t);
      if (!wide.matches) return;
      const at = Math.floor(t);
      const f = t - at;
      const shown = notes.filter((n) => n.stage === at);
      const o = Math.min(1, Math.max(0, (f - 0.42) / 0.12)) * Math.min(1, Math.max(0, (0.94 - f) / 0.08));
      notes.forEach((n) => {
        n.el.style.opacity = n.stage === at ? String(o) : "0";
      });
      if (!o) return;
      const col = window.innerWidth - 178;
      const placed = shown.map((n) => ({ n, p: project(n.at) })).sort((a, b) => a.p[1] - b.p[1]);
      let floor = 90;
      for (const { n, p } of placed) {
        // Tags line up in a column on the right; leaders reach back to the model.
        const y = Math.max(p[1] - 26, floor);
        floor = y + 38;
        const dx = Math.max(24, col - p[0]);
        const dy = y - p[1];
        n.el.style.transform = `translate3d(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px, 0)`;
        n.line.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`;
        n.line.style.transform = `rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
        n.tag.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) translateY(-50%)`;
      }
    };

    // Keyboard users tab into stages that are faded out: bring the page to them.
    const onFocus = (e: FocusEvent) => {
      if (!wide.matches || !(e.target instanceof HTMLElement)) return;
      const i = sections.findIndex((s) => s.contains(e.target as Node));
      if (i < 0) return;
      const t = progress();
      if (t < i + 0.1 || t > i + 0.9)
        window.scrollTo({ top: anchors[i] + (anchors[i + 1] - anchors[i]) * (i === last ? 1 : 0.6), behavior: "instant" });
    };

    /* In-page links land where the stage is finished and readable, not at its first brick. */
    const goTo = (id: string, behavior: ScrollBehavior) => {
      const i = stages.findIndex((s) => s.id === id);
      if (i < 0) return false;
      const share = i === 0 ? 0 : i === last ? 1 : 0.6;
      window.scrollTo({ top: anchors[i] + (anchors[i + 1] - anchors[i]) * share, behavior });
      return true;
    };
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      if (!a || e.ctrlKey || e.metaKey) return;
      const id = a.hash.slice(1);
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (goTo(id, calm ? "instant" : "smooth")) {
        e.preventDefault();
        history.replaceState(null, "", a.hash);
        document.getElementById(id)?.focus({ preventScroll: true });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    window.addEventListener("resize", measure);
    root.addEventListener("focusin", onFocus);
    root.addEventListener("click", onClick);
    if (location.hash) requestAnimationFrame(() => goTo(location.hash.slice(1), "instant"));

    // Until the 3D scene is running (or if it never does), scrolling alone drives the text.
    const paintOnScroll = () => paint(progress());
    window.addEventListener("scroll", paintOnScroll, { passive: true });
    paintOnScroll();
    import("@/lib/build/engine")
      .then(({ createBuild }) => {
        if (cancelled) return;
        engine = createBuild({
          canvas: canvasRef.current!,
          setSky: (c) => html.style.setProperty("--sky", c),
          progress,
          freeRect,
          onFrame: annotate,
          endShift: () => (wide.matches ? 0 : window.innerHeight * 0.26),
          videoSrc: "/videos/covervid.mp4",
          signText: "DIOAME JADE",
          portraitSrc: "/images/profile.png",
          screenLines: ["Dioame", "Jade", "Software, games and video", "Ready for your project"],
          boardLines: ["Dioame", "Jade", "Your builder on this project", "dioame.github.io"],
          signFont: getComputedStyle(document.body).fontFamily,
          reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        window.removeEventListener("scroll", paintOnScroll);
        root.dataset.mode = "live";
      })
      .catch(() => {
        // No WebGL: show the finished building as a picture.
        if (cancelled) return;
        root.dataset.mode = "still";
      });

    return () => {
      cancelled = true;
      engine?.dispose();
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", paintOnScroll);
      root.removeEventListener("focusin", onFocus);
      root.removeEventListener("click", onClick);
      html.removeAttribute("data-night");
      html.style.removeProperty("--sky");
    };
  }, []);

  return (
    <div ref={rootRef} data-drag className="build">
      <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 h-lvh w-full" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/building.jpg" alt="" loading="lazy" className="still" />

      <div aria-hidden="true" className="scrim" />

      <div aria-hidden="true" className="notes">
        {stages.flatMap((s, i) =>
          (s.callouts ?? []).map((c) => (
            <div key={`${s.id}-${c.text}`} data-note={i} data-at={c.at.join(",")} className="note">
              <i />
              <span>{c.text}</span>
            </div>
          )),
        )}
      </div>

      <header className="hud">
        <a href="#plans" className="focus-ring whitespace-nowrap rounded text-lg font-semibold">
          {site.fullName}
        </a>
        <span className="hidden text-soft sm:inline lg:hidden" aria-hidden="true">
          <span ref={nameRef}>{stages[0].name}</span>
        </span>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Link prefetch={false} href="/resume" className="focus-ring inline-flex min-h-11 items-center rounded px-3">
            Resume
          </Link>
          <a href="#contact" className="focus-ring inline-flex min-h-11 items-center rounded px-3 font-semibold">
            Contact
          </a>
        </nav>
        <span data-bar className="hud-bar" aria-hidden="true" />
      </header>

      <nav aria-label="Stages of the build" className="gauge">
        <ol>
          {stages.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} data-tick={i} className="tick focus-ring">
                <span>{s.name}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <main id="main">
        {stages.map((s, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <section key={s.id} data-stage={i} className={`stage ${i >= NIGHT_FROM ? "night" : ""}`}>
              <div className="stage-pin">
                <div data-copy className="copy">
                  <Heading id={s.id} tabIndex={-1} className={i === 0 || i === last ? "big" : undefined}>
                    {s.heading}
                  </Heading>
                  <p className="mt-4 max-w-prose text-pretty text-[1.0625rem] leading-relaxed">{s.body}</p>
                  {s.rows ? <Skills rows={s.rows} /> : null}
                  <Extra id={s.id} />
                  {s.apps ? <Apps apps={s.apps} /> : null}
                  {s.links ? <Links links={s.links} /> : null}
                </div>
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
