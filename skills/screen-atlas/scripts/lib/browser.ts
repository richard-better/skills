// A signed-in browser that visits one page, collects its links, and photographs its states.
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { matchesAny, type Config } from "./config.ts";
import { normalizePath } from "./routes.ts";
import type { RawShot } from "./shots.ts";

const OVERLAY =
  '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], dialog[open], [data-radix-popper-content-wrapper], [popover]:popover-open';

const FREEZE_CSS = `*, *::before, *::after {
  animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important;
  transition-duration: 0s !important; transition-delay: 0s !important; caret-color: transparent !important;
  scroll-behavior: auto !important; }`;

export interface Visit {
  path: string;
  finalPath: string;
  status?: number;
  title: string;
  links: string[];
  consoleErrors: string[];
  error?: string;
  shots: RawShot[];
}

async function loadPlaywright(config: Config): Promise<any> {
  const req = createRequire(config.configPath);
  for (const name of ["playwright", "playwright-core", "@playwright/test"]) {
    try {
      const mod = await import(pathToFileURL(req.resolve(name)).href);
      const pw = mod.chromium ? mod : mod.default;
      if (pw?.chromium) return pw;
    } catch {}
  }
  throw new Error(`Cannot find playwright from ${config.configDir}. Put the config in a package that depends on playwright.`);
}

export class Session {
  private config: Config;
  private pw: any;
  private browser: any;
  private context: any;
  private page: any;
  private errors: string[] = [];
  private tmp = mkdtempSync(join(tmpdir(), "screen-atlas-"));
  private shotCount = 0;
  private closePopups = false;

  private constructor(config: Config) {
    this.config = config;
  }

  static async open(config: Config): Promise<Session> {
    const s = new Session(config);
    s.pw = await loadPlaywright(config);
    s.browser = await s.pw.chromium.launch({ headless: true, executablePath: config.chromium });
    s.context = await s.browser.newContext({
      viewport: config.viewport,
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
      colorScheme: "light",
      locale: config.locale,
      timezoneId: config.timezone,
    });
    // Date is pinned; timers keep running so the app still loads.
    await s.context.clock.setFixedTime(new Date(config.clock));
    await s.context.addInitScript((css: string) => {
      const add = () => {
        const el = document.createElement("style");
        el.setAttribute("data-screen-atlas", "");
        el.textContent = css;
        (document.head || document.documentElement).appendChild(el);
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add);
      else add();
    }, FREEZE_CSS);
    await s.newPage();
    if (config.login) {
      await config.login({ page: s.page, context: s.context, baseUrl: config.baseUrl });
    }
    // From here on, windows a click opens are not part of the atlas. Login may still use them (OAuth).
    s.closePopups = true;
    return s;
  }

  private async newPage(): Promise<void> {
    if (this.page && !this.page.isClosed()) await this.page.close().catch(() => {});
    this.page = await this.context.newPage();
    this.page.setDefaultTimeout(this.config.navTimeoutMs);
    this.page.on("console", (m: any) => {
      // A missing favicon is browser noise, not an app error.
      if (m.type() === "error" && !/\/favicon\.ico/.test(m.location()?.url ?? "")) this.errors.push(m.text().slice(0, 300));
    });
    this.page.on("pageerror", (e: any) => this.errors.push(`${e.name ?? "Error"}: ${String(e.message ?? e).slice(0, 280)}`));
    this.page.on("popup", (p: any) => { if (this.closePopups) p.close().catch(() => {}); });
  }

  async close(): Promise<void> {
    await this.browser?.close().catch(() => {});
    rmSync(this.tmp, { recursive: true, force: true });
  }

  private async settle(): Promise<void> {
    const page = this.page;
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    await page.evaluate(() => (document as any).fonts?.ready).catch(() => {});
    await page.waitForTimeout(this.config.settleMs);
  }

  private async goto(path: string): Promise<number | undefined> {
    const resp = await this.page.goto(this.config.baseUrl + path, { waitUntil: "domcontentloaded" });
    await this.settle();
    if (this.config.prepare) await this.config.prepare({ page: this.page, context: this.context, baseUrl: this.config.baseUrl });
    return resp?.status();
  }

