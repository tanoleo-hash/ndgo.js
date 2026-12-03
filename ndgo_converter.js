class NDgoConverter {

  // ==========================================
  // ၁။ NDgo စာသား -> JSON String သို့ ပြောင်းခြင်း
  // ==========================================
  static ndgoToJson(ndgoText, pretty = true) {
    const jsObj = NDgoConverter.ndgoToObj(ndgoText);
    return JSON.stringify(jsObj, null, pretty ? 2 : 0);
  }

  // NDgo စာသား -> JS Object သို့ ပြောင်းလဲပေးသည့် Parser (v2)
  static ndgoToObj(text) {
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

      // Comment သို့မဟုတ် လိုင်းအလွတ်များကို ကျော်မည်
      if (!line || line.startsWith('#') || line.startsWith('//')) {
        continue;
      }

      // Multi-line list item: "- value"
      if (/^-\s+/.test(line) && pendingList) {
        const itemRaw = line.replace(/^-\s+/, '').trim();
        pendingList.items.push(this._parseValue(itemRaw));
        continue;
      }

      // List မဟုတ်သော line ရောက်လျှင် pending list ကို သိမ်းမည်
      flushPendingList();

      // Group / Sub group ဖန်တီးခြင်း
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

      // set = A, B, C (Inline or Multi-line List) -> members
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

      // Key = Value (Inline or Multi-line List)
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
        if (commaParts.length > 1) {
          const arrVal = commaParts
            .map(v => v.trim())
            .filter(v => v !== '')
            .map(v => this._parseValue(v));
          this._setValue(result, currentGroupPath, key, arrVal);
        } else {
          this._setValue(result, currentGroupPath, key, this._parseValue(commaParts[0]));
        }
      }
    }

    flushPendingList();
    return result;
  }

  // ==========================================
  // ၂။ JSON String -> NDgo Format သို့ ပြောင်းခြင်း (v2)
  // ==========================================
  static jsonToNdgo(jsonInput) {
    const obj = typeof jsonInput === 'string' ? JSON.parse(jsonInput) : jsonInput;
    const lines = ['# Converted from JSON to NDgo Format', ''];
    const self = this;

    function buildNdgo(currentObj, path = []) {
      if (!currentObj || typeof currentObj !== 'object' || Array.isArray(currentObj)) {
        return;
      }

      const keys = Object.keys(currentObj);
      const primitives = [];
      const objects = [];

      for (const key of keys) {
        const val = currentObj[key];
        if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
          objects.push({ key, val });
        } else {
          primitives.push({ key, val });
        }
      }

      // Root မဟုတ်သော Group များအတွက် Path ရေးသားခြင်း
      if (path.length > 0 && primitives.length > 0) {
        lines.push(`create group = ${path.join(' > ')}`);
      }

      // Key-Value များနှင့် Array များ ထည့်သွင်းခြင်း
      for (const { key, val } of primitives) {
        const targetKey = key === 'members' ? 'set' : key;

        if (Array.isArray(val)) {
          const formattedItems = val.map(item => self._formatNdgoScalar(item));
          const hasComplexItem = val.some(
            item => typeof item === 'string' && (item.includes(',') || item.includes('\n'))
          );

          if (hasComplexItem || formattedItems.length > 5) {
            lines.push(`${targetKey} =`);
            for (const itemStr of formattedItems) {
              lines.push(`  - ${itemStr}`);
            }
          } else {
            lines.push(`${targetKey} = ${formattedItems.join(', ')}`);
          }
        } else {
          lines.push(`${targetKey} = ${self._formatNdgoScalar(val)}`);
        }
      }

      if (primitives.length > 0) {
        lines.push('');
      }

      // Nested Object များကို Recursive လှည့်ခြင်း
      for (const { key, val } of objects) {
        buildNdgo(val, [...path, key]);
      }
    }

    buildNdgo(obj);
    return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // Helper Functions
  static _isQuoted(val) {
    return (
      (val.startsWith('"') && val.endsWith('"') && val.length >= 2) ||
      (val.startsWith("'") && val.endsWith("'") && val.length >= 2)
    );
  }

  static _stripQuotes(val) {
    return this._isQuoted(val) ? val.slice(1, -1) : val;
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

  static _formatNdgoScalar(val) {
    if (val === null || val === undefined) return 'none';
    if (val === true) return 'yes';
    if (val === false) return 'no';
    if (typeof val === 'number') return String(val);

    const str = String(val);
    const lower = str.toLowerCase();
    const needsQuotes =
      str === '' ||
      str.includes(',') ||
      str.includes('\n') ||
      str.trim() !== str ||
      ['yes', 'no', 'true', 'false', 'null', 'none'].includes(lower) ||
      /^-?\d+(\.\d+)?$/.test(str);

    return needsQuotes ? `"${str.replace(/"/g, '\\"')}"` : str;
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
