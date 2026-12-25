import React, { useContext, useMemo } from "react";
import { Link } from "react-router-dom";
import { AppContext } from "../../services/hooks/useAppState.jsx";
import Showcase from "../../components/Showcase/Showcase.jsx";
import { BRANDS, BRAND_GROUPS } from "../../data/brands.js";
import { COMPLICATION_LABELS } from "../../data/catalog.js";
import { fmtMoney } from "../../services/watchModel.js";
import { availableComplications } from "../../services/catalogFilters.js";

// Home enxuta: apresentação curta, peças em destaque primeiro e, depois,
// os caminhos para o acervo e as manufaturas. O detalhe mora nas páginas
// internas — aqui é vitrine e porta de entrada.
export default function Home() {
  const { watches, brandCount } = useContext(AppContext);

  const luxo = useMemo(() => watches.filter((w) => w.segment === "luxo"), [watches]);
  const entrada = useMemo(() => watches.filter((w) => w.segment === "entrada"), [watches]);
  const lots = useMemo(
    () =>
      luxo
        .flatMap((w) => (w.prices?.sold || []).map((s) => ({ w, s })))
        .sort((a, b) => b.s.date.localeCompare(a.s.date))
        .slice(0, 5),
    [luxo],
  );
  const comps = useMemo(
    () => availableComplications(watches).filter((c) => !["data"].includes(c)),
    [watches],
  );
  const brandsWith = BRANDS.filter((b) => brandCount[b.slug] > 0);
  // Vitrine coverflow: seleção curada do catálogo; se alguma ficha sair,
  // completa com peças de luxo com foto, sem repetir manufatura quando der.
  const featured = useMemo(() => {
    const curatedIds = [
      "patek-nautilus-5711-1a-010",
      "rolex-daytona-6239-paul-newman",
      "patek-6300a-010-grandmaster-chime",
      "ap-royal-oak-5402-jumbo",
      "rm-027-tourbillon-nadal",
      "vacheron-57260",
      "lange-zeitwerk",
    ];
    const byId = new Map(luxo.map((w) => [w.id, w]));
    const picked = curatedIds.map((id) => byId.get(id)).filter(Boolean);
    if (picked.length >= 5) return picked;
    const seen = new Set(picked.map((w) => w.id));
    for (const w of luxo) {
      if (picked.length >= 7) break;
      if (!seen.has(w.id) && w.imageUrl) picked.push(w);
    }
    return picked;
  }, [luxo]);

  return (
    <>
      <section className="intro">
        <span className="eyebrow">Acervo mundial de relógios</span>
        <h1 className="introTitle">Peças que raramente aparecem nos catálogos.</h1>
        <p className="introLead">
          {watches.length} referências de {brandsWith.length} manufaturas — da alta
          relojoaria aos ícones do dia a dia, com preço oficial, anunciado e
          negociado sempre separados.
        </p>
        <div className="heroActions">
          <Link className="btn btnPrimary" to="/explorar">Explorar o acervo</Link>
          <Link className="btn" to="/marcas">Manufaturas</Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="destaque">
          <div className="sectionHead">
            <h2 id="destaque" className="sectionTitle">Peças em destaque</h2>
            <Link className="textLink" to="/explorar?segmento=luxo">Ver o acervo de luxo</Link>
          </div>
          <Showcase watches={featured} />
        </section>
      )}

      <section className="section" aria-labelledby="acervo">
        <div className="sectionHead">
          <h2 id="acervo" className="sectionTitle">Entre no acervo</h2>
          <Link className="textLink" to="/comparador">Comparar referências</Link>
        </div>
        <div className="entryGrid">
          <Link className="entryCard" to="/explorar?segmento=luxo">
            <strong>Alta relojoaria</strong>
            <span>{luxo.length} referências de luxo, complicações e peças históricas</span>
          </Link>
          <Link className="entryCard" to="/explorar?segmento=entrada">
            <strong>Ícones acessíveis</strong>
            <span>{entrada.length} clássicos do dia a dia, do mergulho ao campo</span>
          </Link>
          <Link className="entryCard" to="/explorar?vintage=1">
            <strong>Relógios históricos</strong>
            <span>Peças vintage e marcos do colecionismo</span>
          </Link>
          <Link className="entryCard" to="/explorar?edicao=qualquer">
            <strong>Edições limitadas</strong>
            <span>Peças únicas e séries numeradas</span>
          </Link>
        </div>
        {comps.length > 0 && (
          <div className="chips entryChips">
            {comps.map((c) => (
              <Link key={c} className="chip chipLink" to={`/explorar?comp=${c}`}>
                {COMPLICATION_LABELS[c]}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="section" aria-labelledby="marcas">
        <div className="sectionHead">
          <h2 id="marcas" className="sectionTitle">Manufaturas</h2>
          <Link className="textLink" to="/marcas">Ver todas</Link>
        </div>
        <div className="brandColumns">
          {Object.keys(BRAND_GROUPS).map((g) => {
            const inGroup = brandsWith.filter((b) => b.group === g);
            if (!inGroup.length) return null;
            return (
              <div key={g}>
                <h3 className="groupTitle">{BRAND_GROUPS[g]}</h3>
                <ul className="brandMini">
                  {inGroup.map((b) => (
                    <li key={b.slug}>
                      <Link to={`/marcas/${b.slug}`}>
                        {b.name}
                        <small>{brandCount[b.slug]}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {lots.length > 0 && (
        <section className="section" aria-labelledby="leiloes">
          <div className="sectionHead">
            <h2 id="leiloes" className="sectionTitle">Resultados de leilão</h2>
            <span className="muted small">Valores negociados, com casa, cidade e data</span>
          </div>
          <ol className="lots">
            {lots.map(({ w, s }) => (
              <li key={`${w.id}-${s.date}`}>
                <Link to={`/detalhes/${w.id}`} className="lot">
                  <span className="lotDate">{s.date.slice(0, 4)}</span>
                  <span className="lotName">
                    <small>{w.brand}</small>
                    <strong>{w.model}</strong>
                    <em>{s.venue}</em>
                  </span>
                  <span className="lotPrice">{fmtMoney(s.value, s.currency)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="section dataNote" aria-labelledby="dados">
        <h2 id="dados" className="groupTitle">Sobre os dados</h2>
        <p className="muted">
          O Watch Hub não preenche lacunas com estimativas: o que não é documentado
          aparece como “Indisponível”, e cada ficha indica a fonte para conferência
          na manufatura.
        </p>
      </section>
    </>
  );
}
