import React, { useEffect, useRef, useState } from 'react';
import { initialStats } from '../../data/initialData';
import { siteContentApi } from '../../api/client';

export const AboutSection = () => {
  const textRef = useRef(null);
  const [litCount, setLitCount] = useState(0);
  const [stats, setStats] = useState(initialStats);
  const [counts, setCounts] = useState(initialStats.map(() => 0));
  const [aboutData, setAboutData] = useState({
    title: 'Engineering scalable digital solutions.',
    badge: 'Computer Science · Qena University',
    paragraph: "I'm a Full-Stack Web Developer specializing in the MERN stack and a Computer and information student at Qena University. I build end-to-end web applications, from intuitive and responsive user interfaces with React to robust backend systems using Node.js, Express.js, and MongoDB || SQL. Beyond development, I work as a Web Development Instructor at Support Web Program, helping CS students turn theoretical concepts into practical skills through hands-on learning. I'm passionate about building reliable software, solving real-world problems, and continuously growing as a developer.",
    languages: [
      { name: 'Arabic', level: 'Native' },
      { name: 'English', level: 'Conversational' }
    ]
  });
  const cardRef = useRef(null);

  const words = (aboutData.paragraph || '').split(/\s+/).filter(Boolean);

  useEffect(() => {
    siteContentApi.getAll().then((res) => {
      const content = res.data?.data;
      if (content?.about) {
        setAboutData((prev) => ({ ...prev, ...content.about }));
      }
      if (Array.isArray(content?.stats) && content.stats.length > 0) {
        setStats(content.stats);
        setCounts(content.stats.map((s) => s.target));
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!textRef.current) return;
      const r = textRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.82 - r.top) / (r.height + vh * 0.32)));
      const n = Math.round(p * words.length);
      setLitCount(n);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [words.length]);

  useEffect(() => {
    let triggered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !triggered) {
          triggered = true;
          initialStats.forEach((stat, index) => {
            const targetVal = (stats[index] || stat).target;
            const duration = 1800;
            const startTime = performance.now();
            const step = (now) => {
              const progress = Math.min((now - startTime) / duration, 1);
              const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
              setCounts((prev) => {
                const next = [...prev];
                next[index] = Math.round(targetVal * eased);
                return next;
              });
              if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
        }
      },
      { threshold: 0.3 }
    );

    if (textRef.current) observer.observe(textRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const handlePointerMove = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', `${(px * 14).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${(-py * 14).toFixed(2)}deg`);
    };

    const handlePointerLeave = () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };

    card.addEventListener('pointermove', handlePointerMove);
    card.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      card.removeEventListener('pointermove', handlePointerMove);
      card.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <section className="section about" id="about">
      <div className="wrap about__grid">
        <div className="about__media reveal is-in">
          <div className="about__card" ref={cardRef} data-tilt>
            <div className="about__card-glow"></div>
            <img
              src="/assets/img/About.webp"
              alt="Developer working at desk"
              width="433"
              height="577"
              loading="lazy"
            />
            <div className="about__card-badge">
              <span className="pulse"></span> {aboutData.badge}
            </div>
          </div>
        </div>

        <div className="about__body">
          <p className="kicker reveal is-in">
            <span>01</span> About
          </p>
          <h2 className="title reveal is-in">{aboutData.title}</h2>

          <p className="about__text" id="aboutText" ref={textRef} data-words>
            {words.map((word, i) => (
              <React.Fragment key={i}>
                <span className={`word ${i < litCount ? 'is-lit' : ''}`}>{word}</span>{' '}
              </React.Fragment>
            ))}
          </p>

          <div className="stats">
            {stats.map((stat, i) => (
              <div key={i} className="stat reveal is-in" style={{ '--d': `${0.05 + i * 0.1}s` }}>
                <strong data-count={stat.target} data-suffix={stat.suffix}>
                  {counts[i] ?? stat.target}{stat.suffix}
                </strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>

          <div className="langs reveal is-in">
            {(aboutData.languages || []).map((lang, idx) => (
              <span key={idx} className="pill">
                <b>{lang.name}</b> {lang.level}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
