/* Renders /certs/ from SITE.certs in content.js.
   Text goes in with textContent only; links pass the same allowlist as site.js. */

"use strict";

(() => {
  const certs = typeof SITE === "object" && SITE && Array.isArray(SITE.certs) ? SITE.certs : [];
  const list = document.getElementById("cert-list");
  const index = document.getElementById("certs-index");

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }

  function safeUrl(u) {
    if (typeof u !== "string") return "";
    const v = u.trim();
    if (!v) return "";
    if (/^https:\/\//i.test(v)) return v;
    if (/^[a-z][a-z0-9+.-]*:/i.test(v) || v.startsWith("//") || v.startsWith("\\")) return "";
    return v;
  }

  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  if (!certs.length) {
    list.append(el("p", "certs-lead", "No certificates published yet."));
    return;
  }

  certs.forEach((c) => {
    const id = `cert-${slug(c.name)}`;
    const art = el("article", "cert");
    art.id = id;

    const head = el("div", "cert-head");
    head.append(el("h2", null, c.name));
    const meta = el("p", "cert-meta mono");
    meta.textContent = [c.issuer, c.date, c.id && `ID ${c.id}`].filter(Boolean).join("  /  ");
    head.append(meta);
    if (c.desc) head.append(el("p", "cert-desc", c.desc));
    art.append(head);

    const img = safeUrl(c.image);
    if (img) {
      const fig = el("figure", "cv-sheet cert-sheet");
      const pic = document.createElement("img");
      const small = safeUrl(c.imageSmall);
      pic.src = img;
      if (small) {
        pic.srcset = `${small} 800w, ${img} 1600w`;
        pic.sizes = "(max-width: 900px) 100vw, 860px";
      }
      pic.alt = `${c.name} certificate issued by ${c.issuer || "the issuer"} to Vladyslav Serhiychyk.`;
      pic.loading = "lazy";
      pic.decoding = "async";
      fig.append(pic);
      art.append(fig);
    }

    const actions = el("div", "cv-actions");
    const pdf = safeUrl(c.pdf);
    if (pdf) {
      const a = el("a", "btn btn-primary", "Download PDF");
      a.href = pdf;
      a.setAttribute("download", "");
      actions.append(a);
    }
    const verify = safeUrl(c.verify);
    if (verify) {
      const a = el("a", "btn", `Verify on ${c.issuer || "issuer"}`);
      a.href = verify;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      actions.append(a);
    }
    if (actions.childElementCount) art.append(actions);
    list.append(art);

    const jump = el("a", null, c.name);
    jump.href = `#${id}`;
    index.append(jump);
  });

  // quick links at the top only when there is more than one certificate
  if (certs.length > 1) index.hidden = false;
})();
