import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion
} from 'framer-motion';
import { HeroLocation } from './hero/HeroLocation';
import { TechStrip } from './TechStrip';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

const ROTATING_WORDS = ['APIs', 'dashboards', 'platforms', 'products'];

const LIVE_CODE_TEXT =
  'router.get("/projects", async (req, res) => {\n  const items = await Project.find();\n  res.json({ ok: true, items });\n});';

const renderHighlightedCode = (snippet) => {
  const tokens = snippet.split(/("[^"]*"?|\b(?:router|const|await|async)\b)/g);
  return tokens.map((part, i) => {
    if (!part) return null;
    if (part.startsWith('"')) {
      return (
        <span key={i} className="hero__fx-str">
          {part}
        </span>
      );
    }
    if (/^(router|const|await|async)$/.test(part)) {
      return (
        <span key={i} className="hero__fx-kw">
          {part}
        </span>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

const MARQUEE_TECHS = [
  { name: 'MongoDB', icon: '/assets/img/tech-color/mongodb.svg', badge: 'M', bg: '#13aa52', fg: '#ffffff' },
  { name: 'Express', icon: '/assets/img/tech-color/express.svg', badge: 'EX', bg: '#222222', fg: '#ffffff' },
  { name: 'React', icon: '/assets/img/tech-color/react.svg', badge: 'R', bg: '#61dafb', fg: '#070a2c' },
  { name: 'Node.js', icon: '/assets/img/tech-color/nodedotjs.svg', badge: 'N', bg: '#339933', fg: '#ffffff' },
  { name: 'JavaScript', icon: '/assets/img/tech-color/javascript.svg', badge: 'JS', bg: '#f7df1e', fg: '#070a2c' },
  { name: 'TypeScript', icon: '/assets/img/tech-color/typescript.svg', badge: 'TS', bg: '#3178c6', fg: '#ffffff' },
  { name: 'HTML5', icon: '/assets/img/tech-color/html5.svg', badge: '5', bg: '#e34f26', fg: '#ffffff' },
  { name: 'CSS3', icon: '/assets/img/tech-color/css3.svg', badge: '3', bg: '#1572b6', fg: '#ffffff' },
  { name: 'Git', icon: '/assets/img/tech-color/git.svg', badge: 'git', bg: '#f05032', fg: '#ffffff' },
  { name: 'GitHub', icon: '/assets/img/tech-color/github.svg', badge: 'GH', bg: '#181717', fg: '#ffffff' },
  { name: 'REST APIs', icon: null, badge: 'API', bg: '#3b5bff', fg: '#ffffff' }
];

const HERO_SOCIALS = [
  { label: 'GitHub', href: 'https://github.com/Islam-Shahat' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/islam-shahat' },
  { label: 'Instagram', href: 'https://www.instagram.com/islam___shahat?igsh=bzh0YWltbnBhMHBv' },
  { label: 'Email', href: 'mailto:islam.shahat.net@gmail.com' }
];

export const HeroWorkstation = () => {
  const heroRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [wordIndex, setWordIndex] = useState(0);
  const [activeStage, setActiveStage] = useState(1);
  const [codeProgress, setCodeProgress] = useState(0);
  const [metrics, setMetrics] = useState({
    vw: 1440,
    w1: 600,
    h1: 220,
    top1: 80,
    w2: 720,
    h2: 180,
    top2: 300,
    targetLeft: 58
  });

  // Measure name lines and target navbar logo position on mount, resize, and font load
  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const el1 = line1Ref.current;
      const el2 = line2Ref.current;
      if (!el1 || !el2) return;

      const navLogo = document.querySelector('.nav__logo');
      const targetLeft = navLogo ? navLogo.getBoundingClientRect().left : vw * 0.04;

      setMetrics({
        vw,
        w1: el1.offsetWidth || 600,
        h1: el1.offsetHeight || 220,
        top1: el1.offsetTop || 80,
        w2: el2.offsetWidth || 720,
        h2: el2.offsetHeight || 180,
        top2: el2.offsetTop || 300,
        targetLeft
      });
    };

    measure();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end']
  });

  // Helper stage curves
  // a = clamp(p / 0.4) for stage 1
  // b = clamp((p - 0.62) / 0.3) for stage 3
  const line1Transform = useTransform(scrollYProgress, (p) => {
    if (prefersReducedMotion) return `translate3d(${-metrics.w1 / 2}px, 0px, 0) scale(1)`;
    const a = clamp01(p / 0.4);
    const b = clamp01((p - 0.62) / 0.3);

    const startX = -metrics.w1 / 2 - a * metrics.vw * 0.14;
    const startY = 0;
    const startS = 1;

    const targetS = 24 / Math.max(metrics.h1, 1);
    const targetX = metrics.targetLeft - metrics.vw * 0.5;
    const targetY = 15 - metrics.top1;

    const x = startX + (targetX - startX) * b;
    const y = startY + (targetY - startY) * b;
    const s = startS + (targetS - startS) * b;
    return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  });

  const line2Transform = useTransform(scrollYProgress, (p) => {
    if (prefersReducedMotion) return `translate3d(${-metrics.w2 / 2}px, 0px, 0) scale(1)`;
    const a = clamp01(p / 0.4);
    const b = clamp01((p - 0.62) / 0.3);

    const startX = -metrics.w2 / 2 + a * metrics.vw * 0.14;
    const startY = 0;
    const startS = 1;

    const targetS = 15 / Math.max(metrics.h2, 1);
    const targetX = metrics.targetLeft - metrics.vw * 0.5;
    const targetY = 41 - metrics.top2;

    const x = startX + (targetX - startX) * b;
    const y = startY + (targetY - startY) * b;
    const s = startS + (targetS - startS) * b;
    return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  });

  // EL-SHAHAT outline-to-fill progress (p from 0.05 to 0.4)
  const line2FillOpacity = useTransform(scrollYProgress, [0.05, 0.4], [0, 1]);

  // Photo: stage 1 scale 1 -> 1.06; stage 3 translateX 0 -> +24vw and scale up another 14%
  const photoTransform = useTransform(scrollYProgress, (p) => {
    if (prefersReducedMotion) return 'translate3d(-50%, 0, 0) scale(1)';
    const a = clamp01(p / 0.4);
    const b = clamp01((p - 0.62) / 0.3);
    const s = 1 + a * 0.06 + b * 0.14;
    const tx = b * 24;
    return `translate3d(calc(-50% + ${tx.toFixed(2)}vw), 0, 0) scale(${s.toFixed(4)})`;
  });

  // Left text block & right info column fade out + slide left by 60px between p 0.62 and 0.77
  const stageOutOpacity = useTransform(scrollYProgress, [0.62, 0.77], [1, 0]);
  const stageOutX = useTransform(scrollYProgress, [0.62, 0.77], [0, -60]);

  // About glass card enters between p 0.66 and 0.9
  const aboutOpacity = useTransform(scrollYProgress, [0.66, 0.9], [0, 1]);
  const aboutX = useTransform(scrollYProgress, [0.66, 0.9], ['-120%', '0%']);

  // Stage 3 Live Code window fades in at p 0.64 -> 0.72, response appears at 0.92 -> 0.99
  const fxOpacity = useTransform(scrollYProgress, [0.64, 0.72], [0, 1]);
  const fxResOpacity = useTransform(scrollYProgress, [0.92, 0.99], [0, 1]);
  const fxResY = useTransform(scrollYProgress, [0.92, 0.99], [14, 0]);

  // Marquee subtle fade out in stage 3
  const marqueeOpacity = useTransform(scrollYProgress, [0.62, 0.85], [1, 0.2]);

  // Sync rotating word, stage indicator, and navbar logo handoff
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (prefersReducedMotion) return;

    const nextWord = Math.min(3, Math.floor(clamp01((p - 0.15) / 0.5) * 4));
    setWordIndex((prev) => (prev !== nextWord ? nextWord : prev));

    const nextStage = p < 0.35 ? 1 : p < 0.62 ? 2 : 3;
    setActiveStage((prev) => (prev !== nextStage ? nextStage : prev));

    const nextCodeProgress = clamp01((p - 0.64) / 0.34);
    setCodeProgress(nextCodeProgress);

    const navLogo = document.querySelector('.nav__logo');
    const heroEl = heroRef.current;
    if (navLogo && heroEl) {
      const rect = heroEl.getBoundingClientRect();
      const isStillPinned = rect.bottom > window.innerHeight + 2;
      const shouldHideNavLogo = p >= 0.03 && isStillPinned;
      navLogo.style.opacity = shouldHideNavLogo ? '0' : '1';
      navLogo.style.pointerEvents = shouldHideNavLogo ? 'none' : 'auto';
    }
  });

  // Ensure navbar logo is restored when unmounted or reduced motion is enabled
  useEffect(() => {
    const syncOnScrollEnd = () => {
      const navLogo = document.querySelector('.nav__logo');
      const heroEl = heroRef.current;
      if (!navLogo || !heroEl) return;
      if (prefersReducedMotion) {
        navLogo.style.opacity = '1';
        navLogo.style.pointerEvents = 'auto';
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight + 2 || window.scrollY <= 10) {
        navLogo.style.opacity = '1';
        navLogo.style.pointerEvents = 'auto';
      }
    };

    window.addEventListener('scroll', syncOnScrollEnd, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncOnScrollEnd);
      const navLogo = document.querySelector('.nav__logo');
      if (navLogo) {
        navLogo.style.opacity = '1';
        navLogo.style.pointerEvents = 'auto';
      }
    };
  }, [prefersReducedMotion]);

  return (
    <>
      <section
        id="home"
        ref={heroRef}
        className={`hero hero--pinned ${prefersReducedMotion ? 'is-reduced' : ''}`}
      >
        <div className="hero__stage">
          {/* Background radial glow */}
          <div className="hero__bg-glow" aria-hidden="true" />

          {/* Layer 1-2: Giant Name Typography (One real <h1> for accessibility) */}
          <h1 className="hero__names" aria-label="Islam El-Shahat">
            <span className="sr-only">Islam El-Shahat</span>
            <motion.span
              ref={line1Ref}
              aria-hidden="true"
              className="hero__name-line hero__name-line--first"
              style={{ transform: line1Transform }}
            >
              ISLAM
            </motion.span>
            <motion.span
              ref={line2Ref}
              aria-hidden="true"
              className="hero__name-line hero__name-line--second"
              style={{ transform: line2Transform }}
            >
              <span className="hero__name-stroke">EL-SHAHAT</span>
              <motion.span
                className="hero__name-fill"
                style={{ opacity: prefersReducedMotion ? 1 : line2FillOpacity }}
              >
                EL-SHAHAT
              </motion.span>
            </motion.span>
          </h1>

          {/* Layer 3: Cut-out Portrait (IN FRONT of name text) */}
          <motion.div
            className="hero__photo-wrap"
            style={{ transform: photoTransform }}
          >
            <img
              src="/me-cutout.webp"
              alt="Islam El-Shahat — Full-Stack MERN Developer"
              width={1632}
              height={1932}
              loading="eager"
              fetchpriority="high"
              decoding="async"
              className="hero__photo"
            />
          </motion.div>

          {/* Layer 4: Original Tilted TechStrip */}
          <motion.div
            className="hero-ref__strip-wrap"
            style={{ opacity: prefersReducedMotion ? 1 : marqueeOpacity }}
          >
            <TechStrip />
          </motion.div>

          {/* Layer 5: Lower-left Status, Craft Headline & CTAs */}
          <motion.div
            className="hero__left"
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: stageOutOpacity, x: stageOutX }
            }
          >
            <div className="hero__status">
              <span className="hero__status-dot" aria-hidden="true" />
              <span>Open to work &amp; freelance</span>
            </div>

            <div className="hero__craft">
              <span>I build </span>
              <span className="hero__craft-window" aria-live="polite">
                <span
                  className="hero__craft-stack"
                  style={{
                    transform: `translateY(-${wordIndex * 1.05}em)`
                  }}
                >
                  {ROTATING_WORDS.map((word) => (
                    <span key={word} className="hero__craft-word">
                      {word}
                    </span>
                  ))}
                </span>
              </span>
              <span> that last.</span>
            </div>

            <div className="hero__ctas">
              <a href="#projects" className="hero__btn hero__btn--primary">
                See my work
              </a>
              <a
                href="/assets/pdf/EslamCV.pdf"
                download="Islam_El-Shahat_CV.pdf"
                className="hero__btn hero__btn--secondary"
              >
                Download CV
              </a>
            </div>
          </motion.div>

          {/* Layer 5: Right Info Column (Original HeroLocation + SocialLinks) */}
          <motion.aside
            className="hero__right"
            aria-label="Location and social links"
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: stageOutOpacity, x: stageOutX }
            }
          >
            <HeroLocation />
          </motion.aside>

          {/* Layer 5-6: Stage 3 Column (Live Code on top + About Glass Card below, never overlapping) */}
          {!prefersReducedMotion && (
            <div className="hero__stage3-col">
              <motion.div
                className="hero__fx"
                aria-hidden="true"
                style={{ opacity: fxOpacity }}
              >
                <div className="hero__fx-win">
                  <div className="hero__fx-dots">
                    <i></i><i></i><i></i>
                    <span>routes/projects.js</span>
                  </div>
                  <pre className="hero__fx-pre">
                    {renderHighlightedCode(
                      LIVE_CODE_TEXT.slice(
                        0,
                        Math.floor(codeProgress * LIVE_CODE_TEXT.length)
                      )
                    )}
                    <span className="hero__fx-cur" />
                  </pre>
                </div>

                <motion.div
                  className="hero__fx-res"
                  style={{ opacity: fxResOpacity, y: fxResY }}
                >
                  <b>200 OK</b> · 12ms
                  <br />
                  {'{ "ok": true, "items": 5 }'}
                </motion.div>
              </motion.div>

              <motion.div
                className="hero__about-card"
                style={{ opacity: aboutOpacity, x: aboutX }}
              >
                <span className="hero__about-kicker">01 / ABOUT</span>
                <h2 className="hero__about-title">
                  Full stack MERN developer, from Egypt.
                </h2>
                <p className="hero__about-desc">
                  Third-year Computers &amp; Information student building real-world
                  platforms, RESTful APIs, and scalable dashboards with MongoDB,
                  Express, React, and Node.js.
                </p>
              </motion.div>
            </div>
          )}

          {/* Layer 7: Stage Indicator */}
          {!prefersReducedMotion && (
            <div className="hero__stages" aria-hidden="true">
              <span className={activeStage === 1 ? 'is-active' : ''}>
                01 name
              </span>
              <span className={activeStage === 2 ? 'is-active' : ''}>
                02 craft
              </span>
              <span className={activeStage === 3 ? 'is-active' : ''}>
                03 story
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Reduced-motion fallback: static about card right below hero */}
      {prefersReducedMotion && (
        <div className="hero__reduced-about">
          <div className="hero__about-card hero__about-card--static">
            <span className="hero__about-kicker">01 / ABOUT</span>
            <h2 className="hero__about-title">
              Full stack MERN developer, from Egypt.
            </h2>
            <p className="hero__about-desc">
              Third-year Computers &amp; Information student building real-world
              platforms, RESTful APIs, and scalable dashboards with MongoDB,
              Express, React, and Node.js.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
