import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import WatchImage from "../WatchImage/WatchImage.jsx";
import FavoriteButton from "../FavoriteButton/FavoriteButton.jsx";
import { COMPLICATION_LABELS } from "../../data/catalog.js";
import { headlinePrice } from "../../services/watchModel.js";
import "./Showcase.css";

// Vitrine coverflow da Home: peça central em destaque, anterior e próximo
// meio transparentes, desfocados e inclinados atrás. Alimentada pelo
// catálogo curado (foto real quando existe, mostrador ilustrativo quando não).
export default function Showcase({ watches }) {
  const navigate = useNavigate();
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [active, setActive] = useState(0);
  const [stageWidth, setStageWidth] = useState(960);
  const [dragX, setDragX] = useState(0);
  const [paused, setPaused] = useState(false);
  const [autoOn, setAutoOn] = useState(
    () => typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const n = watches.length;
  const current = watches[Math.min(active, Math.max(n - 1, 0))];

  const goTo = useCallback(
    (i) => {
      if (!n) return;
      setActive(((i % n) + n) % n);
    },
    [n],
  );
  const step = useCallback((dir) => goTo(active + dir), [active, goTo]);

  // Largura do palco para o espaçamento do coverflow.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((entries) => setStageWidth(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Rotação automática: pausa no hover/foco/arrastar e com a aba oculta.
  useEffect(() => {
    if (!autoOn || paused || n < 2) return undefined;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((a) => (a + 1) % n);
    }, 4600);
    return () => window.clearInterval(id);
  }, [autoOn, paused, n]);

  const relOffset = (i) => {
    let r = (i - active) % n;
    if (r > n / 2) r -= n;
    if (r < -n / 2) r += n;
    return r;
  };

  const pieceStyle = (i) => {
    const r = relOffset(i);
    const a = Math.abs(r);
    const spread = Math.min(270, Math.max(108, stageWidth * 0.315));
    const scale = a === 0 ? 1 : a === 1 ? 0.8 : a === 2 ? 0.62 : 0.5;
    const rot = r === 0 ? 0 : (r < 0 ? 34 : -34) + (a >= 2 ? (r < 0 ? 8 : -8) : 0);
    const opacity = a === 0 ? 1 : a === 1 ? 0.42 : a === 2 ? 0.15 : 0;
    const blur = a === 0 ? 0 : a === 1 ? 1.4 : 3.2;
    const bright = a === 0 ? 1 : a === 1 ? 0.72 : 0.55;
    return {
      transform:
        `translate(-50%, -50%) translateX(${(r * spread + dragX).toFixed(1)}px)` +
        ` translateZ(${-a * 190}px) rotateY(${rot}deg) scale(${scale})`,
      opacity,
      filter:
        `blur(${blur}px) brightness(${bright})` +
        (a === 0 ? " drop-shadow(0 34px 34px rgba(0,0,0,.65))" : ""),
      zIndex: 20 - a,
      pointerEvents: a > 2 ? "none" : "auto",
    };
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  };

  const onPointerDown = (e) => {
    if (e.target.closest(".showcaseArrow")) return;
    dragRef.current = { x: e.clientX, moved: false };
    setPaused(true);
  };
  const onPointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 8) drag.moved = true;
    if (drag.moved) setDragX(Math.max(-130, Math.min(130, dx * 0.55)));
  };
  const endDrag = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.x;
    dragRef.current = null;
    setDragX(0);
    if (Math.abs(dx) > 44) step(dx < 0 ? 1 : -1);
    setPaused(false);
  };

  const onPieceClick = (i) => {
    if (dragRef.current?.moved) return;
    if (i === active) navigate(`/detalhes/${watches[i].id}`);
    else goTo(i);
  };

  const specs = useMemo(() => {
    if (!current) return [];
    const price = headlinePrice(current);
    const comps = (current.complications || []).map((c) => COMPLICATION_LABELS[c] || c);
    return [
      ["Caixa", current.diameter || "Indisponível", current.material || ""],
      ["Movimento", current.movement || "Indisponível", current.caliber ? `Calibre ${current.caliber}` : ""],
      ["Complicações", comps.length ? comps.join(", ") : "Indisponível", ""],
      [price.label, price.text, ""],
    ];
  }, [current]);

  if (!n || !current) return null;

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="showcaseGhost" aria-hidden="true">{current.brand.charAt(0)}</div>
      <p className="showcaseKicker">Vitrine do acervo</p>
      <h2 id="showcase-title" className="showcaseTitle">
        Peças em <em>destaque</em>
      </h2>

      <div
        ref={stageRef}
        className="showcaseStage"
        tabIndex={0}
        role="region"
        aria-roledescription="carrossel"
        aria-label="Showcase de relógios. Use as setas do teclado, arraste ou toque nas peças laterais para navegar."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={() => {
          dragRef.current = null;
          setDragX(0);
          setPaused(false);
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div className="showcasePedestal" aria-hidden="true" />
        {watches.map((w, i) => {
          const isCenter = i === active;
          return (
            <button
              key={w.id}
              type="button"
              className={`showcasePiece${isCenter ? " is-center" : ""}`}
              style={pieceStyle(i)}
              onClick={() => onPieceClick(i)}
              aria-label={
                isCenter
                  ? `Ver detalhes de ${w.brand} ${w.model}`
                  : `Trazer ao centro: ${w.brand} ${w.model}`
              }
              aria-hidden={Math.abs(relOffset(i)) > 2}
              tabIndex={Math.abs(relOffset(i)) > 2 ? -1 : 0}
            >
              <span className="showcaseFrame">
                <WatchImage watch={w} className="showcaseImg" />
              </span>
              <span className="showcasePieceName">
                <small>{w.brand}</small>
                {w.model}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          className="showcaseArrow prev"
          aria-label="Relógio anterior"
          onClick={() => step(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        <button
          type="button"
          className="showcaseArrow next"
          aria-label="Próximo relógio"
          onClick={() => step(1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </div>

      <div className="showcaseControls">
        <span className="showcaseCounter" aria-hidden="true">
          <b>{String(active + 1).padStart(2, "0")}</b> / {String(n).padStart(2, "0")}
        </span>
        <div className="showcaseDots" role="group" aria-label="Escolher peça">
          {watches.map((w, i) => (
            <button
              key={w.id}
              type="button"
              aria-current={i === active}
              aria-label={`Peça ${i + 1}: ${w.brand} ${w.model}`}
              onClick={() => goTo(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="showcasePlayPause"
          aria-pressed={!autoOn}
          aria-label={autoOn ? "Pausar rotação automática" : "Retomar rotação automática"}
          onClick={() => setAutoOn((v) => !v)}
        >
          {autoOn ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="4.5" height="16" rx="1" /><rect x="14.5" y="4" width="4.5" height="16" rx="1" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4c0 .9 1 1.5 1.8 1L20 13a1.2 1.2 0 0 0 0-2L8.8 3.8C8 3.3 7 3.9 7 4.8Z" /></svg>
          )}
        </button>
      </div>
      <p className="srOnly" aria-live="polite">
        Peça {active + 1} de {n}: {current.brand} {current.model}
      </p>

      <div className="showcaseFicha" key={current.id}>
        <div className="showcaseFichaTop">
          <div>
            <p className="showcaseBrandLine">{current.brand}</p>
            <h3 className="showcaseModel">{current.model}</h3>
            <p className="showcaseRefLine">
              {current.reference && <>Referência <b>{current.reference}</b></>}
              {current.reference && current.year && <span aria-hidden="true"> · </span>}
              {current.year && <>Ano <b>{current.year}</b></>}
              {current.edition === "unica" && <span> · Peça única</span>}
              {current.edition === "limitada" && <span> · Edição limitada</span>}
            </p>
          </div>
          <div className="showcaseFichaActions">
            <FavoriteButton id={current.id} />
            <Link className="btn btnPrimary" to={`/detalhes/${current.id}`}>Ver ficha completa</Link>
          </div>
        </div>
        {current.description && <p className="showcaseDesc">{current.description}</p>}
        <dl className="showcaseSpecs">
          {specs.map(([label, value, sub]) => (
            <div className="showcaseSpec" key={label}>
              <dt>{label}</dt>
              <dd>
                {value}
                {sub && <small>{sub}</small>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
