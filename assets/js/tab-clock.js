/* Browsers slow page timers in background tabs, but not timers in a worker. Ticks for the tab icon in ui.js. */
setInterval(function () { postMessage(0); }, 110);
