importScripts('./offline-assets.js');

const escopo = self.registration.scope;
const prefixo = 'detetive-urucu:' + escopo + ':';
const nomeCache = prefixo + VERSAO;
const entrada = new URL('index.html', escopo).href;
const urls = new Set(ARQUIVOS.map(arquivo => new URL(arquivo, escopo).href));

self.addEventListener('install', evento => {
  evento.waitUntil((async () => {
    const cache = await caches.open(nomeCache);
    await cache.addAll([...urls].map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', evento => {
  evento.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n.startsWith(prefixo) && n !== nomeCache).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', evento => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);
  url.search = '';
  const paginaInicial = pedido.mode === 'navigate' && (url.href === escopo || url.href === entrada);
  if (!paginaInicial && !urls.has(url.href)) return;
  evento.respondWith((async () => {
    const cache = await caches.open(nomeCache);
    try {
      const resposta = await fetch(pedido, {cache: 'no-cache'});
      if (resposta.status < 500) return resposta;
      return await cache.match(paginaInicial ? entrada : url.href) || resposta;
    } catch (erro) {
      const salvo = await cache.match(paginaInicial ? entrada : url.href);
      if (salvo) return salvo;
      throw erro;
    }
  })());
});