  private currentPath(): string {
    return normalizePath(this.page.url(), this.config.baseUrl) ?? this.page.url();
  }

  private nextPng(): string {
    return join(this.tmp, `${++this.shotCount}.png`);
  }

  private shotOptions() {
    return { animations: "disabled", caret: "hide", mask: this.config.mask.map((s) => this.page.locator(s)), maskColor: "#9a9a9a" };
  }

  // A named state of a screen, reached by its own link: the page alone, no tabs or popups.
  async shootState(path: string, accept: (finalPath: string) => boolean): Promise<{ png?: string; problem?: string }> {
    if (!this.page || this.page.isClosed()) await this.newPage();
    try {
      const status = await this.goto(path);
      if (status !== undefined && status >= 400) return { problem: `HTTP ${status}` };
      const finalPath = this.currentPath();
      if (!accept(finalPath)) return { problem: `redirects to ${finalPath}` };
      return { png: await this.shootPage() };
    } catch (e) {
      return { problem: String((e as Error).message ?? e).split("\n")[0] };
    }
  }

  private async shootPage(): Promise<string> {
    const { width, height } = this.config.viewport;
    const full = await this.page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0)).catch(() => height);
    const h = Math.max(height, Math.min(full, this.config.maxPageHeight));
    const png = this.nextPng();
    await this.page.screenshot({ path: png, fullPage: h > height, clip: { x: 0, y: 0, width, height: h }, ...this.shotOptions() });
    return png;
  }

  private async shootViewport(): Promise<string> {
    const png = this.nextPng();
    await this.page.screenshot({ path: png, ...this.shotOptions() });
    return png;
  }

  // A cheap fingerprint of the page, to notice a click that changed it without opening an overlay.
  private async signature(): Promise<string> {
    return this.page.evaluate(() => `${document.querySelectorAll("*").length}:${document.body?.innerText.length ?? 0}`).catch(() => "");
  }

  private async overlayCount(): Promise<number> {
    return this.page.evaluate((sel: string) => {
      return [...document.querySelectorAll(sel)].filter((el) => {
        const r = (el as HTMLElement).getBoundingClientRect();
        const cs = getComputedStyle(el as HTMLElement);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
      }).length;
    }, OVERLAY).catch(() => 0);
  }

  // accept(finalPath) says whether the page landed on the template being visited; a redirect elsewhere is not shot.
  async visit(path: string, shoot: boolean, collectLink: (href: string) => void = () => {}, accept: (finalPath: string) => boolean = () => true): Promise<Visit> {
    if (!this.page || this.page.isClosed()) await this.newPage();
    this.errors = [];
    const v: Visit = { path, finalPath: path, title: "", links: [], consoleErrors: [], shots: [] };
    try {
      v.status = await this.goto(path);
      v.finalPath = this.currentPath();
      v.title = await this.page.evaluate(() => {
        const h1 = document.querySelector("h1")?.textContent?.trim();
        return (h1 || document.title || "").replace(/\s+/g, " ").slice(0, 140);
      });
      v.links = await this.anchors();
      if (shoot && (v.status === undefined || v.status < 400) && accept(v.finalPath)) {
        v.shots.push({ kind: "page", name: "page", png: await this.shootPage() });
        await this.shootTabs(path, v, collectLink);
        await this.shootPopups(path, v, collectLink);
      }
    } catch (e: any) {
      v.error = String(e?.message ?? e).split("\n")[0].slice(0, 300);
      if (this.page.isClosed()) await this.newPage();
    }
    v.links = [...new Set(v.links)];
    v.consoleErrors = [...new Set(this.errors)].slice(0, 12);
    return v;
  }

  private async anchors(): Promise<string[]> {
    return this.page.$$eval("a[href]", (as: HTMLAnchorElement[]) => as.map((a) => a.href)).catch(() => []);
  }

  // Tabs and popups can mount links the page did not show; they count as the page's links too.
  private async gatherLinks(v: Visit, collectLink: (href: string) => void): Promise<void> {
    for (const href of await this.anchors()) {
      if (!v.links.includes(href)) { v.links.push(href); collectLink(href); }
    }
  }

  private async shootTabs(path: string, v: Visit, collectLink: (href: string) => void): Promise<void> {
    const names: string[] = await this.page.evaluate(() => {
      const visible = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      return [...document.querySelectorAll('[role="tab"]')]
        .filter((t) => visible(t) && t.getAttribute("aria-selected") !== "true" && !t.hasAttribute("disabled") && t.getAttribute("aria-disabled") !== "true")
        .map((t) => (t.getAttribute("aria-label") || t.textContent || "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
    });
    const unique = [...new Set(names)].filter((n) => !matchesAny(n, this.config.skipControls)).slice(0, this.config.tabsPerPage);
    if (!unique.length) return;
    for (const name of unique) {
      try {
        await this.page.getByRole("tab", { name, exact: true }).first().click({ timeout: 3000 });
        await this.settle();
        const now = this.currentPath();
        if (now !== v.finalPath) {
          collectLink(this.page.url());
          await this.goto(path);
          continue;
        }
        v.shots.push({ kind: "tab", name, png: await this.shootPage() });
        await this.gatherLinks(v, collectLink);
      } catch {}
    }
    await this.goto(path);
  }

  private async tagControls(): Promise<{ idx: number; name: string }[]> {
    return this.page.evaluate(() => {
      const visible = (el: Element) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
      };
      const sel = 'button, [role="button"], [aria-haspopup], summary, [role="combobox"]';
      const out: { idx: number; name: string; pop: boolean }[] = [];
      let i = 0;
      for (const el of document.querySelectorAll(sel)) {
        el.removeAttribute("data-atlas-control");
        const role = el.getAttribute("role") ?? "";
        if (["tab", "switch", "checkbox", "radio", "menuitemcheckbox", "menuitemradio", "option"].includes(role)) continue;
        if (el.hasAttribute("aria-pressed")) continue; // a toggle changes state
        if (el.closest('a[href], [role="dialog"], [role="menu"], dialog')) continue;
        // .form also covers a button tied to a form elsewhere with form="id".
        if ((el as HTMLButtonElement).type === "submit" && (el as HTMLButtonElement).form) continue;
        if ((el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true" || !visible(el)) continue;
        const name = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 60);
        if (!name) continue;
        el.setAttribute("data-atlas-control", String(i));
        out.push({ idx: i++, name, pop: el.hasAttribute("aria-haspopup") || el.hasAttribute("aria-expanded") || el.tagName === "SUMMARY" });
      }
      // Controls that announce a popup go first.
      return out.sort((a, b) => Number(b.pop) - Number(a.pop) || a.idx - b.idx);
    });
  }

  private async shootPopups(path: string, v: Visit, collectLink: (href: string) => void): Promise<void> {
    const first = await this.tagControls();
    const names = [...new Set(first.map((c) => c.name))].filter((n) => !matchesAny(n, this.config.skipControls)).slice(0, this.config.popupsPerPage);
    let baseline = await this.overlayCount();
    let sig = await this.signature();
    for (const name of names) {
      try {
        const controls = await this.tagControls();
        const c = controls.find((x) => x.name === name);
        if (!c) continue;
        await this.page.locator(`[data-atlas-control="${c.idx}"]`).first().click({ timeout: 3000 });
        await this.settle();
        if (this.currentPath() !== v.finalPath) {
          collectLink(this.page.url());
          await this.goto(path);
          baseline = await this.overlayCount();
          sig = await this.signature();
          continue;
        }
        if ((await this.overlayCount()) > baseline) {
          v.shots.push({ kind: "popup", name, png: await this.shootViewport() });
          await this.gatherLinks(v, collectLink);
        }
        await this.page.keyboard.press("Escape");
        await this.settle();
        if ((await this.overlayCount()) > baseline || this.currentPath() !== v.finalPath || (await this.signature()) !== sig) {
          await this.goto(path);
          baseline = await this.overlayCount();
          sig = await this.signature();
        }
      } catch {
        await this.goto(path).catch(() => {});
      }
    }
  }
}
