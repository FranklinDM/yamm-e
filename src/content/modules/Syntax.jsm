/*
  Svelte-like template syntax.

  {expression}
  {#if expression}…{:else if expression}…{:else}…{/if}
  {#each expression as item, index}…{/each}

  Expressions are parsed and evaluated by a small interpreter. No eval.
  Anything inside braces that is not valid syntax is left untouched.
*/
"use strict";

var EXPORTED_SYMBOLS = ["mailmergeSyntax"];

var mailmergeSyntax = (function () {
  var hasOwn = Object.prototype.hasOwnProperty;
  var MAX_ITERATIONS = 10000;
  var COMMA = "\u0001";
  var SEMICOLON = "\u0002";

  var OPERATORS = [
    "===",
    "!==",
    "==",
    "!=",
    ">=",
    "<=",
    "&&",
    "||",
    "!",
    ">",
    "<",
    "?",
    ":",
    "+",
    "-",
    ".",
    ",",
    "(",
    ")",
    "[",
    "]",
  ];

  var STRING_METHODS = {
    includes: true,
    startsWith: true,
    endsWith: true,
    indexOf: true,
    toUpperCase: true,
    toLowerCase: true,
    trim: true,
    slice: true,
    replace: true,
  };

  /* values */

  function stringify(value) {
    if (value === null || value === undefined) {
      return "";
    }

    if (typeof value === "string") {
      return value;
    }

    if (typeof value === "number" || typeof value === "boolean") {
      return String(value);
    }

    if (Array.isArray(value)) {
      return value.map(stringify).join(", ");
    }

    return "";
  }

  function normalize(value) {
    if (value === null || value === undefined) {
      return "";
    }

    return value;
  }

  function toNumber(value) {
    if (typeof value === "number") {
      return value;
    }

    if (
      typeof value === "string" &&
      /^\s*[-+]?(\d+([.,]\d*)?|[.,]\d+)\s*$/.test(value)
    ) {
      return parseFloat(value.replace(",", "."));
    }

    return NaN;
  }

  function compare(operator, a, b) {
    a = normalize(a);
    b = normalize(b);

    if (operator === "===") {
      return a === b;
    }

    if (operator === "!==") {
      return a !== b;
    }

    var x;
    var y;
    var na = toNumber(a);
    var nb = toNumber(b);
    if (!isNaN(na) && !isNaN(nb)) {
      x = na;
      y = nb;
    } else {
      x = stringify(a);
      y = stringify(b);
    }

    switch (operator) {
      case "==":
        return x == y;
      case "!=":
        return x != y;
      case ">":
        return x > y;
      case ">=":
        return x >= y;
      case "<":
        return x < y;
      case "<=":
        return x <= y;
      default:
        return false;
    }
  }

  /* expression tokenizer */

  function tokenize(source) {
    var tokens = [];
    var i = 0;

    while (i < source.length) {
      var c = source.charAt(i);

      if (/\s/.test(c)) {
        i++;
        continue;
      }

      var m;
      var rest = source.substring(i);

      if (c === "'" || c === '"') {
        var value = "";
        var j = i + 1;
        var closed = false;
        while (j < source.length) {
          var d = source.charAt(j);
          if (d === "\\" && j + 1 < source.length) {
            var e = source.charAt(j + 1);
            if (e === "n") {
              value += "\n";
            } else if (e === "t") {
              value += "\t";
            } else {
              value += e;
            }
            j += 2;
            continue;
          }
          if (d === c) {
            closed = true;
            break;
          }
          value += d;
          j++;
        }
        if (!closed) {
          return null;
        }
        tokens.push({ type: "str", value: value });
        i = j + 1;
        continue;
      }

      m = /^\d+(\.\d+)?/.exec(rest);
      if (m) {
        tokens.push({ type: "num", value: parseFloat(m[0]) });
        i += m[0].length;
        continue;
      }

      m = /^[A-Za-z_$][\w$]*/.exec(rest);
      if (m) {
        tokens.push({ type: "id", value: m[0] });
        i += m[0].length;
        continue;
      }

      var matched = null;
      for (var k = 0; k < OPERATORS.length; k++) {
        if (rest.indexOf(OPERATORS[k]) === 0) {
          matched = OPERATORS[k];
          break;
        }
      }
      if (!matched) {
        return null;
      }
      tokens.push({ type: "op", value: matched });
      i += matched.length;
    }

    return tokens;
  }

  /* expression parser */

  function parseExpression(source) {
    var tokens = tokenize(source);
    if (!tokens || tokens.length === 0) {
      return null;
    }

    var pos = 0;

    function peekOp(value) {
      var t = tokens[pos];
      return t && t.type === "op" && t.value === value;
    }

    function eatOp(value) {
      if (peekOp(value)) {
        pos++;
        return true;
      }

      return false;
    }

    function fail() {
      throw new Error("syntax");
    }

    function parseTernary() {
      var test = parseOr();
      if (eatOp("?")) {
        var yes = parseTernary();
        if (!eatOp(":")) {
          fail();
        }
        var no = parseTernary();
        return { t: "cond", test: test, yes: yes, no: no };
      }

      return test;
    }

    function parseOr() {
      var left = parseAnd();
      while (eatOp("||")) {
        left = { t: "logic", op: "||", l: left, r: parseAnd() };
      }

      return left;
    }

    function parseAnd() {
      var left = parseEquality();
      while (eatOp("&&")) {
        left = { t: "logic", op: "&&", l: left, r: parseEquality() };
      }

      return left;
    }

    function parseEquality() {
      var left = parseRelational();
      for (;;) {
        var op = null;
        var ops = ["===", "!==", "==", "!="];
        for (var i = 0; i < ops.length; i++) {
          if (peekOp(ops[i])) {
            op = ops[i];
            break;
          }
        }
        if (!op) {
          return left;
        }
        pos++;
        left = { t: "cmp", op: op, l: left, r: parseRelational() };
      }
    }

    function parseRelational() {
      var left = parseAdditive();
      for (;;) {
        var op = null;
        var ops = [">=", "<=", ">", "<"];
        for (var i = 0; i < ops.length; i++) {
          if (peekOp(ops[i])) {
            op = ops[i];
            break;
          }
        }
        if (!op) {
          return left;
        }
        pos++;
        left = { t: "cmp", op: op, l: left, r: parseAdditive() };
      }
    }

    function parseAdditive() {
      var left = parseUnary();
      for (;;) {
        if (peekOp("+")) {
          pos++;
          left = { t: "arith", op: "+", l: left, r: parseUnary() };
        } else if (peekOp("-")) {
          pos++;
          left = { t: "arith", op: "-", l: left, r: parseUnary() };
        } else {
          return left;
        }
      }
    }

    function parseUnary() {
      if (eatOp("!")) {
        return { t: "not", v: parseUnary() };
      }

      if (eatOp("-")) {
        return { t: "neg", v: parseUnary() };
      }

      return parsePostfix();
    }

    function parsePostfix() {
      var node = parsePrimary();
      for (;;) {
        if (eatOp(".")) {
          var t = tokens[pos];
          if (!t || t.type !== "id") {
            fail();
          }
          pos++;
          node = { t: "mem", o: node, p: { t: "lit", v: t.value } };
        } else if (eatOp("[")) {
          var index = parseTernary();
          if (!eatOp("]")) {
            fail();
          }
          node = { t: "mem", o: node, p: index };
        } else if (eatOp("(")) {
          var args = [];
          if (!eatOp(")")) {
            args.push(parseTernary());
            while (eatOp(",")) {
              args.push(parseTernary());
            }
            if (!eatOp(")")) {
              fail();
            }
          }
          node = { t: "call", f: node, args: args };
        } else {
          return node;
        }
      }
    }

    function parsePrimary() {
      var t = tokens[pos];
      if (!t) {
        fail();
      }

      if (t.type === "num" || t.type === "str") {
        pos++;
        return { t: "lit", v: t.value };
      }

      if (t.type === "id") {
        pos++;
        if (t.value === "true") {
          return { t: "lit", v: true };
        }
        if (t.value === "false") {
          return { t: "lit", v: false };
        }
        if (t.value === "null") {
          return { t: "lit", v: "" };
        }
        return { t: "id", name: t.value };
      }

      if (eatOp("(")) {
        var inner = parseTernary();
        if (!eatOp(")")) {
          fail();
        }
        return inner;
      }

      fail();
    }

    try {
      var ast = parseTernary();
      if (pos !== tokens.length) {
        return null;
      }
      return ast;
    } catch (e) {
      return null;
    }
  }

  /* expression evaluator */

  function evaluate(node, scope, helpers) {
    switch (node.t) {
      case "lit":
        return node.v;

      case "id":
        if (node.name in scope) {
          return scope[node.name];
        }
        return "";

      case "not":
        return !evaluate(node.v, scope, helpers);

      case "neg":
        return -toNumber(evaluate(node.v, scope, helpers));

      case "logic":
        var left = evaluate(node.l, scope, helpers);
        if (node.op === "&&") {
          return left ? evaluate(node.r, scope, helpers) : left;
        }
        return left ? left : evaluate(node.r, scope, helpers);

      case "cond":
        return evaluate(node.test, scope, helpers)
          ? evaluate(node.yes, scope, helpers)
          : evaluate(node.no, scope, helpers);

      case "cmp":
        return compare(
          node.op,
          evaluate(node.l, scope, helpers),
          evaluate(node.r, scope, helpers),
        );

      case "arith":
        var a = normalize(evaluate(node.l, scope, helpers));
        var b = normalize(evaluate(node.r, scope, helpers));
        if (node.op === "-") {
          return toNumber(a) - toNumber(b);
        }
        if (typeof a === "number" && typeof b === "number") {
          return a + b;
        }
        return stringify(a) + stringify(b);

      case "mem":
        return member(
          evaluate(node.o, scope, helpers),
          evaluate(node.p, scope, helpers),
        );

      case "call":
        return call(node, scope, helpers);

      default:
        return "";
    }
  }

  function member(object, key) {
    key = stringify(key);

    if (typeof object === "string") {
      if (key === "length") {
        return object.length;
      }
      return "";
    }

    if (Array.isArray(object)) {
      if (key === "length") {
        return object.length;
      }
      if (/^\d+$/.test(key) && parseInt(key, 10) < object.length) {
        return object[parseInt(key, 10)];
      }
      return "";
    }

    if (object && typeof object === "object" && hasOwn.call(object, key)) {
      return object[key];
    }

    return "";
  }

  function call(node, scope, helpers) {
    var args = [];
    for (var i = 0; i < node.args.length; i++) {
      args.push(evaluate(node.args[i], scope, helpers));
    }

    if (node.f.t === "id") {
      if (helpers && hasOwn.call(helpers, node.f.name)) {
        var result = helpers[node.f.name].apply(null, args);
        return normalize(result);
      }
      return "";
    }

    if (node.f.t === "mem" && node.f.p.t === "lit") {
      var name = node.f.p.v;
      var object = evaluate(node.f.o, scope, helpers);
      if (
        (typeof object === "string" || typeof object === "number") &&
        hasOwn.call(STRING_METHODS, name)
      ) {
        return stringMethod(String(object), name, args);
      }
    }

    return "";
  }

  function stringMethod(string, name, args) {
    var first = stringify(args[0]);
    switch (name) {
      case "includes":
        return string.indexOf(first) !== -1;
      case "startsWith":
        return string.indexOf(first) === 0;
      case "endsWith":
        return (
          first.length <= string.length &&
          string.lastIndexOf(first) === string.length - first.length
        );
      case "indexOf":
        return string.indexOf(first);
      case "toUpperCase":
        return string.toUpperCase();
      case "toLowerCase":
        return string.toLowerCase();
      case "trim":
        return string.trim();
      case "slice":
        return string.slice(
          args.length > 0 ? toNumber(args[0]) || 0 : 0,
          args.length > 1 ? toNumber(args[1]) : undefined,
        );
      case "replace":
        if (first === "") {
          return string;
        }
        return string.split(first).join(stringify(args[1]));
      default:
        return "";
    }
  }

  /* template parser */

  function clean(content) {
    content = content.replace(/<br\s*\/?>/gi, " ");
    content = content.replace(/\n(  )*/g, " ");
    content = content.replace(/&nbsp;/g, " ");
    content = content.replace(/&lt;/g, "<");
    content = content.replace(/&gt;/g, ">");
    content = content.replace(/&quot;/g, '"');
    content = content.replace(/&#0?39;|&#x27;/g, "'");
    content = content.replace(/&amp;/g, "&");
    return content.trim();
  }

  function classify(content) {
    var m;

    m = /^#if(?:\s+|(?=\())([\s\S]+)$/.exec(content);
    if (m) {
      var ifExpr = parseExpression(m[1]);
      return ifExpr ? { kind: "if", expr: ifExpr } : null;
    }

    m = /^:else\s+if(?:\s+|(?=\())([\s\S]+)$/.exec(content);
    if (m) {
      var elseIfExpr = parseExpression(m[1]);
      return elseIfExpr ? { kind: "elseif", expr: elseIfExpr } : null;
    }

    if (/^:else$/.test(content)) {
      return { kind: "else" };
    }

    if (/^\/if$/.test(content)) {
      return { kind: "endif" };
    }

    m =
      /^#each\s+([\s\S]+?)\s+as\s+([A-Za-z_$][\w$]*)(?:\s*,\s*([A-Za-z_$][\w$]*))?$/.exec(
        content,
      );
    if (m) {
      var eachExpr = parseExpression(m[1]);
      return eachExpr
        ? { kind: "each", expr: eachExpr, item: m[2], index: m[3] || null }
        : null;
    }

    if (/^\/each$/.test(content)) {
      return { kind: "endeach" };
    }

    if (
      content.charAt(0) === "#" ||
      content.charAt(0) === ":" ||
      content.charAt(0) === "/"
    ) {
      return null;
    }

    var expr = parseExpression(content);
    return expr ? { kind: "expr", expr: expr } : null;
  }

  /* returns index of closing brace, or -1 */
  function findClose(text, start) {
    var quote = null;
    for (var i = start + 1; i < text.length; i++) {
      var c = text.charAt(i);

      if (quote) {
        if (c === "\\") {
          i++;
        } else if (c === quote) {
          quote = null;
        }
        continue;
      }

      if (c === "'" || c === '"') {
        quote = c;
        continue;
      }

      if (c === "{") {
        return -1;
      }

      if (c === "}") {
        return i;
      }
    }

    return -1;
  }

  function parseTemplate(text) {
    var root = { type: "root", children: [] };
    var stack = [root];
    var buffer = "";
    var i = 0;

    function top() {
      return stack[stack.length - 1];
    }

    function target(frame) {
      if (frame.type === "if") {
        return frame.branches[frame.branches.length - 1].children;
      }
      return frame.children;
    }

    function add(node) {
      var frame = top();
      target(frame).push(node);
      if (frame.flat) {
        frame.flat.push(node);
      }
    }

    function flush() {
      if (buffer) {
        add({ type: "text", value: buffer });
        buffer = "";
      }
    }

    while (i < text.length) {
      var c = text.charAt(i);

      if (
        c === "\\" &&
        (text.charAt(i + 1) === "{" || text.charAt(i + 1) === "}")
      ) {
        buffer += text.charAt(i + 1);
        i += 2;
        continue;
      }

      if (c !== "{") {
        buffer += c;
        i++;
        continue;
      }

      var close = findClose(text, i);
      if (close === -1) {
        buffer += c;
        i++;
        continue;
      }

      var raw = text.substring(i, close + 1);
      var token = classify(clean(text.substring(i + 1, close)));
      if (!token) {
        buffer += raw;
        i = close + 1;
        continue;
      }

      var frame = top();
      var handled = true;
      flush();

      switch (token.kind) {
        case "expr":
          add({ type: "expr", expr: token.expr });
          break;

        case "if":
          stack.push({
            type: "if",
            raw: raw,
            branches: [{ cond: token.expr, children: [] }],
            flat: [],
            hasElse: false,
          });
          break;

        case "elseif":
          if (frame.type === "if" && !frame.hasElse) {
            frame.branches.push({ cond: token.expr, children: [] });
            frame.flat.push({ type: "text", value: raw });
          } else {
            handled = false;
          }
          break;

        case "else":
          if (frame.type === "if" && !frame.hasElse) {
            frame.hasElse = true;
            frame.branches.push({ cond: null, children: [] });
            frame.flat.push({ type: "text", value: raw });
          } else {
            handled = false;
          }
          break;

        case "endif":
          if (frame.type === "if") {
            stack.pop();
            add({ type: "if", branches: frame.branches });
          } else {
            handled = false;
          }
          break;

        case "each":
          stack.push({
            type: "each",
            raw: raw,
            expr: token.expr,
            item: token.item,
            index: token.index,
            children: [],
          });
          break;

        case "endeach":
          if (frame.type === "each") {
            stack.pop();
            add({
              type: "each",
              expr: frame.expr,
              item: frame.item,
              index: frame.index,
              children: frame.children,
            });
          } else {
            handled = false;
          }
          break;

        default:
          handled = false;
      }

      if (!handled) {
        buffer += raw;
      }
      i = close + 1;
    }

    flush();

    /* unclosed blocks stay literal */
    while (stack.length > 1) {
      var unclosed = stack.pop();
      add({ type: "text", value: unclosed.raw });
      var items = unclosed.type === "if" ? unclosed.flat : unclosed.children;
      for (var j = 0; j < items.length; j++) {
        add(items[j]);
      }
    }

    return root.children;
  }

  /* renderer */

  function renderNodes(nodes, scope, helpers) {
    var out = "";

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];

      try {
        switch (node.type) {
          case "text":
            out += node.value;
            break;

          case "expr":
            out += stringify(evaluate(node.expr, scope, helpers));
            break;

          case "if":
            for (var b = 0; b < node.branches.length; b++) {
              var branch = node.branches[b];
              if (
                branch.cond === null ||
                evaluate(branch.cond, scope, helpers)
              ) {
                out += renderNodes(branch.children, scope, helpers);
                break;
              }
            }
            break;

          case "each":
            var list = evaluate(node.expr, scope, helpers);
            if (Array.isArray(list)) {
              var count = Math.min(list.length, MAX_ITERATIONS);
              for (var n = 0; n < count; n++) {
                var child = Object.create(scope);
                child[node.item] = list[n];
                if (node.index) {
                  child[node.index] = n;
                }
                out += renderNodes(node.children, child, helpers);
              }
            }
            break;

          default:
        }
      } catch (e) {}
    }

    return out;
  }

  /*
    The message editor cannot hold text between table rows. Block tags placed
    alone in a wrapper row before and after the rows to repeat are unwrapped,
    dropping the wrapper rows.
  */
  function unwrapTableRows(text) {
    var gap = "(?:<br\\s*\\/?>|\\s)*";
    var open =
      "<tr[^>]*>\\s*<t[dh][^>]*>" +
      gap +
      "((?:\\{#[^{}]*\\}" +
      gap +
      ")+)</t[dh]>\\s*</tr>";
    var close =
      "<tr[^>]*>\\s*<t[dh][^>]*>" +
      gap +
      "((?:\\{\\/[^{}]*\\}" +
      gap +
      ")+)</t[dh]>\\s*</tr>";
    var pattern = new RegExp(open + "([\\s\\S]*?)" + close, "gi");

    return text.replace(pattern, function (match, opening, body, closing) {
      return opening + body + closing;
    });
  }

  function render(text, scope, helpers) {
    if (typeof text !== "string" || text.indexOf("{") === -1) {
      return text;
    }

    return renderNodes(
      parseTemplate(unwrapTableRows(text)),
      scope || Object.create(null),
      helpers || null,
    );
  }

  function hasSyntax(text) {
    if (typeof text !== "string" || text.indexOf("{") === -1) {
      return false;
    }

    var nodes = parseTemplate(text);
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].type !== "text") {
        return true;
      }
    }

    return false;
  }

  /* hides commas and semicolons inside braces from recipient splitting */
  function protect(text) {
    var out = "";
    var depth = 0;

    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);

      if (c === "{") {
        depth++;
      } else if (c === "}" && depth > 0) {
        depth--;
      } else if (depth > 0 && c === ",") {
        c = COMMA;
      } else if (depth > 0 && c === ";") {
        c = SEMICOLON;
      }

      out += c;
    }

    return out;
  }

  function unprotect(text) {
    return text.split(COMMA).join(",").split(SEMICOLON).join(";");
  }

  /* data scope */

  var scopeCache = null;

  function buildScope(object, source, context) {
    var values = Object.create(null);
    var helpers = Object.create(null);
    var row = Object.create(null);

    helpers.toUpper = function (value) {
      return stringify(value).toUpperCase();
    };

    helpers.toLower = function (value) {
      return stringify(value).toLowerCase();
    };

    helpers.number = function (value) {
      var number = toNumber(value);
      return isNaN(number) ? 0 : number;
    };

    if (object && source == "Cardbook") {
      for (var key in object) {
        var value = object[key];
        if (
          typeof value == "string" ||
          typeof value == "number" ||
          typeof value == "boolean"
        ) {
          row[key] = value;
        }
      }

      var specials = [
        "adr",
        "email",
        "impp",
        "tel",
        "url",
        "adrpostoffice",
        "adrextended",
        "adrstreet",
        "adrlocality",
        "adrregion",
        "adrpostalcode",
        "adrcountry",
        "others",
        "photo",
        "logo",
        "sound",
      ];
      var typed = [
        "adr",
        "email",
        "impp",
        "tel",
        "url",
        "adrpostoffice",
        "adrextended",
        "adrstreet",
        "adrlocality",
        "adrregion",
        "adrpostalcode",
        "adrcountry",
      ];

      for (var s = 0; s < specials.length; s++) {
        try {
          row[specials[s]] = context.split(object, specials[s]);
        } catch (e) {
          row[specials[s]] = "";
        }
      }

      var makeTyped = function (name) {
        return function (type, index) {
          var path = name + "#" + (type || "");
          if (index !== undefined && index !== "") {
            path += "#" + index;
          }
          try {
            return context.split(object, path);
          } catch (e) {
            return "";
          }
        };
      };
      for (var t = 0; t < typed.length; t++) {
        helpers[typed[t]] = makeTyped(typed[t]);
      }

      helpers.others = function (name, index) {
        var path = "others#" + (name || "");
        if (index !== undefined && index !== "") {
          path += "#" + index;
        }
        try {
          return context.split(object, path);
        } catch (e) {
          return "";
        }
      };
    }

    if (object && source == "AddressBook") {
      var known = [
        "FirstName",
        "LastName",
        "DisplayName",
        "NickName",
        "PrimaryEmail",
        "SecondEmail",
        "HomePhone",
        "WorkPhone",
        "FaxNumber",
        "PagerNumber",
        "CellularNumber",
        "HomeAddress",
        "HomeAddress2",
        "HomeCity",
        "HomeState",
        "HomeZipCode",
        "HomeCountry",
        "BirthDay",
        "BirthMonth",
        "BirthYear",
        "JobTitle",
        "Department",
        "Company",
        "WorkAddress",
        "WorkAddress2",
        "WorkCity",
        "WorkState",
        "WorkZipCode",
        "WorkCountry",
        "WebPage1",
        "WebPage2",
        "Custom1",
        "Custom2",
        "Custom3",
        "Custom4",
        "Notes",
        "_GoogleTalk",
        "_AimScreenName",
        "_Yahoo",
        "_Skype",
        "_QQ",
        "_MSN",
        "_ICQ",
        "_JabberId",
        "_IRC",
      ];

      try {
        var properties = object.properties;
        while (properties.hasMoreElements()) {
          var property = properties.getNext();
          property.QueryInterface(Components.interfaces.nsIProperty);
          row[property.name] = String(property.value);
        }
      } catch (e) {}

      for (var k = 0; k < known.length; k++) {
        if (!(known[k] in row)) {
          try {
            row[known[k]] = object.getProperty(known[k], "");
          } catch (e) {
            row[known[k]] = "";
          }
        }
      }
    }

    if (object && source == "CSV") {
      for (var column in object) {
        row[column] = object[column];
      }

      var columns = [];
      var columnSource = object.__cols || [];
      for (var c = 0; c < columnSource.length; c++) {
        var entry = Object.create(null);
        entry.header = columnSource[c].header;
        entry.value = columnSource[c].value;
        entry.index = c;
        columns.push(entry);
      }

      var math = ["sum", "avg", "min", "max", "count"];
      var makeMath = function (name) {
        return function (start, end, rowIndex) {
          return colsMath(name, object, start, end, rowIndex, context);
        };
      };
      for (var m = 0; m < math.length; m++) {
        helpers[math[m]] = makeMath(math[m]);
      }

      helpers.range = function (start, end) {
        var startIdx = resolveColumn(columns, start, 0);
        var endIdx = resolveColumn(columns, end, columns.length - 1);
        if (
          startIdx < 0 ||
          endIdx < 0 ||
          startIdx >= columns.length ||
          endIdx >= columns.length ||
          startIdx > endIdx
        ) {
          return [];
        }

        return columns.slice(startIdx, endIdx + 1);
      };

      helpers.cell = function (rowIndex, column) {
        var index = resolveColumn(columns, column, -1);
        var rowNumber = toNumber(rowIndex);
        var rows = context.fileRows || [];
        if (
          index < 0 ||
          isNaN(rowNumber) ||
          rowNumber < 0 ||
          rowNumber >= rows.length
        ) {
          return "";
        }

        return rows[rowNumber][index] || "";
      };
    }

    for (var name in row) {
      if (/^[A-Za-z_$][\w$]*$/.test(name)) {
        values[name] = row[name];
      }
    }

    values.row = row;
    if (columns) {
      values.cols = columns;
      values.rows = context.fileRows || [];
    }

    var scope = { values: values, helpers: helpers };
    return scope;
  }

  function resolveColumn(cols, arg, defaultIdx) {
    if (arg === undefined || arg === "") {
      return defaultIdx;
    }

    var number = toNumber(arg);
    if (!isNaN(number)) {
      return number - 1;
    }

    var trimmed = String(arg).trim();
    for (var c = 0; c < cols.length; c++) {
      if (cols[c].header == trimmed) {
        return c;
      }
    }

    return -1;
  }

  function colsMath(fn, object, startArg, endArg, rowArg, context) {
    var cols = object.__cols || [];

    var resolveCol = function (arg, defaultIdx) {
      if (arg === undefined || arg === "") {
        return defaultIdx;
      }

      var number = toNumber(arg);
      if (!isNaN(number)) {
        return number - 1;
      }

      var trimmed = String(arg).trim();
      for (var c = 0; c < cols.length; c++) {
        if (cols[c].header == trimmed) {
          return c;
        }
      }

      return -1;
    };

    var startIdx = resolveCol(startArg, 0);
    var endIdx = resolveCol(endArg, cols.length - 1);
    if (
      startIdx < 0 ||
      endIdx < 0 ||
      startIdx >= cols.length ||
      endIdx >= cols.length ||
      startIdx > endIdx
    ) {
      return 0;
    }

    var targetRow = null;
    var rowIdx = toNumber(rowArg);
    if (
      !isNaN(rowIdx) &&
      context.fileRows &&
      rowIdx >= 0 &&
      rowIdx < context.fileRows.length
    ) {
      targetRow = context.fileRows[rowIdx];
    }

    var numbers = [];
    for (var i = startIdx; i <= endIdx; i++) {
      var raw = targetRow ? targetRow[i] || "" : cols[i].value;
      var value = toNumber(raw);
      if (!isNaN(value)) {
        numbers.push(value);
      }
    }

    if (fn == "count") {
      return numbers.length;
    }

    if (numbers.length == 0) {
      return 0;
    }

    var result = 0;
    if (fn == "sum" || fn == "avg") {
      for (var n = 0; n < numbers.length; n++) {
        result += numbers[n];
      }
      if (fn == "avg") {
        result = result / numbers.length;
      }
    }
    if (fn == "min") {
      result = Math.min.apply(null, numbers);
    }
    if (fn == "max") {
      result = Math.max.apply(null, numbers);
    }

    return Math.round(result * 10000) / 10000;
  }

  function substitute(string, object, source, context) {
    if (
      scopeCache &&
      scopeCache.object === object &&
      scopeCache.source === source
    ) {
      var cached = scopeCache.scope;
      return render(string, cached.values, cached.helpers);
    }

    var scope = buildScope(object, source, context);
    scopeCache = { object: object, source: source, scope: scope };
    return render(string, scope.values, scope.helpers);
  }

  function unprotectAll(list) {
    var result = [];
    for (var i = 0; i < list.length; i++) {
      result.push(unprotect(list[i]));
    }

    return result;
  }

  return {
    substitute: substitute,
    unprotectAll: unprotectAll,
    render: render,
    hasSyntax: hasSyntax,
    protect: protect,
    unprotect: unprotect,
    toNumber: toNumber,
  };
})();
