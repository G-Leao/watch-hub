import React, { useState } from "react";

// Foto oficial da referência exata quando existe. Sem foto, mostra só o
// aviso de sem foto oficial: nenhum relógio desenhado e nunca a foto de
// outra referência.
export default function WatchImage({ watch, className = "" }) {
  const [failed, setFailed] = useState(false);
  const name = `${watch.brand} ${watch.model}`;

  if (watch.imageUrl && !failed) {
    return (
      <img
        className={className || "watchImg"}
        src={watch.imageUrl}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div className={`dialPlaceholder ${className}`} role="img" aria-label={`${name}: sem foto oficial`}>
      <span className="dialLabel">Sem foto oficial</span>
    </div>
  );
}
