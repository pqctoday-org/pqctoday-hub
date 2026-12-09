// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Recovery that must work when the app itself cannot start.
 *
 * index.html runs `bootRecoveryInlineScript()` before the app (injected at
 * build/dev time by the `bootRecoveryHtml` Vite plugin, which replaces
 * BOOT_RECOVERY_PLACEHOLDER). It does two things:
 *
 * 1. Reset. With `?reset-cache=1` in the address it unregisters the service
 *    worker, deletes every Cache Storage entry and clears the session's
 *    reload-once markers, then loads the same address without the parameter.
 *    localStorage (progress, settings) is left alone. Offline it removes
 *    nothing (that would only take the offline copy away) and drops the
 *    parameter. The app's own "Reset saved
 *    files" button only navigates here (updateReload.ts `resetSavedFiles`), so
 *    there is one reset, and it works even when the app bundle is broken. It
 *    lives in index.html, which the service worker always fetches from the
 *    network first, so an older worker that knows nothing about the reset still
 *    delivers it.
 *
 * 2. Boot check. If the app's entry script fails to load, or the app has not
 *    started within BOOT_WATCHDOG_MS, a plain banner offers Reload and Reset
 *    (offline: Reload only, with a note to reconnect). A
 *    prerendered page keeps its readable content; the banner sits on top of it.
 *    `markBooted()` (main.tsx) stands it down and removes it if a slow start
 *    finished after all.
 *
 * Dependency-free ES5 in the generated snippet, like the cross-origin guard.
 */
import { COI_RELOAD_KEY } from './crossOriginIsolation'
import { CHUNK_RELOAD_KEY, RESET_CACHE_PARAM, UPDATE_RELOAD_KEY } from './recoveryKeys'

/** Marker in index.html that the build replaces with `bootRecoveryInlineScript()`. */
export const BOOT_RECOVERY_PLACEHOLDER = '/* __BOOT_RECOVERY__ */'

/** Set on window by main.tsx once the app's entry script runs. */
export const BOOTED_FLAG = '__HUB_BOOTED__'
/** Set on window by the inline script while a reset is in progress. */
export const RESETTING_FLAG = '__HUB_RESETTING__'
/** id of the banner the boot check shows. */
export const BOOT_FALLBACK_ID = 'hub-boot-fallback'
/** How long the app may take to start before the banner is shown. */
export const BOOT_WATCHDOG_MS = 30_000
/** Longest a reset waits for the browser before loading the page anyway. */
export const RESET_TIMEOUT_MS = 8_000

export const BOOT_FALLBACK_MESSAGE =
  'PQC Today did not finish loading. This often happens when your browser kept files from an older version.'
export const BOOT_FALLBACK_NOTE = 'Resetting keeps your progress and settings.'
/** Offline the reset is not offered: it would remove the copy that works offline. */
export const BOOT_FALLBACK_OFFLINE_NOTE = 'You are offline. Reconnect, then reload.'

/** sessionStorage markers a reset clears, so the reloaded page gets its one automatic retry again. */
export const RESET_CLEARS_SESSION_KEYS = [UPDATE_RELOAD_KEY, CHUNK_RELOAD_KEY, COI_RELOAD_KEY]

export function bootRecoveryInlineScript(): string {
  const j = JSON.stringify
  return `(function () {
  var param = ${j(RESET_CACHE_PARAM)};
  var search = location.search;
  if (new RegExp('[?&]' + param + '(=|&|$)').test(search)) {
    window[${j(RESETTING_FLAG)}] = true;
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      var rest = search.replace(/^\\?/, '').split('&').filter(function (kv) {
        return kv && kv.split('=')[0] !== param;
      }).join('&');
      location.replace(location.pathname + (rest ? '?' + rest : '') + location.hash);
    };
    // Offline, nothing new could be loaded: removing the saved files would only
    // take the offline copy away. Leave them, and drop the parameter.
    if (navigator.onLine === false) { finish(); return; }
    var keys = ${j(RESET_CLEARS_SESSION_KEYS)};
    try { for (var i = 0; i < keys.length; i++) sessionStorage.removeItem(keys[i]); } catch (e) {}
    var jobs = [];
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }));
      }
    } catch (e) {}
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }));
      }
    } catch (e) {}
    Promise.all(jobs).then(finish, finish);
    setTimeout(finish, ${RESET_TIMEOUT_MS});
    return;
  }

  var shown = false;
  var show = function () {
    if (shown || window[${j(BOOTED_FLAG)}]) return;
    if (!document.body) { document.addEventListener('DOMContentLoaded', show); return; }
    shown = true;
    var box = document.createElement('div');
    box.id = ${j(BOOT_FALLBACK_ID)};
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483647;padding:16px 20px;' +
      'background:#ffffff;color:#10212b;border-top:3px solid #066474;' +
      'box-shadow:0 -4px 16px rgba(0,0,0,.15);font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;';
    var msg = document.createElement('p');
    msg.style.cssText = 'margin:0 0 4px;';
    msg.textContent = ${j(BOOT_FALLBACK_MESSAGE)};
    var offline = navigator.onLine === false;
    var note = document.createElement('p');
    note.style.cssText = 'margin:0 0 12px;font-size:14px;';
    note.textContent = offline ? ${j(BOOT_FALLBACK_OFFLINE_NOTE)} : ${j(BOOT_FALLBACK_NOTE)};
    var btn = 'display:inline-block;margin:0 12px 0 0;padding:8px 16px;border-radius:8px;' +
      'font:inherit;font-weight:600;cursor:pointer;text-decoration:none;';
    var reload = document.createElement('button');
    reload.type = 'button';
    reload.textContent = 'Reload';
    reload.style.cssText = btn + 'background:#ffffff;color:#066474;border:2px solid #066474;';
    reload.onclick = function () { location.reload(); };
    var reset = document.createElement('a');
    reset.href = location.pathname + (search ? search + '&' : '?') + param + '=1' + location.hash;
    reset.textContent = 'Reset saved files and reload';
    reset.style.cssText = btn + 'background:#066474;color:#ffffff;border:2px solid #066474;';
    box.appendChild(msg);
    box.appendChild(note);
    box.appendChild(reload);
    if (!offline) box.appendChild(reset);
    document.body.appendChild(box);
  };
  window.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT' && t.getAttribute('type') === 'module') show();
  }, true);
  setTimeout(show, ${BOOT_WATCHDOG_MS});
})();`
}

/** Replace the placeholder; throws if it is missing, so a build can never ship without it. */
export function injectBootRecovery(html: string): string {
  if (!html.includes(BOOT_RECOVERY_PLACEHOLDER))
    throw new Error(`index.html is missing the ${BOOT_RECOVERY_PLACEHOLDER} placeholder`)
  return html.replace(BOOT_RECOVERY_PLACEHOLDER, () => bootRecoveryInlineScript())
}

type FlagWindow = Window & Record<string, unknown>

/** True while index.html's inline script is resetting the saved files: the app must not start. */
export function isResetting(win: Window = window): boolean {
  return (win as FlagWindow)[RESETTING_FLAG] === true
}

/** The app's entry script ran: stand the boot check down and remove its banner if it is showing. */
export function markBooted(win: Window = window): void {
  ;(win as FlagWindow)[BOOTED_FLAG] = true
  win.document.getElementById(BOOT_FALLBACK_ID)?.remove()
}
