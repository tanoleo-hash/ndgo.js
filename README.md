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
