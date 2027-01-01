'use strict';

const Language = (() => {
  const key = 'doodle-universe.language';
  const catalog = new Map();
  const patterns = [];
  const originals = new WeakMap();
  const savedAttributes = new WeakMap();
  const attributes = ['aria-label','aria-valuetext','title','placeholder'];
  const ignored = 'script,style,[data-keep-text],.quiz-thoughts';
  let current = 'en';
  let select;
  try { if (localStorage.getItem(key)==='hi-Latn') current = 'hi-Latn'; } catch { /* Use English when storage is unavailable. */ }

  function pair(en,hi) {
    if (typeof en==='string' && typeof hi==='string') catalog.set(en.trim(),hi);
  }

  function add(entries) {
    for (const [en,hi] of Object.entries(entries)) pair(en,hi);
  }

  function rule(expression,replace) {
    patterns.push([expression,replace]);
  }

  function translate(source, locale = current) {
    if (locale!=='hi-Latn' || !source?.trim()) return source;
    const text = source.trim();
    let copy = catalog.get(text);
    if (copy===undefined) {
      for (const [expression,replace] of patterns) {
        if (expression.test(text)) {
          copy = text.replace(expression,replace);
          break;
        }
      }
    }
    return copy===undefined ? source : source.replace(text,()=>copy);
  }

  function text(node) {
    const parent = node.parentElement;
    if (!parent || parent.closest(ignored) || !node.data.trim()) return;
    const before = originals.get(node);
    const source = before?.last===node.data ? before.source : node.data;
    const last = translate(source);
    if (last!==node.data) node.data = last;
    if (source!==last) originals.set(node,{source,last});
    else originals.delete(node);
  }

  function labels(node) {
    if (node.closest(ignored)) return;
    const saved = savedAttributes.get(node) || {};
    for (const key of attributes) {
      const value = node.getAttribute(key);
      if (!value) continue;
      const source = saved[key]?.last===value ? saved[key].source : value;
      const last = translate(source);
      if (last!==value) node.setAttribute(key,last);
      if (source!==last) saved[key] = {source,last};
      else delete saved[key];
    }
    if (Object.keys(saved).length) savedAttributes.set(node,saved);
    else savedAttributes.delete(node);
  }

  function walk(root) {
    if (root.nodeType===Node.TEXT_NODE) { text(root); return; }
    if (root.nodeType!==Node.ELEMENT_NODE || root.closest(ignored)) return;
    labels(root);
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{
      acceptNode(node) {
        return node.nodeType===Node.ELEMENT_NODE && node.matches(ignored) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeType===Node.TEXT_NODE) text(node);
      else if (attributes.some(name=>node.hasAttribute(name))) labels(node);
    }
  }

  function set(locale) {
    current = locale==='hi-Latn' ? locale : 'en';
    select.value = current;
    document.documentElement.lang = current;
    try { localStorage.setItem(key,current); } catch { /* The active tab still keeps its language. */ }
    walk(document.body);
    document.dispatchEvent(new Event('languagechange'));
  }

  function start(control) {
    select = control;
    select.value = current;
    select.onchange = ()=>set(select.value);
    document.documentElement.lang = current;
    if (current!=='en') walk(document.body);
    const observer = new MutationObserver(records=>{
      if (current==='en') return;
      for (const record of records) {
        if (record.type==='characterData') text(record.target);
        else if (record.type==='attributes') labels(record.target);
        else for (const node of record.addedNodes) walk(node);
      }
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
  }

  return {add,pair,rule,start,t:translate};
})();
