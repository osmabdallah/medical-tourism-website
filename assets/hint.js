// Homepage only: the mascot scrolls with his finger when nobody has scrolled for 10 seconds.
// The hint goes away on every scroll and stays away once the bottom of the page has been reached.
(function(){
var story = document.querySelector('.story');
if (!story) return;
var WAIT = 10000, timer, done = false, last = scrollY;
var hint = document.createElement('button');
hint.type = 'button';
hint.className = 'hint';
hint.setAttribute('aria-label', 'Scroll down');
hint.innerHTML = "<svg viewBox=\"-545 -395 880 645\" aria-hidden=\"true\"><defs><clipPath id=\"hint-hd\"><path d=\"M-150 -40 C-150 -150 150 -150 150 -40 C158 5 190 40 214 62 C190 72 172 74 158 74 C120 150 60 178 0 178 C-60 178 -120 150 -158 74 C-172 74 -190 72 -214 62 C-190 40 -158 5 -150 -40Z\"/><\/clipPath><\/defs><circle cx=\"-380\" cy=\"62\" r=\"150\" fill=\"#fff\" stroke=\"#2A1A14\" stroke-width=\"11\"/><g class=\"hi-c\"><path d=\"M-464 36 L-412 88 L-360 36\" fill=\"none\" stroke=\"#E85132\" stroke-width=\"24\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><\/g><g class=\"hi-a\"><path d=\"M-216 206 L-246 158\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"62\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-216 206 L-246 158\" fill=\"none\" stroke=\"#F79A3E\" stroke-width=\"44\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-60 250 C-130 262 -180 240 -212 204\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"80\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-60 250 C-130 262 -180 240 -212 204\" fill=\"none\" stroke=\"#1FB5AC\" stroke-width=\"62\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-262 118 L-318 22\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"52\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-262 118 L-318 22\" fill=\"none\" stroke=\"#F79A3E\" stroke-width=\"34\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-232 176 C-282 176 -308 146 -300 112 C-294 84 -258 72 -230 88 C-198 106 -194 158 -232 176Z\" fill=\"#F79A3E\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M-292 122 L-262 132 M-282 150 L-254 156\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><\/g><path d=\"M-120 300 C-130 210 -80 150 0 150 C80 150 130 210 120 300Z\" fill=\"#1FB5AC\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><g transform=\"scale(-1 1)\"><path d=\"M-120 -92 C-214 -150 -276 -270 -262 -372 C-160 -336 -52 -236 -24 -124Z\" fill=\"#F79A3E\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M-118 -120 C-184 -170 -228 -256 -228 -326 C-156 -290 -84 -214 -60 -138Z\" fill=\"#FFB69B\" /><path d=\"M24 -124 C40 -230 120 -330 214 -356 C262 -330 300 -290 306 -236 C250 -250 226 -230 212 -196 C196 -150 164 -110 120 -92Z\" fill=\"#F79A3E\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M60 -138 C82 -214 136 -282 196 -312 C214 -300 222 -288 224 -270 C190 -240 170 -170 118 -120Z\" fill=\"#FFB69B\" /><path d=\"M214 -356 C262 -330 300 -290 306 -236 C262 -250 232 -240 214 -206 C200 -250 200 -300 214 -356Z\" fill=\"#E07E2A\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M-150 -40 C-150 -150 150 -150 150 -40 C158 5 190 40 214 62 C190 72 172 74 158 74 C120 150 60 178 0 178 C-60 178 -120 150 -158 74 C-172 74 -190 72 -214 62 C-190 40 -158 5 -150 -40Z\" fill=\"#F79A3E\" /><g clip-path=\"url(#hint-hd)\"><path d=\"M-230 70 C-160 60 -120 30 -84 34 C-50 36 -30 10 10 10 C50 10 60 36 94 34 C130 32 165 58 230 70 L230 200 L-230 200Z\" fill=\"#FFF4E4\" /><path d=\"M-230 60 C-120 150 60 190 215 62 L230 210 L-230 210Z\" fill=\"#F3DCC2\" opacity=\".75\"/><\/g><path d=\"M-150 -40 C-150 -150 150 -150 150 -40 C158 5 190 40 214 62 C190 72 172 74 158 74 C120 150 60 178 0 178 C-60 178 -120 150 -158 74 C-172 74 -190 72 -214 62 C-190 40 -158 5 -150 -40Z\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M-34 -122 C-48 -160 -30 -186 -6 -196 C-6 -176 2 -166 14 -160 C18 -182 36 -192 58 -190 C46 -172 52 -146 40 -120Z\" fill=\"#F79A3E\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><ellipse cx=\"-54\" cy=\"-28\" rx=\"45\" ry=\"62\" fill=\"#fff\" stroke=\"#2A1A14\" stroke-width=\"8\"/><ellipse cx=\"46\" cy=\"-28\" rx=\"49\" ry=\"62\" fill=\"#fff\" stroke=\"#2A1A14\" stroke-width=\"8\"/><ellipse cx=\"-36\" cy=\"-18\" rx=\"25\" ry=\"35\" fill=\"#7A3E16\"/><ellipse cx=\"-36\" cy=\"-17\" rx=\"16\" ry=\"25\" fill=\"#140A06\"/><circle cx=\"-27\" cy=\"-34\" r=\"10\" fill=\"#fff\"/><circle cx=\"-45\" cy=\"-2\" r=\"5\" fill=\"#fff\"/><ellipse cx=\"54\" cy=\"-18\" rx=\"25\" ry=\"35\" fill=\"#7A3E16\"/><ellipse cx=\"54\" cy=\"-17\" rx=\"16\" ry=\"25\" fill=\"#140A06\"/><circle cx=\"63\" cy=\"-34\" r=\"10\" fill=\"#fff\"/><circle cx=\"45\" cy=\"-2\" r=\"5\" fill=\"#fff\"/><path d=\"M-112 -112 C-90 -136 -54 -138 -32 -122 C-54 -122 -86 -116 -104 -100Z\" fill=\"#7A3E16\" stroke=\"#2A1A14\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M30 -132 C54 -152 94 -148 114 -122 C92 -132 60 -132 38 -118Z\" fill=\"#7A3E16\" stroke=\"#2A1A14\" stroke-width=\"5\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M-62 66 C-30 84 40 86 92 50 C100 110 60 152 16 152 C-26 152 -58 116 -62 66Z\" fill=\"#7A1F22\" stroke=\"#2A1A14\" stroke-width=\"8\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M-60 68 C-30 86 40 86 90 52 C90 66 88 74 85 82 C40 108 -20 106 -57 88Z\" fill=\"#fff\" /><path d=\"M-30 134 C-14 108 40 104 62 126 C48 144 32 148 16 148 C-4 148 -18 144 -30 134Z\" fill=\"#F2726B\" /><path d=\"M-76 60 C-70 68 -64 70 -56 68 M84 58 C92 54 98 48 100 38\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M-24 26 C-20 10 40 8 46 24 C46 44 24 56 12 56 C-2 56 -22 44 -24 26Z\" fill=\"#2A1A14\" /><ellipse cx=\"4\" cy=\"24\" rx=\"12\" ry=\"6\" fill=\"#fff\" opacity=\".75\"/><ellipse cx=\"-122\" cy=\"56\" rx=\"22\" ry=\"13\" fill=\"#FF9D8A\" opacity=\".85\"/><ellipse cx=\"134\" cy=\"48\" rx=\"20\" ry=\"12\" fill=\"#FF9D8A\" opacity=\".85\"/><\/g><path d=\"M94 236 C88 196 110 176 140 176 C170 176 192 196 186 236 C180 262 100 262 94 236Z\" fill=\"#F79A3E\" stroke=\"#2A1A14\" stroke-width=\"9\" stroke-linejoin=\"round\" stroke-linecap=\"round\" /><path d=\"M125 232 V252 M155 232 V252\" fill=\"none\" stroke=\"#2A1A14\" stroke-width=\"7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><\/svg>";
document.body.appendChild(hint);

function atBottom(){ return scrollY + innerHeight >= document.documentElement.scrollHeight - 60; }
// On low screens the hint gets smaller, so that it stays below the words and numbers in its corner.
function fit(){
  hint.style.width = '';
  var full = hint.offsetWidth, ratio = hint.offsetHeight / full, left = innerWidth - full - 40, room = full * ratio;
  var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange(), node;
  while ((node = walk.nextNode())) {
    var el = node.parentElement;
    if (!node.data.trim() || el.closest('script,style,.bar,.hint,.cmp-foot') || getComputedStyle(el).visibility === 'hidden') continue;
    range.selectNodeContents(node);
    var r = range.getBoundingClientRect();
    if (r.width && r.right > left && r.left < innerWidth && r.top < innerHeight && r.bottom > innerHeight - full * ratio) room = Math.min(room, innerHeight - r.bottom - 4);
  }
  hint.style.width = Math.round(Math.max(room / ratio, Math.min(full, 92))) + 'px';
}
function wait(){
  clearTimeout(timer);
  if (!done && !document.hidden) timer = setTimeout(function(){ if (!done) { fit(); hint.classList.add('on'); } }, WAIT);
}
function moved(){
  if (Math.abs(scrollY - last) > 2) hint.classList.remove('on');
  last = scrollY;
  if (atBottom()) { done = true; hint.classList.remove('on'); }
  wait();
}
// A press goes to the next part of the page.
hint.addEventListener('click', function(){
  var top = story.getBoundingClientRect().top + scrollY, unit = story.querySelector('.hero').offsetHeight;
  var at = function(sel){ return story.querySelector(sel).getBoundingClientRect().top + scrollY; };
  var stops = story.classList.contains('motion') ? [top + unit * 1.4, top + unit * 2.95] : [at('.scene.one'), at('.scene.two')];
  stops.push(at('.prices-track'));
  var next = stops.filter(function(s){ return s > scrollY + unit * .2; })[0] || scrollY + innerHeight * .85;
  hint.blur();
  scrollTo({ top: next, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
addEventListener('scroll', moved, { passive: true });
document.addEventListener('visibilitychange', wait);
wait();
})();
