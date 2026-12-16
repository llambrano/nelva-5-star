/*
  Tiny renderer for the Nelva design-canvas boards, so they run as plain web pages.
  Supports what the boards use: {{path}} in text and attributes, <sc-for list as>, <sc-if value>,
  onClick="{{fn}}", and a Component class with state, setState, renderVals, componentDidUpdate.
*/
(function () {
  function DCLogic() { this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    this.state = Object.assign({}, this.state, patch);
    this.__render();
  };
  window.DCLogic = DCLogic;

  var TOKEN = /\{\{\s*([\w.$]+)\s*\}\}/g;
  var ONLY = /^\s*\{\{\s*([\w.$]+)\s*\}\}\s*$/;

  function lookup(scope, path) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    var parts = path.split('.'), v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function interp(str, scope) {
    return str.replace(TOKEN, function (_, p) {
      var v = lookup(scope, p);
      return v == null ? '' : String(v);
    });
  }
  function value(str, scope) {
    var m = ONLY.exec(str || '');
    return m ? lookup(scope, m[1]) : interp(str || '', scope);
  }

  function renderNodes(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, out);
  }
  function renderNode(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    var tag = node.tagName.toLowerCase();
    if (tag === 'sc-if') {
      if (value(node.getAttribute('value'), scope)) renderNodes(node.childNodes, scope, out);
      return;
    }
    if (tag === 'sc-for') {
      var list = value(node.getAttribute('list'), scope) || [];
      var as = node.getAttribute('as') || 'item';
      for (var j = 0; j < list.length; j++) {
        var child = Object.create(scope);
        child[as] = list[j];
        renderNodes(node.childNodes, child, out);
      }
      return;
    }
    var el = node.namespaceURI === 'http://www.w3.org/2000/svg'
      ? document.createElementNS(node.namespaceURI, node.tagName)
      : document.createElement(node.tagName);
    for (var k = 0; k < node.attributes.length; k++) {
      var a = node.attributes[k], name = a.name;
      if (name.indexOf('hint-') === 0) continue;
      if (name === 'onclick' || name === 'onchange') {
        var fn = value(a.value, scope);
        if (typeof fn === 'function') el.addEventListener(name === 'onclick' ? 'click' : 'input', fn);
        continue;
      }
      if (name === 'disabled' || name === 'checked') {
        var b = value(a.value, scope);
        if (b === true || b === '' || b === name) el.setAttribute(name, '');
        continue;
      }
      if (name === 'value' && (tag === 'textarea' || tag === 'input')) {
        var v = value(a.value, scope); v = v == null ? '' : String(v);
        el.setAttribute('value', v); el.__val = v;
        continue;
      }
      el.setAttribute(name, interp(a.value, scope));
    }
    renderNodes(node.childNodes, scope, el);
    if (el.__val != null) el.value = el.__val;
    out.appendChild(el);
  }

  window.mountBoard = function (Component, templateEl, mountEl, props) {
    var tpl = document.createElement('div');
    tpl.innerHTML = templateEl.innerHTML;
    var comp = new Component(props || {});
    comp.props = props || {};
    comp.state = comp.state || {};
    var first = true;
    comp.__render = function () {
      // Keep scroll positions inside lightboxes and keyboard focus across re-renders.
      var scrolls = Array.prototype.map.call(mountEl.querySelectorAll('.fs-scroll, .vc-scroll'), function (e) { return e.scrollTop; });
      var all = mountEl.querySelectorAll('*'), act = document.activeElement, focusIdx = -1;
      for (var i = 0; i < all.length; i++) if (all[i] === act) { focusIdx = i; break; }
      var label = act && act.getAttribute && act.getAttribute('aria-label');
      var caret = act && typeof act.selectionStart === 'number' ? act.selectionStart : null;

      var frag = document.createDocumentFragment();
      renderNodes(tpl.childNodes, comp.renderVals(), frag);
      mountEl.innerHTML = '';
      mountEl.appendChild(frag);

      var newScroll = mountEl.querySelectorAll('.fs-scroll, .vc-scroll');
      for (var s = 0; s < newScroll.length && s < scrolls.length; s++) newScroll[s].scrollTop = scrolls[s];
      if (focusIdx >= 0) {
        var target = mountEl.querySelectorAll('*')[focusIdx];
        if (target && label && target.getAttribute('aria-label') !== label) target = null;
        if (target && target.focus) try {
          target.focus({ preventScroll: true });
          if (caret != null && target.setSelectionRange) target.setSelectionRange(caret, caret);
        } catch (e) {}
      }
      if (!first && comp.componentDidUpdate) comp.componentDidUpdate();
      first = false;
    };
    comp.__render();
    if (comp.componentDidMount) comp.componentDidMount();
  };
})();
