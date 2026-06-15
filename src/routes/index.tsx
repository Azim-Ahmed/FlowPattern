import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { EXAMPLES } from "@/components/flow-examples";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import flowSource from "@/components/flow-examples.tsx?raw";
import { Workflow, Code2, Eye, Copy, Check, Maximize2, Minimize2 } from "lucide-react";
import { Highlight, themes } from "prism-react-renderer";

const VALID_IDS = new Set(EXAMPLES.map((e) => e.id));

export const Route = createFileRoute("/")({
  validateSearch: (search): { ex: string; embed?: boolean } => ({
    ex:
      typeof search.ex === "string" && VALID_IDS.has(search.ex)
        ? search.ex
        : EXAMPLES[0].id,
    embed: search.embed === true || search.embed === "true",
  }),
  head: () => ({
    meta: [
      { title: `${SITE_NAME} — free open-source React Flow examples` },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:title", content: `${SITE_NAME} — free open-source React Flow examples` },
      { property: "og:description", content: SITE_DESCRIPTION },
    ],
  }),
  component: Gallery,
});

const SECTION_RE = /\/\* =+\s*\*\s*\d+\.\s*([^\n]+?)\s*\*\s*=+\s*\*\//g;

function extractSection(source: string, index: number): string {
  const headers: { name: string; start: number }[] = [];
  let m: RegExpExecArray | null;
  SECTION_RE.lastIndex = 0;
  while ((m = SECTION_RE.exec(source))) {
    headers.push({ name: m[1], start: m.index });
  }
  if (index < 0 || index >= headers.length) return source.trim();
  const start = headers[index].start;
  const end =
    index + 1 < headers.length
      ? headers[index + 1].start
      : source.indexOf("/* ---------- Registry", start);
  return source.slice(start, end > 0 ? end : undefined).trimEnd();
}

