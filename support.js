/*
 * support.js : petit moteur d'affichage autonome pour les pages de la maquette PICD.
 *
 * Les pages (*.dc.html) ont été dessinées dans un canevas de design. Ce fichier
 * permet de les ouvrir directement dans un navigateur (GitHub Pages, fichier local)
 * sans aucun outil : il remplit les {{ valeurs }}, répète les <sc-for>, affiche les
 * <sc-if>, insère les composants <dc-import> (en-tête, pied de page…) et branche
 * les clics (onClick, onSubmit).
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------- composant de base
  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
    this.__host = null;
  }
  DCLogic.prototype.setState = function (patch, cb) {
    var next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    this.state = Object.assign({}, this.state, next || {});
    if (this.__host) this.__host.rerender();
    if (typeof cb === 'function') cb();
  };
  DCLogic.prototype.forceUpdate = function () { if (this.__host) this.__host.rerender(); };
  DCLogic.prototype.renderVals = function () { return {}; };
  window.DCLogic = DCLogic;

  // ---------------------------------------------------------------- chargement des fichiers
  var cache = {};
  var headDone = {};

  function parseDoc(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    var xdc = doc.querySelector('x-dc');
    var script = doc.querySelector('script[data-dc-script]');
    var tpl = document.createElement('template');
    // On récupère le texte brut du gabarit pour conserver les balises personnalisées telles quelles.
    tpl.innerHTML = xdc ? xdc.innerHTML : '';
    var helmets = [];
    tpl.content.querySelectorAll('helmet').forEach(function (h) {
      helmets.push(h.innerHTML);
      h.parentNode.removeChild(h);
    });
    var Cls;
    try {
      Cls = new Function('DCLogic', (script ? script.textContent : '') + '\n;return typeof Component !== "undefined" ? Component : DCLogic;')(DCLogic);
    } catch (e) {
      console.error('Erreur dans le script de la page', e);
      Cls = DCLogic;
    }
    var defaults = {};
    if (script && script.getAttribute('data-props')) {
      try {
        var dp = JSON.parse(script.getAttribute('data-props'));
        Object.keys(dp).forEach(function (k) {
          if (k.charAt(0) !== '$' && dp[k] && Object.prototype.hasOwnProperty.call(dp[k], 'default')) defaults[k] = dp[k].default;
        });
      } catch (e) { /* ignore */ }
    }
    return { tpl: tpl, helmets: helmets, Cls: Cls, defaults: defaults };
  }

  function load(name) {
    if (!cache[name]) {
      cache[name] = fetch(name + '.dc.html')
        .then(function (r) { if (!r.ok) throw new Error(name + ' introuvable'); return r.text(); })
        .then(function (t) {
          var def = parseDoc(t);
          addHelmets(name, def.helmets);
          return preloadImports(def.tpl.content).then(function () { def.ready = true; cache[name + ':def'] = def; return def; });
        });
    }
    return cache[name];
  }

  function preloadImports(root) {
    var names = [];
    root.querySelectorAll('dc-import').forEach(function (el) {
      var n = el.getAttribute('name');
      if (n && names.indexOf(n) < 0) names.push(n);
    });
    // Les gabarits imbriqués dans <template> ne sont pas visibles par querySelectorAll : rien de tel ici.
    return Promise.all(names.map(load));
  }

  function addHelmets(key, list) {
    if (headDone[key]) return;
    headDone[key] = true;
    list.forEach(function (html) {
      var holder = document.createElement('div');
      holder.innerHTML = html;
      Array.prototype.slice.call(holder.childNodes).forEach(function (n) {
        if (n.nodeType !== 1) return;
        if (n.tagName === 'LINK' && n.href && document.querySelector('link[href="' + n.getAttribute('href') + '"]')) return;
        document.head.appendChild(n);
      });
    });
  }

  // ---------------------------------------------------------------- valeurs {{ … }}
  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;

  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    if (expr === 'null') return null;
    if (expr === 'undefined' || expr === '') return undefined;
    if (/^-?\d+(\.\d+)?$/.test(expr)) return parseFloat(expr);
    var q = expr.match(/^(['"])(.*)\1$/);
    if (q) return q[2];
    var parts = expr.split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v === null || v === undefined) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  var ASSETS = {"161b931fdd6bbb8ce8e39a1ada1c1098": "161b931fdd6bbb8ce8e39a1ada1c1098.jpg", "20d98cb7da001d249a649920fc1c045b": "20d98cb7da001d249a649920fc1c045b.jpg", "23ca1307180b0b1b6b2eb346cc090a18": "23ca1307180b0b1b6b2eb346cc090a18.png", "27bcfc370109fba11477a5376ec478e9": "27bcfc370109fba11477a5376ec478e9.png", "2f97b5d37ea8b5ba5c5f2e86c2bd5679": "2f97b5d37ea8b5ba5c5f2e86c2bd5679.jpg", "40302471b77ca641d221be68cf1aefb1": "40302471b77ca641d221be68cf1aefb1.png", "4d283a34a4343006623fbd88a6812bae": "4d283a34a4343006623fbd88a6812bae.png", "5885eaa2e935035aa463af1323824ab1": "5885eaa2e935035aa463af1323824ab1.png", "598fb0eec123ac6da8be6380f04735bc": "598fb0eec123ac6da8be6380f04735bc.jpg", "5f2bd59563c8d98734ae14cdda260f0d": "5f2bd59563c8d98734ae14cdda260f0d.jpg", "67e5b5c4ad625fd126ec4885379c3377": "67e5b5c4ad625fd126ec4885379c3377.jpg", "708c29c419573c231f6c8fdb7b4a09ea": "708c29c419573c231f6c8fdb7b4a09ea.png", "984a5a8cf059f60f3342ec132c061048": "984a5a8cf059f60f3342ec132c061048.png", "a909c5244a0bb94114916cf365b57c73": "a909c5244a0bb94114916cf365b57c73.jpg", "ab049875491188ec51bbccd4b18ca103": "ab049875491188ec51bbccd4b18ca103.png", "abd014a4ce744ec0036ad4d6dfbe4073": "abd014a4ce744ec0036ad4d6dfbe4073.jpg", "c4a93a3ef462e622783a2ffd72316e5b": "c4a93a3ef462e622783a2ffd72316e5b.png", "d03d60948ac20c8d886dcf9ce9245f1e": "d03d60948ac20c8d886dcf9ce9245f1e.png", "d8c75a353527f2d1f2b8fcd29bb34904": "d8c75a353527f2d1f2b8fcd29bb34904.png", "d9a35e95a8f714680d2bac6e7e46ed5c": "d9a35e95a8f714680d2bac6e7e46ed5c.png", "f573e3b21455b790e823f11f11183967": "f573e3b21455b790e823f11f11183967.png", "f836a74b5b0d47311b3f5c35fb999f4b": "f836a74b5b0d47311b3f5c35fb999f4b.jpg"};
  function fixBlob(s) {
    return typeof s === 'string' ? s.replace(/\/_blob\/([0-9a-f]{32})/g, function (_, id) { return 'assets/' + (ASSETS[id] || id); }) : s;
  }

  function str(v) { return v === null || v === undefined || v === false ? '' : String(v); }

  function interpolate(text, scope) {
    return text.replace(HOLE, function (_, e) { return str(lookup(e, scope)); });
  }

  function camel(s) { return s.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); }); }

  // ---------------------------------------------------------------- rendu
  function Host(def, props, container) {
    this.def = def;
    this.container = container;
    this.children = {};
    var inst = new def.Cls(Object.assign({}, def.defaults, props));
    if (!inst.state) inst.state = {};
    if (!inst.setState) { inst.setState = DCLogic.prototype.setState; inst.forceUpdate = DCLogic.prototype.forceUpdate; }
    inst.__host = this;
    this.inst = inst;
    this.mounted = false;
  }
  Host.prototype.setProps = function (props) {
    this.inst.props = Object.assign({}, this.def.defaults, props);
  };
  Host.prototype.rerender = function () {
    var self = this;
    if (self.pending) return;
    self.pending = true;
    Promise.resolve().then(function () { self.pending = false; self.render(); });
  };
  Host.prototype.render = function () {
    var vals;
    try { vals = this.inst.renderVals() || {}; } catch (e) { console.error(e); vals = {}; }
    this.usedChildren = {};
    var frag = document.createDocumentFragment();
    this.counter = 0;
    renderNodes(this.def.tpl.content.childNodes, vals, frag, this, '');
    this.container.replaceChildren(frag);
    var self = this;
    Object.keys(this.children).forEach(function (k) { if (!self.usedChildren[k]) delete self.children[k]; });
    if (!this.mounted) {
      this.mounted = true;
      if (typeof this.inst.componentDidMount === 'function') this.inst.componentDidMount();
    } else if (typeof this.inst.componentDidUpdate === 'function') {
      this.inst.componentDidUpdate();
    }
  };

  function renderNodes(nodes, scope, out, host, path) {
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, out, host, path + '/' + i);
  }

  function renderNode(node, scope, out, host, path) {
    if (node.nodeType === 3) {
      out.appendChild(document.createTextNode(interpolate(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();

    if (tag === 'sc-if') {
      var cond = attrValue(node.getAttribute('value') || '', scope);
      if (cond) renderNodes(node.childNodes, scope, out, host, path);
      return;
    }
    if (tag === 'sc-for') {
      var list = attrValue(node.getAttribute('list') || '', scope) || [];
      var as = node.getAttribute('as') || 'item';
      for (var j = 0; j < list.length; j++) {
        var inner = Object.create(scope);
        inner[as] = list[j];
        inner.$index = j;
        renderNodes(node.childNodes, inner, out, host, path + '#' + j);
      }
      return;
    }
    if (tag === 'dc-import') {
      var name = node.getAttribute('name');
      var def = cache[name + ':def'];
      var box = document.createElement('div');
      box.style.display = 'contents';
      out.appendChild(box);
      if (!def) return;
      var props = {};
      Array.prototype.forEach.call(node.attributes, function (a) {
        if (a.name === 'name' || a.name.indexOf('hint-') === 0) return;
        props[camel(a.name)] = attrValue(a.value, scope);
      });
      var key = path + ':' + name;
      host.usedChildren[key] = true;
      var child = host.children[key];
      if (!child || child.def !== def) {
        child = host.children[key] = new Host(def, props, box);
      } else {
        child.container = box;
        child.setProps(props);
      }
      child.render();
      return;
    }

    var el = node.namespaceURI === 'http://www.w3.org/2000/svg'
      ? document.createElementNS(node.namespaceURI, node.tagName)
      : document.createElement(tag);
    Array.prototype.forEach.call(node.attributes, function (a) {
      var n = a.name;
      var raw = a.value;
      if (/^on[a-z]/i.test(n) && WHOLE.test(raw)) {
        var fn = lookup(raw.match(WHOLE)[1], scope);
        if (typeof fn === 'function') {
          var ev = n.slice(2).toLowerCase();
          el.addEventListener(ev, function (e) {
            if (ev === 'submit' && !e.defaultPrevented) {
              var r = fn(e);
              e.preventDefault();
              return r;
            }
            return fn(e);
          });
        }
        return;
      }
      var v = raw.indexOf('{{') >= 0 ? attrValue(raw, scope) : raw;
      if (n === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) { el.value = str(v); el.setAttribute('value', str(v)); return; }
      if (n === 'checked' || n === 'selected' || n === 'disabled') {
        if (v === false || v === 'false' || v === null || v === undefined) return;
        el.setAttribute(n, '');
        return;
      }
      if (v === null || v === undefined || v === false) return;
      el.setAttribute(n, v === true ? '' : fixBlob(String(v)));
    });
    var src = node.tagName === 'TEMPLATE' ? node.content.childNodes : node.childNodes;
    renderNodes(src, scope, el, host, path);
    out.appendChild(el);
  }

  function attrValue(raw, scope) {
    var m = raw.match(WHOLE);
    if (m) return lookup(m[1], scope);
    return interpolate(raw, scope);
  }

  // ---------------------------------------------------------------- démarrage
  function boot() {
    var xdc = document.querySelector('x-dc');
    if (!xdc) return;
    var script = document.querySelector('script[data-dc-script]');
    var html = '<x-dc>' + xdc.innerHTML + '</x-dc>' + (script ? script.outerHTML : '');
    var def = parseDoc(html);
    addHelmets('__page', def.helmets);
    var root = document.createElement('div');
    root.className = 'dc-root';
    xdc.parentNode.replaceChild(root, xdc);
    preloadImports(def.tpl.content).then(function () {
      var host = new Host(def, {}, root);
      host.render();
      if (location.hash) {
        var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (t) t.scrollIntoView();
      }
    }).catch(function (e) {
      console.error(e);
      root.textContent = 'Impossible de charger cette page : ' + e.message;
    });
  }

  // Le gabarit ne doit pas s'afficher brut pendant le chargement.
  var hide = document.createElement('style');
  hide.textContent = 'x-dc{display:none}';
  document.head.appendChild(hide);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
