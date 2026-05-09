"use client";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Code2, Zap, ShieldAlert, Gauge, Sparkles, AlertTriangle,
  Info, CheckCircle2, Copy, Check, Loader2, ChevronDown,
  Lock, TrendingUp, FileCode2,
} from "lucide-react";
import type { CodeReview, Language } from "@/types";

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
  { value: "csharp", label: "C#" },
  { value: "other", label: "Otro" },
];

const SEVERITY_CONFIG = {
  critical: { color: "#ef4444", bg: "#1f0808", border: "#3d1010", icon: AlertTriangle, label: "Crítico" },
  warning:  { color: "#f59e0b", bg: "#1f1208", border: "#3d2010", icon: AlertTriangle, label: "Advertencia" },
  info:     { color: "#06b6d4", bg: "#071520", border: "#0e2a40", icon: Info,          label: "Info" },
};

const features = [
  { icon: ShieldAlert, title: "Seguridad", description: "Detecta vulnerabilidades, inyecciones y malas prácticas de seguridad.", color: "#ef4444" },
  { icon: Gauge,       title: "Rendimiento", description: "Identifica cuellos de botella y sugiere optimizaciones concretas.", color: "#f59e0b" },
  { icon: Sparkles,    title: "Refactoring",  description: "Recibe una versión mejorada del mismo código, lista para copiar.",  color: "#10b981" },
  { icon: FileCode2,   title: "10 lenguajes", description: "JS, TS, Python, Java, Go, Rust, C++, PHP, Ruby, C# y más.",        color: "#06b6d4" },
];

const EXAMPLE_CODE = `function getUserData(userId) {
  const query = "SELECT * FROM users WHERE id = " + userId;
  const result = db.execute(query);

  var userData = result[0];
  if (userData != null) {
    console.log("User found: " + userData.password);
    return userData;
  }
}`;

