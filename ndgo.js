// ndgo.js - Zero Dependency, Pure JS NDgo Parser (v2.0.0)
(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NDgo = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  class NDgo {
    // Value အရေအတွက်အလိုက် အလိုအလျောက် Auto-Map လုပ်ပေးမည့် Default Field များ
    static defaultFields = ['id', 'name', 'role', 'status'];

    static parse(text) {
      const result = {};
      const lines = String(text || '').split(/\r?\n/);
      let currentGroupPath = [];
      let pendingList = null; // { path, key, items }

      const flushPendingList = () => {
        if (!pendingList) return;
        this._setValue(result, pendingList.path, pendingList.key, pendingList.items);
        pendingList = null;
      };

      for (let rawLine of lines) {
        const line = rawLine.trim();

        // Empty lines or # / // comments
        if (!line || line.startsWith('#') || line.startsWith('//')) {
          continue;
        }

        // Multi-line list item: "- value"
        if (/^-\s+/.test(line) && pendingList) {
          const itemRaw = line.replace(/^-\s+/, '').trim();
          pendingList.items.push(this._parseValue(itemRaw));
          continue;
        }

        // Any non-list line closes an active multi-line list
        flushPendingList();

        // Group / Sub-group declaration
        if (line.startsWith('create group =') || line.startsWith('create sub group =')) {
          const eqIdx = line.indexOf('=');
          const pathStr = line.slice(eqIdx + 1).trim();
          const parts = pathStr
            ? this._splitOutsideQuotes(pathStr, '>').map(p => this._stripQuotes(p.trim()))
            : [];

          if (line.startsWith('create group =')) {
            currentGroupPath = parts;
          } else {
            currentGroupPath = [...currentGroupPath, ...parts];
          }

          if (currentGroupPath.length > 0) {
            this._ensurePath(result, currentGroupPath);
          }
          continue;
        }

        // Special "set =" shorthand -> maps to "members"
        if (line.startsWith('set =')) {
          const eqIdx = line.indexOf('=');
          const rhs = line.slice(eqIdx + 1).trim();

          if (!rhs) {
            pendingList = {
              path: [...currentGroupPath],
              key: 'members',
              items: []
            };
          } else {
            const values = this._splitOutsideQuotes(rhs, ',')
              .map(v => v.trim())
              .filter(v => v !== '')
              .map(v => this._parseValue(v));
            this._setValue(result, currentGroupPath, 'members', values);
          }
          continue;
        }

        // Standard "key = value"
        if (line.includes('=')) {
          const eqIdx = line.indexOf('=');
          const key = line.slice(0, eqIdx).trim();
          const rawVal = line.slice(eqIdx + 1).trim();

          if (!key) continue;

          // Multi-line list started with "key ="
          if (rawVal === '') {
            pendingList = {
              path: [...currentGroupPath],
              key,
              items: []
            };
            continue;
          }

          const commaParts = this._splitOutsideQuotes(rawVal, ',');

          // ၁။ Quote ပြင်ပမှာ Comma ပါဝင်ပါက Auto Fields Mapping ပြုလုပ်ခြင်း
          if (commaParts.length > 1) {
            const values = commaParts
              .map(v => v.trim())
              .filter(v => v !== '')
              .map(v => this._parseValue(v));

            const autoObj = {};
            values.forEach((v, index) => {
              const fieldName = this.defaultFields[index] || `field_${index + 1}`;
              autoObj[fieldName] = v;
            });

            this._setValue(result, currentGroupPath, key, autoObj);
          }
          // ၂။ Single Value (Number ဆိုလျှင် { id: parsedVal } အဖြစ် Auto Map လုပ်ခြင်း)
          else {
            const singleRaw = commaParts[0].trim();
            const isQuoted = this._isQuoted(singleRaw);
            const parsedVal = this._parseValue(singleRaw);

            if (!isQuoted && typeof parsedVal === 'number') {
              this._setValue(result, currentGroupPath, key, { id: parsedVal });
            } else {
              this._setValue(result, currentGroupPath, key, parsedVal);
            }
          }
        }
      }

      flushPendingList();
      return result;
    }

    static _isQuoted(val) {
      return (
        (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
        (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
      );
    }

    static _stripQuotes(val) {
      if (this._isQuoted(val)) {
        return val.slice(1, -1);
      }
      return val;
    }

    static _splitOutsideQuotes(str, delimiter) {
      const parts = [];
      let current = '';
      let quoteChar = null;

      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (quoteChar) {
          current += ch;
          if (ch === quoteChar) quoteChar = null;
        } else if (ch === '"' || ch === "'") {
          current += ch;
          quoteChar = ch;
        } else if (ch === delimiter) {
          parts.push(current);
          current = '';
        } else {
          current += ch;
        }
      }

      parts.push(current);
      return parts;
    }

    static _parseValue(val) {
      if (val === undefined || val === null) return null;
      const trimmed = String(val).trim();
      if (trimmed === '') return null;

      if (this._isQuoted(trimmed)) {
        return trimmed.slice(1, -1);
      }

      const lower = trimmed.toLowerCase();
      if (lower === 'yes' || lower === 'true') return true;
      if (lower === 'no' || lower === 'false') return false;
      if (lower === 'null' || lower === 'none') return null;

      if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
        return Number(trimmed);
      }

      return trimmed;
    }

    static _ensurePath(obj, path) {
      let curr = obj;
      for (const key of path) {
        if (!curr[key] || typeof curr[key] !== 'object' || Array.isArray(curr[key])) {
          curr[key] = {};
        }
        curr = curr[key];
      }
    }

    static _setValue(obj, path, key, value) {
      let curr = obj;
      for (const p of path) {
        if (!curr[p] || typeof curr[p] !== 'object' || Array.isArray(curr[p])) {
          curr[p] = {};
        }
        curr = curr[p];
      }
      curr[key] = value;
    }
  }

  return NDgo;
}));
