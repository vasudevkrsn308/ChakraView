/**
 * Runs in <head> before first paint. Sets html[data-intro="play"] only when ALL hold:
 *  - the visitor landed on a home page ("/" or "/hi", "/mr", ...) without ?nointro
 *  - (owner, 2026-12-06) it plays on EVERY full load or refresh of a home page; moving around
 *    inside the site never replays it, because this script only runs on a full page load.
 *    Previously: once per visit (sessionStorage), plays again on every new
 *    visit / new tab, owner decision 2026-12-05; not on every return to the home page)
 *  - they do not prefer reduced motion
 *  - they are not on Save-Data or a 2G connection
 *  - they haven't switched on "Larger text & simpler view" (senior mode: no non-essential motion)
 * It also applies the saved theme and senior mode before paint, so nothing flashes or jumps.
 * Anything unexpected (storage blocked, old browser) means: no intro. The page is never blocked.
 * DESIGN.md §3.
 */
export const INTRO_SEEN_KEY = "cv.intro.seen";
export const SENIOR_KEY = "cv.senior";
export const THEME_KEY = "cv.theme"; // "light" | "dark"; absent = follow the device

export const INTRO_PREPAINT_SCRIPT = `(function(){try{
var d=document.documentElement;
try{var th=localStorage.getItem("${THEME_KEY}");if(th==="light"||th==="dark")d.setAttribute("data-theme",th)}catch(e){}
var senior=false;try{senior=localStorage.getItem("${SENIOR_KEY}")==="1"}catch(e){}
if(senior){d.setAttribute("data-senior","on");return;}
if(navigator.webdriver&&!/[?&]intro(=|&|$)/.test(location.search))return;
if(/[?&]nointro(=|&|$)/.test(location.search))return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=navigator.connection;if(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")))return;
d.setAttribute("data-intro","play");
}catch(e){}})();`;
