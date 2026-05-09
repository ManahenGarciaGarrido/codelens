# CodeLens — AI Code Reviewer

Pega tu código y recibe en segundos una revisión completa: puntuación de calidad, bugs, riesgos de seguridad, sugerencias de rendimiento y versión refactorizada con syntax highlighting.

**Stack:** Next.js 16 · TypeScript · Groq AI (Llama 3.3 70B) · highlight.js · Framer Motion

## Features

- ⚡ **Streaming en tiempo real** — La evaluación aparece mientras la IA la genera
- 🛡️ **Análisis de seguridad** — Detecta SQL injection, XSS, credenciales hardcoded y más
- 🚀 **Sugerencias de rendimiento** — Identifica cuellos de botella concretos
- ✨ **Código refactorizado** — Versión mejorada lista para copiar, con syntax highlighting
- 🌐 **10 lenguajes** — JS, TS, Python, Java, Go, Rust, C++, PHP, Ruby, C#

## Quick Start

```bash
git clone https://github.com/tu-usuario/codelens.git
cd codelens
npm install
cp .env.example .env.local
# Añade tu GROQ_API_KEY en .env.local
npm run dev
```

## Environment Variables

```env
GROQ_API_KEY=gsk_...
```

Obtén tu key gratuita en [console.groq.com](https://console.groq.com).

## Deploy

```bash
npm run build
```

1. Push a GitHub
2. Importa en [vercel.com](https://vercel.com)
3. Añade `GROQ_API_KEY` en Environment Variables
4. Deploy 🚀

## License

MIT
