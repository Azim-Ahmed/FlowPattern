import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { EXAMPLES } from "@/components/flow-examples";
import flowSource from "@/components/flow-examples.tsx?raw";
import { Workflow, Code2, Eye, Copy, Check } from "lucide-react";
import { Highlight, themes } from "prism-react-renderer";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "React Flow Examples — 12 clean patterns" },
      { name: "description", content: "A curated gallery of 12 polished @xyflow/react examples with live preview and source code: pipelines, mind maps, org charts, decision trees and more." },
      { property: "og:title", content: "React Flow Examples — 12 clean patterns" },
      { property: "og:description", content: "Twelve polished, copy-pasteable @xyflow/react examples with live preview and source." },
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
  const end = index + 1 < headers.length ? headers[index + 1].start : source.indexOf("/* ---------- Registry", start);
  return source.slice(start, end > 0 ? end : undefined).trimEnd();
}

function Gallery() {
  const [activeId, setActiveId] = useState(EXAMPLES[0].id);
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);
  const activeIndex = EXAMPLES.findIndex((e) => e.id === activeId);
  const active = EXAMPLES[activeIndex];
  const Active = active.component;

  const code = useMemo(() => extractSection(flowSource, activeIndex), [activeIndex]);

  const onCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/40 backdrop-blur sticky top-0 z-20">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Workflow size={18} />
          </div>
          <div>
            <h1 className="text-base font-semibold leading-tight">React Flow Examples</h1>
            <p className="text-xs text-muted-foreground">12 clean patterns · live preview + source</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <a
              href="https://www.visualflow.dev"
              target="_blank"
              rel="noopener"
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent transition"
            >
              VisualFlow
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

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[260px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <nav className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {EXAMPLES.map((ex, i) => {
              const isActive = ex.id === activeId;
              return (
                <button
                  key={ex.id}
                  onClick={() => setActiveId(ex.id)}
                  className={`group flex shrink-0 items-center gap-3 rounded-lg border px-3 py-2 text-left transition ${
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-accent"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-mono ${
                      isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={`text-sm font-medium ${isActive ? "text-foreground" : "text-foreground/80"}`}>
                    {ex.title}
                  </span>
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
            <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              Example {activeIndex + 1} / {EXAMPLES.length}
            </span>
          </div>

          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            {/* Tab bar */}
            <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-2">
              <div className="inline-flex rounded-lg border border-border bg-card p-0.5">
                <button
                  onClick={() => setTab("preview")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    tab === "preview" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Eye size={13} /> Preview
                </button>
                <button
                  onClick={() => setTab("code")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    tab === "code" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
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
                <span className="hidden sm:inline text-[11px] text-muted-foreground pr-1">
                  Drag · scroll to zoom · connect handles
                </span>
              )}
            </div>

            {tab === "preview" ? (
              <div className="h-[560px] w-full p-2 bg-flow-canvas">
                <Active />
              </div>
            ) : (
              <Highlight code={code} language="tsx" theme={themes.nightOwl}>
                {({ className, style, tokens, getLineProps, getTokenProps }) => (
                  <div className="h-[560px] w-full overflow-auto" style={{ ...style, background: "#011627" }}>
                    <pre className={`${className} text-[12.5px] leading-relaxed font-mono p-0 m-0`} style={{ background: "transparent" }}>
                      {tokens.map((line, i) => {
                        const lineProps = getLineProps({ line });
                        return (
                          <div key={i} {...lineProps} className="flex hover:bg-white/5">
                            <span className="select-none pl-4 pr-4 text-right text-slate-500 w-12 shrink-0 tabular-nums">{i + 1}</span>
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
          <span>Built with @xyflow/react · {EXAMPLES.length} examples · MIT-friendly snippets</span>
          <span>
            Crafted by{" "}
            <a
              href="https://www.visualflow.dev"
              target="_blank"
              rel="noopener"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              VisualFlow
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
