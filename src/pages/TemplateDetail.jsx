import { Link, useOutletContext, useParams } from "react-router-dom";
import { FREE_TEMPLATES, templateById, templateHtml, templatePrompt } from "../freeTemplates.js";

export default function TemplateDetail() {
  const { id } = useParams();
  const { toast } = useOutletContext();
  const item = templateById(id);

  if (!item) {
    return (
      <main className="page center">
        <h1>Template not found</h1>
        <p className="sub">That free template is not in the library.</p>
        <Link className="go-unlimited" to="/templates" style={{ marginTop: 18 }}>Back to templates</Link>
      </main>
    );
  }

  const related = FREE_TEMPLATES.filter((entry) => entry.id !== item.id && entry.category === item.category).slice(0, 8);

  async function copyPrompt() {
    const text = templatePrompt(item);
    try {
      await navigator.clipboard.writeText(text);
      toast("Prompt copied");
      return;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      toast(ok ? "Prompt copied" : "Could not copy");
    }
  }

  function downloadCode() {
    const blob = new Blob([templateHtml(item)], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${item.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
    toast("HTML downloaded");
  }

  return (
    <main className="template-detail">
      <div className="template-stage">
        <Link className="back-fab" to="/templates" aria-label="Back">←</Link>
        {item.video ? (
          <video src={item.video} poster={item.image} autoPlay muted loop playsInline />
        ) : (
          <img src={item.image} alt={item.title} />
        )}
      </div>
      <section className="template-copy">
        <p className="sub">{item.category} · Free template</p>
        <h1>{item.title}</h1>
        <p className="lede" style={{ marginLeft: 0 }}>{item.description}</p>
        <div className="row">
          <button className="btn" onClick={copyPrompt}>Copy prompt</button>
          <Link className="btn ghosty" to={`/preview/${item.id}`}>Live preview</Link>
          <button className="btn ghosty" onClick={downloadCode}>Download HTML code</button>
        </div>
        <div className="prompt-box" style={{ marginTop: 18 }}>{templatePrompt(item)}</div>
      </section>
      {related.length > 0 && (
        <section className="template-related">
          <h2>More in {item.category}</h2>
          <div className="template-grid">
            {related.map((entry) => (
              <Link key={entry.id} className="template-card" to={`/templates/${entry.id}`}>
                <div className="template-media">
                  <img src={entry.image} alt={entry.title} loading="lazy" />
                </div>
                <div className="template-meta">
                  <h3>{entry.title}</h3>
                  <p>{entry.category}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
