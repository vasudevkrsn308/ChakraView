/**
 * Runs in <head> before first paint. Sets html[data-intro="play"] only when ALL hold:
 *  - the visitor landed on the home page ("/" or "/hi") without ?nointro
 *  - they have not seen the intro during this visit (sessionStorage: plays again on every new
 *    visit / new tab, owner decision 2026-12-05; not on every return to the home page)
 *  - they do not prefer reduced motion
 *  - they are not on Save-Data or a 2G connection
 *  - they haven't switched on "Larger text & simpler view" (senior mode: no non-essential motion)
 * It also applies senior mode itself, before paint, so text never jumps size.
 * Anything unexpected (storage blocked, old browser) means: no intro. The page is never blocked.
 * DESIGN.md §3.
 */
export const INTRO_SEEN_KEY = "cv.intro.seen";
export const SENIOR_KEY = "cv.senior";

export const INTRO_PREPAINT_SCRIPT = `(function(){try{
var d=document.documentElement;
var senior=false;try{senior=localStorage.getItem("${SENIOR_KEY}")==="1"}catch(e){}
if(senior){d.setAttribute("data-senior","on");return;}
if((location.pathname!=="/"&&location.pathname!=="/hi")||/[?&]nointro(=|&|$)/.test(location.search))return;
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=navigator.connection;if(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||"")))return;
var k="${INTRO_SEEN_KEY}",seen=false;
try{seen=sessionStorage.getItem(k)==="1"}catch(e){seen=true}
if(!seen)d.setAttribute("data-intro","play");
}catch(e){}})();`;
