// A tiny app for the e2e test. Each page's copy comes from its source file, so editing a file changes the screen.
// Usage: bun server.ts <app dir> <port>
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";

const [dir, port] = process.argv.slice(2);
const read = (file: string, name: string) => readFileSync(join(dir, file), "utf8").match(new RegExp(`${name} = "([^"]*)"`))?.[1] ?? "";

function layout(body: string): string {
  const brand = read("src/components/Shell.tsx", "brand");
  const accent = readFileSync(join(dir, "src/theme.css"), "utf8").match(/--accent: "([^"]+)"/)?.[1] ?? "#234";
  return `<!doctype html><html><head><title>${brand}</title><style>
    body { font: 16px sans-serif; margin: 0; } nav { background: ${accent}; padding: 12px; } nav a { color: #fff; margin-right: 12px; }
    main { padding: 16px; } [role=menu], [role=dialog] { position: fixed; top: 80px; left: 80px; background: #fff; border: 2px solid #000; padding: 20px; }
    .clock { color: #777; }
  </style></head><body><nav><b style="color:#fc0">${brand}</b> <a href="/">Home</a><a href="/projects">Projects</a><a href="/settings">Settings</a></nav>
  <main>${body}<p class="clock" id="clock"></p></main>
  <script>document.getElementById("clock").textContent = new Date().toISOString();</script></body></html>`;
}

// Changes on every request: the tip on Home (a volatile screen) and the masked counter on Settings.
let served = 0;

const pages: Record<string, (url: URL) => string> = {
  "/": () => `<h1>${read("src/pages/Home.tsx", "heading")}</h1><p>Tip number ${++served}</p><p>Start at <a href="/projects">projects</a> or the <a href="/old">old settings link</a>. <a href="/projects/gone">A removed project</a> redirects.</p>`,
  "/projects": (url) => url.searchParams.get("view") === "empty" ? `<h1>No projects yet</h1>` : `<h1>${read("src/pages/Projects.tsx", "heading")}</h1>
    <div role="tablist"><button role="tab" aria-selected="true" id="t1">Active</button><button role="tab" aria-selected="false" id="t2">Archived</button></div>
    <div id="panel">Active projects</div>
    <button aria-haspopup="menu" id="filter">Filter</button>
    <button id="danger" onclick="location.href='/deleted'">Delete all</button>
    <ul><li><a href="/projects/p1">P1</a></li><li><a href="/projects/p2">P2</a></li></ul><p>${read("src/components/Table.tsx", "tableNote")}</p>
    <script>
      t2.onclick = () => { t2.setAttribute("aria-selected", "true"); t1.setAttribute("aria-selected", "false"); panel.textContent = "Archived projects"; };
      t1.onclick = () => { t1.setAttribute("aria-selected", "true"); t2.setAttribute("aria-selected", "false"); panel.textContent = "Active projects"; };
      filter.onclick = () => { const m = document.createElement("div"); m.setAttribute("role", "menu"); m.textContent = "Owner, Status"; document.body.appendChild(m);
        addEventListener("keydown", (e) => { if (e.key === "Escape") m.remove(); }, { once: true }); };
    </script>`,
  "/settings": () => `<h1>${read("src/pages/Settings.tsx", "heading")}</h1><p data-atlas-mask>Request ${++served}</p><a href="/docs/missing">A broken link</a>
    <button aria-haspopup="menu" id="more">More</button>
    <form id="f" method="post" action="/submit"></form><button form="f">Go</button>
    <button aria-pressed="false" onclick="fetch('/toggle', { method: 'POST' })">Toggle</button>
    <script>more.onclick = () => { const m = document.createElement("div"); m.setAttribute("role", "menu"); m.innerHTML = '<a href="/secret/1">Only in this menu</a>';
      document.body.appendChild(m); addEventListener("keydown", (e) => { if (e.key === "Escape") m.remove(); }, { once: true }); };</script>`,
  "/secret/1": () => `<h1>Secret page</h1>`,
};

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://x");
  const path = url.pathname.replace(/\/$/, "") || "/";
  console.log(`${req.method} ${path}`);
  if (path === "/login") {
    res.writeHead(200, { "content-type": "text/html" });
    res.end(`<!doctype html><button onclick="document.cookie='session=1;path=/'; location.href='/'">Sign in</button>`);
    return;
  }
  if (!(req.headers.cookie ?? "").includes("session=1")) {
    res.writeHead(302, { location: "/login" });
    res.end();
    return;
  }
  if (path === "/old") { res.writeHead(302, { location: "/settings" }); res.end(); return; }
  if (path === "/projects/gone") { res.writeHead(302, { location: "/projects" }); res.end(); return; }
  let body = pages[path]?.(url);
  const m = path.match(/^\/projects\/(p\d)$/);
  if (m) {
    body = `<h1>${read("src/pages/Project.tsx", "heading")} ${m[1]}</h1><button id="share">Share</button><p>${read("src/components/Table.tsx", "tableNote")}</p>
      <script>share.onclick = () => { const d = document.createElement("div"); d.setAttribute("role", "dialog"); d.textContent = "Share ${m[1]} with your team";
        document.body.appendChild(d); addEventListener("keydown", (e) => { if (e.key === "Escape") d.remove(); }, { once: true }); };</script>`;
  }
  if (!body) { res.writeHead(404, { "content-type": "text/html" }); res.end("<h1>Not found</h1>"); return; }
  res.writeHead(200, { "content-type": "text/html" });
  res.end(layout(body));
}).listen(Number(port), "127.0.0.1", () => console.log(`listening ${port}`));
