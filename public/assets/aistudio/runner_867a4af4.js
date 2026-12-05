/* CodeNest preview runner.
   Builds preview documents for lesson examples and the playground, and routes
   console output and runtime errors from each sandboxed iframe back to the
   code that is listening to that particular frame. Loaded before app.js. */
window.Runner = (function () {
  "use strict";

  // Runs INSIDE every preview (it is serialised into the document below), so it
  // must not refer to anything outside its own body.
  function previewBridge() {
    function text(v) {
      if (typeof v === "string") return v;
      if (v instanceof Error) return String(v);
      try {
        var json = JSON.stringify(v);
        return json === undefined ? String(v) : json;
      } catch (e) {
        return String(v);
      }
    }
    // The iframe has no same-origin access, so postMessage is the only way out.
    function send(type, args) {
      parent.postMessage({ __codenest: 1, type: type, args: Array.prototype.map.call(args, text) }, "*");
    }
    ["log", "info", "warn", "error"].forEach(function (k) {
      var original = console[k];
      console[k] = function () {
        send(k, arguments);
        if (original) original.apply(console, arguments);
      };
    });
    window.addEventListener("error", function (e) { send("error", [e.message]); });
    window.addEventListener("unhandledrejection", function (e) {
      send("error", ["Unhandled rejection: " + text(e.reason)]);
    });

    // Reading localStorage throws in a sandboxed frame. Provide a temporary
    // in-memory stand-in so storage examples run without reaching the app's data.
    ["localStorage", "sessionStorage"].forEach(function (name) {
      try { window[name].getItem("probe"); return; } catch (e) {}
      var data = new Map();
      Object.defineProperty(window, name, {
        configurable: true,
        value: {
          getItem: function (k) { return data.has(String(k)) ? data.get(String(k)) : null; },
          setItem: function (k, v) { data.set(String(k), String(v)); },
          removeItem: function (k) { data.delete(String(k)); },
          clear: function () { data.clear(); },
          key: function (i) { var keys = Array.from(data.keys()); return i < keys.length ? keys[i] : null; },
          get length() { return data.size; }
        }
      });
    });

    // Without this, a "#section" link loads the host page inside the preview.
    document.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link || e.defaultPrevented) return;
      e.preventDefault();
      location.hash = link.getAttribute("href");
    });

    // A real submission would navigate the preview away, so report it instead.
    // The page's own submit handlers have already run by this point.
    document.addEventListener("submit", function (e) {
      var method = (e.target.getAttribute("method") || "").toLowerCase();
      if (e.defaultPrevented || method === "dialog") return;
      e.preventDefault();
      console.info("Form submitted. The preview does not send it anywhere.");
    });
  }

  var bridge = "<script>(" + previewBridge.toString() + ")();<" + "/script>";

  // Stops user code from closing the <style> or <script> element that wraps it.
  function escapeInline(code, tag) {
    return String(code).replace(new RegExp("</(" + tag + ")", "gi"), "<\\/$1");
  }

  // Adds markup to a complete document without rebuilding it:
  // headStart goes first in <head>, headEnd last in <head>, bodyEnd last in <body>.
  function extendDocument(source, headStart, headEnd, bodyEnd) {
    var open = /<head(?=[\s>\/])[^>]*>/i.exec(source) || /<html(?=[\s>\/])[^>]*>/i.exec(source);
    var a = open ? open.index + open[0].length : 0;

    var headClose = /<\/head\s*>/i.exec(source);
    var b = headClose && headClose.index >= a ? headClose.index : a;

    var lower = source.toLowerCase();
    var c = lower.lastIndexOf("</body");
    if (c < 0) c = lower.lastIndexOf("</html");
    if (c < b) c = source.length;

    return source.slice(0, a) + headStart + source.slice(a, b) + headEnd +
      source.slice(b, c) + bodyEnd + source.slice(c);
  }

  function isFullDocument(source) {
    return /<html[\s>]/i.test(source);
  }

  var meta = "<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">";

  function buildDocument(html, css, js) {
    var source = String(html || "");
    var style = css ? "<style>" + escapeInline(css, "style") + "</style>" : "";
    var script = js ? "<script>" + escapeInline(js, "script") + "<" + "/script>" : "";

    if (isFullDocument(source)) return extendDocument(source, bridge, style, script);

    return "<!doctype html><html lang=\"en\"><head>" + meta + bridge + style +
      "</head><body>" + source + script + "</body></html>";
  }

  // index.html for a download: same structure as the preview, but linking to
  // style.css and script.js and without the preview bridge.
  function buildProjectPage(html) {
    var source = String(html || "");
    var link = "<link rel=\"stylesheet\" href=\"style.css\">";
    var script = "<script src=\"script.js\"><" + "/script>";

    if (isFullDocument(source)) {
      var charset = /<meta[^>]+charset/i.test(source) ? "" : "<meta charset=\"utf-8\">";
      return extendDocument(source, charset, link, script);
    }
    return "<!doctype html><html lang=\"en\"><head>" + meta + link +
      "</head><body>" + source + script + "</body></html>";
  }

  function render(iframe, html, css, js) {
    iframe.srcdoc = buildDocument(html, css, js);
  }

  // One window listener for the whole app. A message is delivered only to the
  // handler registered for the frame that sent it.
  var listeners = [];

  function listen(iframe, handler) {
    listeners = listeners.filter(function (l) { return l.frame.isConnected && l.frame !== iframe; });
    listeners.push({ frame: iframe, handler: handler });
  }

  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!event.source || !data || !data.__codenest || !Array.isArray(data.args)) return;
    listeners.forEach(function (l) {
      if (event.source === l.frame.contentWindow) l.handler(data);
    });
  });

  return { buildDocument: buildDocument, buildProjectPage: buildProjectPage, render: render, listen: listen };
})();
