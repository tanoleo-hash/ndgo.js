  NDgo.js v2 — Next Data Go :root { --bg: #0f172a; --surface: #1e293b; --surface-2: #0b1120; --text: #f8fafc; --muted: #94a3b8; --accent: #38bdf8; --border: #334155; --code-bg: #020617; } \* { box-sizing: border-box; } body { margin: 0; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); line-height: 1.65; } .container { max-width: 900px; margin: 0 auto; padding: 48px 24px 80px; } header { border-bottom: 1px solid var(--border); padding-bottom: 24px; margin-bottom: 36px; } .badge { display: inline-block; background: rgba(56, 189, 248, 0.15); color: var(--accent); border: 1px solid rgba(56, 189, 248, 0.35); padding: 4px 10px; border-radius: 999px; font-size: 0.8rem; font-weight: 600; margin-bottom: 12px; } h1 { margin: 0 0 8px; font-size: 2.25rem; letter-spacing: -0.02em; } .subtitle { margin: 0; color: var(--muted); font-size: 1.05rem; } h2 { margin-top: 40px; margin-bottom: 14px; font-size: 1.4rem; border-bottom: 1px solid var(--border); padding-bottom: 8px; } ul { padding-left: 20px; margin: 12px 0; } li { margin-bottom: 8px; } pre { background: var(--code-bg); border: 1px solid var(--border); border-radius: 10px; padding: 16px; overflow-x: auto; margin: 16px 0; } code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 0.9rem; } :not(pre)>code { background: var(--surface); padding: 2px 6px; border-radius: 5px; color: var(--accent); } table { width: 100%; border-collapse: collapse; margin: 16px 0; background: var(--surface); border-radius: 10px; overflow: hidden; } th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--border); font-size: 0.92rem; } th { background: var(--surface-2); color: var(--accent); font-weight: 600; } tr:last-child td { border-bottom: none; } footer { margin-top: 48px; padding-top: 20px; border-top: 1px solid var(--border); color: var(--muted); font-size: 0.9rem; }

NDgo v2.0

# NDgo.js 🚀

**Next Data Go** — A lightweight, human-friendly data notation library for JavaScript without setup or dependencies.

## ✨ Features

-   **No Quotes Required:** Keys and strings do not need double quotes unless preserving special characters like commas.
-   **Comments Supported:** Add comments easily using `#` or `//`.
-   **Flexible Syntax:** Supports `yes`/`no` and `true`/`false` booleans, `null`/`none` values, `>` nested group paths, and both inline and multi-line (`-`) lists.
-   **Zero Dependencies:** Runs directly in the browser via CDN or local JS script.
-   **Bidirectional Converter:** Convert between NDgo format and standard JSON seamlessly.

## 📦 Quick Start (CDN)

Include `ndgo.js` directly in your HTML file without running `npm install`:

```
<script src="https://cdn.jsdelivr.net/gh/tanoleo-hash/ndgo.js@main/ndgo.js"></script>
<script src="https://cdn.jsdelivr.net/gh/tanoleo-hash/ndgo.js@main/ndgo_converter.js"></script>
```

## 💡 Usage Example

```
<script>
  const text = `
    # NDgo v2 Data Example
    // Comments work with both # and //

    create group = School > Class 10 > Student
    set = Su Su, Aung Aung
    total = 200
    is active = yes
    graduated = no
    nickname = none
    hometown = "Yangon, Myanmar"

    scores =
      - 85
      - 92
      - 78
  `;

  // Parse NDgo text to JavaScript Object
  const data = NDgo.parse(text);
  console.log(data);
</script>
```

## 📊 Syntax Comparison

| Feature | JSON | NDgo v2 |
| --- | --- | --- |
| Comments | ❌ No | ✅ Yes (`#` and `//`) |
| Quotes Required | ✅ Yes (`"key"`) | ❌ No (optional for values with commas) |
| Booleans & Null | `true`, `false`, `null` | `yes`/`no`, `true`/`false`, `null`/`none` |
| Lists / Arrays | Square Brackets `[...]` | Inline comma list or multi-line `-` items |
| Group Syntax | Nested Brackets `{}` | Path Operator (`create group = A > B`) |

**📄 License:** Apache 2.0 License © 2026 NDgo Project