function Gallery() {
  const { ex, embed } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const activeId = VALID_IDS.has(ex) ? ex : EXAMPLES[0].id;
  const activeIndex = EXAMPLES.findIndex((e) => e.id === activeId);
  const active = EXAMPLES[activeIndex];
  const Active = active.component;

  const setActiveId = (id: string) => {
    navigate({ search: (s) => ({ ...s, ex: id }), replace: true });
    setTab("preview");
  };

  const toggleEmbed = () => {
    navigate({ search: (s) => ({ ...s, embed: !embed }), replace: true });
  };

  const code = useMemo(() => extractSection(flowSource, activeIndex), [activeIndex]);

  const onCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  /* ── Embed / preview-only mode ─────────────────────────────── */
  if (embed) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col">
        {/* title row */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-card/80 backdrop-blur px-4 py-2.5 shrink-0">
          <div>
            <h2 className="text-sm font-semibold leading-tight text-foreground">{active.title}</h2>
            <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">{active.description}</p>
          </div>
          <button
            onClick={toggleEmbed}
            title="Exit preview-only mode"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent transition shrink-0"
          >
            <Minimize2 size={13} />
            Exit preview
          </button>
        </div>
        {/* tab bar */}
        <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-2 shrink-0">
          <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
            <button
              onClick={() => setTab("preview")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                tab === "preview"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye size={13} /> Preview
            </button>
            <button
              onClick={() => setTab("code")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                tab === "code"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Code2 size={13} /> Code
            </button>
          </div>
          {tab === "code" && (
            <button
              onClick={onCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition"
            >
              {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
              {copied ? "Copied" : "Copy"}
            </button>
          )}
          {tab === "preview" && (
            <span className="hidden sm:inline text-[11px] text-muted-foreground">
              Drag · scroll to zoom · connect handles
            </span>
          )}
        </div>
        {/* content */}
        <div className="flex-1 min-h-0">
          {tab === "preview" ? (
            <div className="h-full w-full bg-flow-canvas">
              <Active />
            </div>
          ) : (
            <Highlight code={code} language="tsx" theme={themes.nightOwl}>
              {({ className, style, tokens, getLineProps, getTokenProps }) => (
                <div className="h-full w-full overflow-auto" style={{ ...style, background: "#011627" }}>
                  <pre
                    className={`${className} text-[12.5px] leading-relaxed font-mono p-0 m-0`}
                    style={{ background: "transparent" }}
                  >
                    {tokens.map((line, i) => {
                      const lineProps = getLineProps({ line });
                      return (
                        <div key={i} {...lineProps} className="flex hover:bg-white/5">
                          <span className="select-none pl-4 pr-4 text-right text-slate-500 w-12 shrink-0 tabular-nums">
                            {i + 1}
                          </span>
                          <span className="flex-1 pr-5 whitespace-pre">
                            {line.map((token, key) => (
                              <span key={key} {...getTokenProps({ token })} />
                            ))}
                          </span>
                        </div>
                      );
                    })}
                  </pre>
                </div>
              )}
            </Highlight>
          )}
        </div>
      </div>
    );
  }

  /* ── Normal gallery mode ────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/40 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Workflow size={18} />
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">{SITE_NAME}</h1>
            <p className="text-xs text-muted-foreground">{SITE_TAGLINE}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <a
              href="https://github.com/Azim-Ahmed/FlowPattern"
              target="_blank"
              rel="noopener"
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent transition"
            >
              GitHub
            </a>
            <a
              href="https://reactflow.dev"
              target="_blank"
              rel="noreferrer"
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent transition"
            >
              Docs
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-[72px] lg:self-start lg:max-h-[calc(100vh-90px)] lg:overflow-y-auto lg:pr-1">
          <p className="mb-2 hidden px-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground lg:block">
            {EXAMPLES.length} examples
          </p>
          <nav className="flex flex-col gap-1">
            {EXAMPLES.map((ex, i) => {
              const isActive = ex.id === activeId;
              return (
                <button
                  key={ex.id}
                  onClick={() => setActiveId(ex.id)}
                  title={ex.description}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-all ${
                    isActive
                      ? "bg-primary/8 text-foreground shadow-sm ring-1 ring-primary/20"
                      : "text-foreground/70 hover:bg-accent hover:text-foreground"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-mono font-bold ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="truncate text-sm font-medium">{ex.title}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{active.title}</h2>
              <p className="text-sm text-muted-foreground">{active.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <code className="rounded border border-border bg-muted px-2 py-0.5 text-[11px] font-mono text-muted-foreground">
                ?ex={activeId}
              </code>
              <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
                {activeIndex + 1} / {EXAMPLES.length}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            {/* Tab bar */}
            <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-2">
              <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
                <button
                  onClick={() => setTab("preview")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    tab === "preview"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Eye size={13} /> Preview
                </button>
                <button
                  onClick={() => setTab("code")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    tab === "code"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Code2 size={13} /> Code
                </button>
              </div>

              <div className="flex items-center gap-2">
                {tab === "code" && (
                  <button
                    onClick={onCopy}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition"
                  >
                    {copied ? (
                      <Check size={13} className="text-emerald-500" />
                    ) : (
                      <Copy size={13} />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                )}
                {tab === "preview" && (
                  <span className="hidden sm:inline text-[11px] text-muted-foreground">
                    Drag · scroll to zoom · connect handles
                  </span>
                )}
                {/* Preview-only toggle */}
                <button
                  onClick={toggleEmbed}
                  title="Preview only — hides sidebar and header"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition"
                >
                  <Maximize2 size={13} />
                  <span className="hidden sm:inline">Preview only</span>
                </button>
              </div>
            </div>

            {tab === "preview" ? (
              <div className="h-[560px] w-full p-2 bg-flow-canvas">
                <Active />
              </div>
            ) : (
              <Highlight code={code} language="tsx" theme={themes.nightOwl}>
                {({ className, style, tokens, getLineProps, getTokenProps }) => (
                  <div
                    className="h-[560px] w-full overflow-auto"
                    style={{ ...style, background: "#011627" }}
                  >
                    <pre
                      className={`${className} text-[12.5px] leading-relaxed font-mono p-0 m-0`}
                      style={{ background: "transparent" }}
                    >
                      {tokens.map((line, i) => {
                        const lineProps = getLineProps({ line });
                        return (
                          <div key={i} {...lineProps} className="flex hover:bg-white/5">
                            <span className="select-none pl-4 pr-4 text-right text-slate-500 w-12 shrink-0 tabular-nums">
                              {i + 1}
                            </span>
                            <span className="flex-1 pr-5 whitespace-pre">
                              {line.map((token, key) => (
                                <span key={key} {...getTokenProps({ token })} />
                              ))}
                            </span>
                          </div>
                        );
                      })}
                    </pre>
                  </div>
                )}
              </Highlight>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-6 py-4 text-xs text-muted-foreground flex flex-wrap items-center justify-between gap-2">
          <span>
            Open source · Free forever · Built with @xyflow/react ·{" "}
            {EXAMPLES.length} examples · MIT-friendly snippets
          </span>
          <span>
            <a
              href="https://github.com/Azim-Ahmed/FlowPattern"
              target="_blank"
              rel="noopener"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              GitHub ↗
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