export default function CodeLensPage() {
  const [code, setCode]           = useState("");
  const [language, setLanguage]   = useState<Language>("javascript");
  const [streaming, setStreaming] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [review, setReview]       = useState<CodeReview | null>(null);
  const [error, setError]         = useState("");
  const [copied, setCopied]       = useState<string | null>(null);
  const [hljs, setHljs]           = useState<typeof import("highlight.js").default | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Lazy-load highlight.js on client only
  useEffect(() => {
    import("highlight.js").then((mod) => setHljs(mod.default));
  }, []);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  const handleReview = async () => {
    if (!code.trim() || streaming) return;
    setStreaming(true);
    setStreamText("");
    setReview(null);
    setError("");

    let fullText = "";
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language }),
      });

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
          setStreamText(fullText);
        }
      }
      const parsed = JSON.parse(fullText) as CodeReview;
      setReview(parsed);
    } catch {
      setError("Error al analizar el código. Inténtalo de nuevo.");
    } finally {
      setStreaming(false);
    }
  };

  const scoreColor = review
    ? review.quality_score >= 80 ? "#10b981"
    : review.quality_score >= 60 ? "#06b6d4"
    : review.quality_score >= 40 ? "#f59e0b"
    : "#ef4444"
    : "#10b981";

  const scoreLabel = review
    ? review.quality_score >= 80 ? "Excelente"
    : review.quality_score >= 60 ? "Bueno"
    : review.quality_score >= 40 ? "Mejorable"
    : "Deficiente"
    : "";

  const highlightedCode = review && hljs
    ? hljs.highlight(review.refactored_code, { language: language === "other" ? "plaintext" : language, ignoreIllegals: true }).value
    : null;

  return (
    <div style={{ backgroundColor: "#050f0a", minHeight: "100vh", color: "#e2f0e8" }}>
      {/* NAV */}
      <nav style={{ borderBottom: "1px solid #1a3025", padding: "0 24px", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, background: "rgba(5,15,10,0.9)", backdropFilter: "blur(12px)", zIndex: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: "linear-gradient(135deg,#10b981,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Code2 size={13} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: 15 }}>CodeLens</span>
        </div>
        <div style={{ fontSize: 13, color: "#5a8a6a" }}>Powered by Groq AI</div>
      </nav>

      {/* HERO */}
      <section className="hero-grid" style={{ padding: "72px 24px 56px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>

          {/* Left */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 100, padding: "6px 16px", marginBottom: 24, fontSize: 13, color: "#10b981" }}>
              <Zap size={14} /> Code review de senior dev, en segundos
            </div>
            <h1 style={{ fontSize: "clamp(32px,4vw,54px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 20, letterSpacing: "-1.5px" }}>
              Revisa tu código como un{" "}
              <span className="gradient-text">senior engineer</span>
            </h1>
            <p style={{ fontSize: 16, color: "#5a8a6a", lineHeight: 1.65, marginBottom: 32 }}>
              Pega cualquier fragmento de código y la IA lo analiza en tiempo real: calidad, bugs, seguridad, rendimiento y una versión refactorizada lista para usar.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {features.map((f) => (
                <div key={f.title} className="glow-card" style={{ padding: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${f.color}18`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                    <f.icon size={16} color={f.color} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: 12, color: "#5a8a6a", lineHeight: 1.5 }}>{f.description}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — code input */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55, delay: 0.1 }}>
            <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 16, padding: 24 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 16 }}>Analiza tu código</h2>

              {/* Language selector */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#5a8a6a", display: "block", marginBottom: 6 }}>Lenguaje</label>
                <div style={{ position: "relative" }}>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    style={{ width: "100%", background: "#0f2018", border: "1px solid #2a4535", borderRadius: 8, padding: "9px 36px 9px 12px", color: "#e2f0e8", fontSize: 13, outline: "none", appearance: "none", cursor: "pointer" }}
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.value} value={l.value}>{l.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} color="#5a8a6a" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                </div>
              </div>

              {/* Code textarea */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#5a8a6a" }}>Tu código</label>
                  <button
                    onClick={() => setCode(EXAMPLE_CODE)}
                    style={{ fontSize: 11, color: "#10b981", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
                  >
                    Cargar ejemplo
                  </button>
                </div>
                <textarea
                  ref={textareaRef}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={streaming}
                  rows={10}
                  placeholder={`// Pega aquí tu código ${LANGUAGES.find(l => l.value === language)?.label ?? ""}...`}
                  style={{ width: "100%", background: "#0a1408", border: "1px solid #2a4535", borderRadius: 8, padding: "12px", color: "#a8d8b8", fontSize: 13, outline: "none", resize: "vertical", lineHeight: 1.6, fontFamily: "monospace", opacity: streaming ? 0.6 : 1 }}
                  onKeyDown={(e) => { if (e.ctrlKey && e.key === "Enter") handleReview(); }}
                />
                <p style={{ fontSize: 11, color: "#3a5a4a", marginTop: 4 }}>Ctrl+Enter para analizar</p>
              </div>

              {error && <p style={{ color: "#ef4444", fontSize: 12, marginBottom: 12 }}>{error}</p>}

              <button
                onClick={handleReview}
                disabled={!code.trim() || streaming}
                style={{ width: "100%", padding: "12px", borderRadius: 9, border: "none", background: (!code.trim() || streaming) ? "#1a3025" : "linear-gradient(135deg,#10b981,#06b6d4)", color: "white", fontSize: 14, fontWeight: 700, cursor: (!code.trim() || streaming) ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                {streaming
                  ? <><Loader2 size={15} style={{ animation: "spin 0.8s linear infinite" }} /> Analizando con IA…</>
                  : <><Zap size={15} /> Analizar código</>
                }
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STREAMING RAW */}
      {streaming && !review && (
        <div style={{ maxWidth: 1100, margin: "0 auto 24px", padding: "0 24px" }}>
          <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 14, padding: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#10b981", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
              <Zap size={13} /> Analizando…
            </div>
            <div style={{ fontFamily: "monospace", fontSize: 12, color: "#5a8a6a", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
              {streamText}<span className="cursor" />
            </div>
          </div>
        </div>
      )}

      {/* RESULTS */}
      {review && (
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px 60px" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

            {/* Score + Summary */}
            <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 16, padding: 28, marginBottom: 20, display: "flex", alignItems: "center", gap: 24 }}>
              {/* Score ring */}
              <div style={{ flexShrink: 0, width: 90, height: 90, borderRadius: "50%", background: `conic-gradient(${scoreColor} ${review.quality_score * 3.6}deg, #1a3025 0deg)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <div style={{ position: "absolute", inset: 8, borderRadius: "50%", background: "#0a1a10", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: scoreColor, lineHeight: 1 }}>{review.quality_score}</span>
                  <span style={{ fontSize: 9, color: scoreColor, opacity: 0.7 }}>/100</span>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: scoreColor, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4 }}>{scoreLabel}</div>
                <p style={{ fontSize: 15, color: "#e2f0e8", lineHeight: 1.6, margin: 0 }}>{review.summary}</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>

              {/* Issues */}
              <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 14, padding: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#e2f0e8", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <AlertTriangle size={13} /> Issues encontrados <span style={{ background: "#1a3025", borderRadius: 100, padding: "1px 8px", fontSize: 11, color: "#5a8a6a" }}>{review.issues.length}</span>
                </div>
                {review.issues.length === 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#10b981", fontSize: 13 }}>
                    <CheckCircle2 size={14} /> Sin issues detectados
                  </div>
                )}
                {review.issues.map((issue, i) => {
                  const conf = SEVERITY_CONFIG[issue.severity];
                  return (
                    <div key={i} style={{ background: conf.bg, border: `1px solid ${conf.border}`, borderRadius: 9, padding: 12, marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5 }}>
                        <conf.icon size={12} color={conf.color} />
                        <span style={{ fontSize: 11, fontWeight: 700, color: conf.color }}>{conf.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#e2f0e8" }}>{issue.title}</span>
                      </div>
                      <p style={{ fontSize: 12, color: "#a8c8b8", lineHeight: 1.45, margin: 0 }}>{issue.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* Security + Performance */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 14, padding: 18, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#ef4444", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    <Lock size={13} /> Riesgos de seguridad
                  </div>
                  {review.security_risks.length === 0
                    ? <p style={{ fontSize: 12, color: "#5a8a6a" }}>✓ Sin riesgos de seguridad detectados</p>
                    : review.security_risks.map((r, i) => (
                        <p key={i} style={{ fontSize: 12, color: "#f8a8a8", marginBottom: 5, lineHeight: 1.4 }}>• {r}</p>
                      ))
                  }
                </div>
                <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 14, padding: 18, flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#f59e0b", marginBottom: 12, display: "flex", alignItems: "center", gap: 6 }}>
                    <TrendingUp size={13} /> Rendimiento
                  </div>
                  {review.performance_tips.length === 0
                    ? <p style={{ fontSize: 12, color: "#5a8a6a" }}>✓ Sin sugerencias de rendimiento</p>
                    : review.performance_tips.map((t, i) => (
                        <p key={i} style={{ fontSize: 12, color: "#fcd38a", marginBottom: 5, lineHeight: 1.4 }}>• {t}</p>
                      ))
                  }
                </div>
              </div>
            </div>

            {/* Refactored code */}
            <div style={{ background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#10b981", display: "flex", alignItems: "center", gap: 6 }}>
                  <Sparkles size={13} /> Versión refactorizada
                </div>
                <button
                  onClick={() => copyToClipboard(review.refactored_code, "refactored")}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 7, border: "1px solid #2a4535", background: "transparent", color: "#5a8a6a", fontSize: 12, cursor: "pointer" }}
                >
                  {copied === "refactored" ? <><Check size={12} color="#10b981" /> Copiado</> : <><Copy size={12} /> Copiar</>}
                </button>
              </div>
              <div style={{ background: "#0a1408", borderRadius: 10, padding: 16, overflowX: "auto" }}>
                {highlightedCode
                  ? <pre style={{ margin: 0 }}><code className="hljs" dangerouslySetInnerHTML={{ __html: highlightedCode }} /></pre>
                  : <pre style={{ margin: 0, fontFamily: "monospace", fontSize: 13, color: "#a8d8b8", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{review.refactored_code}</pre>
                }
              </div>
            </div>

            {/* Verdict + New review */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20, background: "#0a1a10", border: "1px solid #1a3025", borderRadius: 12, padding: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <CheckCircle2 size={15} color="#10b981" />
                <span style={{ fontSize: 13, color: "#a8c8b8" }}>{review.verdict}</span>
              </div>
              <button
                onClick={() => { setReview(null); setCode(""); setStreamText(""); textareaRef.current?.focus(); }}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 8, border: "none", background: "linear-gradient(135deg,#10b981,#06b6d4)", color: "white", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
              >
                <Code2 size={13} /> Analizar otro
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
