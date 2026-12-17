import { Link, useParams } from "react-router-dom";
import { templateById, templateHtml } from "../freeTemplates.js";

export default function TemplatePreview() {
  const { id } = useParams();
  const item = templateById(id);

  if (!item) {
    return (
      <main className="page center">
        <h1>Preview unavailable</h1>
        <Link to="/templates">Back to templates</Link>
      </main>
    );
  }

  return (
    <div className="preview-shell">
      <Link className="preview-back" to={`/templates/${item.id}`}>Back to {item.title}</Link>
      <iframe title={`${item.title} preview`} srcDoc={templateHtml(item)} />
    </div>
  );
}
