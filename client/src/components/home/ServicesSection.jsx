import React, { useState, useEffect, useRef } from 'react';
import { initialServices } from '../../data/initialData';
import { siteContentApi } from '../../api/client';
import { IconPlus } from '../../assets/icons';

export const ServicesSection = () => {
  const [services, setServices] = useState(initialServices);
  const [openIndex, setOpenIndex] = useState(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    siteContentApi.getAll().then((res) => {
      const list = res.data?.data?.services;
      if (Array.isArray(list) && list.length > 0) {
        setServices(list);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let rafId = 0;
    let lastSwitchAt = 0;

    const updateOnScroll = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el || services.length === 0) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.top > vh * 0.9 || r.bottom < vh * 0.1) return;

      const startTop = vh * 0.35;
      const totalTravel = Math.max(r.height * 0.95, vh * 0.9);
      const p = Math.min(0.9999, Math.max(0, (startTop - r.top) / totalTravel));
      const raw = p * services.length;
      const nextIndex = Math.min(services.length - 1, Math.floor(raw));

      setOpenIndex((prev) => {
        if (prev === nextIndex) return prev;
        const now = performance.now();
        // Prevent rapid back-and-forth flicker while accordion height is animating
        if (now - lastSwitchAt < 260) return prev;
        lastSwitchAt = now;
        return nextIndex;
      });
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateOnScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [services.length]);

  const toggle = (index) => {
    setOpenIndex(prev => (prev === index ? -1 : index));
  };

  return (
    <section className="section services" id="services" ref={sectionRef}>
      <div className="wrap">
        <div className="section__head">
          <p className="kicker reveal is-in">
            <span>02</span> What I offer
          </p>
          <h2 className="title reveal is-in">Four ways I can help.</h2>
        </div>

        <ul className="svc-list" id="svcList">
          {services.map((svc, i) => {
            const isOpen = openIndex === i;
            return (
              <li key={i} className={`svc ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="svc__head"
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                >
                  <span className="svc__num">{svc.num}</span>
                  <span className="svc__title">{svc.title}</span>
                  <span className="svc__icon">
                    <IconPlus className="i" />
                  </span>
                </button>
                <div className="svc__panel">
                  <div className="svc__panel-inner">
                    <p>{svc.desc}</p>
                    <ul className="tags">
                      {svc.tags.map((tag, tIdx) => (
                        <li key={tIdx}>{tag}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
