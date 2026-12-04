/**
 * Runs in <head> before first paint. Sets html[data-intro="play"] only when ALL hold:
 *  - the visitor landed on the home page ("/") without ?nointro
 *  - they have not seen the intro in this browser (localStorage, falling back to sessionStorage)
 *  - they do not prefer reduced motion
 *  - they are not on Save-Data or a 2G connection
 * Anything unexpected (storage blocked, old browser) means: no intro. The page is never blocked.
 * DESIGN.md §3.
 */
export const INTRO_SEEN_KEY = "cv.intro.seen";

export const INTRO_PREPAINT_SCRIPT = `(function(){try{
var d=document.documentElement;
if(location.pathname!=="/"||/[?&]nointro(=|&|$)/.test(location.search))return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=navigator.connection;if(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")))return;
var k="${INTRO_SEEN_KEY}",seen=false;
try{seen=localStorage.getItem(k)==="1"}catch(e){try{seen=sessionStorage.getItem(k)==="1"}catch(e2){seen=true}}
if(!seen)d.setAttribute("data-intro","play");
}catch(e){}})();`;
