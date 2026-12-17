import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FREE_TEMPLATES, NICHES, TEMPLATE_FILTERS, matchesFilter } from "../freeTemplates.js";

export default function Templates() {
  const [params, setParams] = useSearchParams();
  const filter = params.get("filter") || "all";
  const [sort, setSort] = useState("Popular");
  const [openSort, setOpenSort] = useState(false);
  const [visible, setVisible] = useState(24);
  const sentinel = useRef(null);

  const items = useMemo(() => {
    const list = FREE_TEMPLATES.filter((item) => matchesFilter(item, filter));
    if (sort === "Recent") list.sort((a, b) => b.created.localeCompare(a.created));
    else list.sort((a, b) => a.rank - b.rank);
    return list;
  }, [filter, sort]);

  useEffect(() => {
    setVisible(24);
  }, [filter, sort]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible((count) => Math.min(items.length, count + 12));
      }
    }, { rootMargin: "600px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [items.length]);

  function setFilter(next) {
    const copy = new URLSearchParams(params);
    if (!next || next === "all") copy.delete("filter");
    else copy.set("filter", next);
    setParams(copy);
  }

  const shown = items.slice(0, visible);

  return (
    <main>
      <header className="hero templates-hero">
        <span className="eyebrow"><span>Fresh Drops Everyday</span></span>
        <h1>
          Award-winning
          <br />
          Free Website
          <br />
          <span className="super"><span className="super-text">Templates</span><span className="super-glow" aria-hidden="true">Templates</span></span>
        </h1>
        <p className="lede">Stop guessing prompts from scratch. Build award level websites in minutes with our free copy-paste templates.</p>
        <Link className="go-unlimited" to="/unlimited">Go Unlimited →</Link>
      </header>

      <div className="filters templates-filters">
        <div className="drop">
          <button onClick={() => setOpenSort((v) => !v)} aria-expanded={openSort} aria-label="Sort designs">
            {sort} <Caret />
          </button>
          {openSort && (
            <div className="menu">
              {["Popular", "Recent"].map((opt) => (
                <button key={opt} className={sort === opt ? "on" : ""} onClick={() => { setSort(opt); setOpenSort(false); }}>{opt}</button>
              ))}
            </div>
          )}
        </div>
        <div className="filter-track" role="tablist" aria-label="Template filters">
          {TEMPLATE_FILTERS.map((item) => (
            <button key={item.id} className={filter === item.id ? "chip active" : "chip"} onClick={() => setFilter(item.id)}>{item.label}</button>
          ))}
        </div>
      </div>

      <section className="template-grid">
        {shown.map((item) => <TemplateCard key={item.id} item={item} />)}
      </section>
      {items.length === 0 && <p className="center sub">Nothing in this filter yet. Try All.</p>}
      <div ref={sentinel} className="load-sentinel" aria-hidden="true" />
      <p className="count center">{Math.min(visible, items.length)} of {items.length} free templates</p>

      {filter === "all" && sort === "Popular" && (
        <section className="template-index" aria-labelledby="free-heading">
          <h2 id="free-heading">Free Website Templates</h2>
          <p className="sub">Every free design on Aura Studio in one place: landing pages and hero sections made as AI prompts with their full code. Copy one into Claude, Lovable, Cursor or Bolt and make it yours, no plan needed.</p>
          <ul className="niche-links">
            {NICHES.map((item) => (
              <li key={item.to}><Link to={item.to}>{item.label}</Link></li>
            ))}
          </ul>
          <h2 className="more-label">More website templates</h2>
          <ul className="template-names">
            {FREE_TEMPLATES.map((item) => (
              <li key={item.id}><Link to={`/templates/${item.id}`}>{item.title}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function TemplateCard({ item }) {
  return (
    <Link className="template-card" to={`/templates/${item.id}`}>
      <div className="template-media">
        <img src={item.image} alt={item.title} loading="lazy" />
        {item.video && <video src={item.video} poster={item.image} muted loop playsInline autoPlay />}
      </div>
      <div className="template-meta">
        <h3>{item.title}</h3>
        <p>{item.category}</p>
      </div>
    </Link>
  );
}

function Caret() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>;
}
