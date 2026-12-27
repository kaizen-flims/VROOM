// The paths trace the top contours in an 880 x 440 artboard. They only
// occlude the type. Both photographic layers use the same responsive box.
export const art = {
  gt3: {
    word: "PORSCHE",
    top: "#960007",
    bottom: "#290204",
    edge: "M100 265L120 236Q135 202 160 199Q181 194 300 187Q305 175 325 171L380 135Q422 116 494 117Q553 116 619 137L625 134L642 130L644 134L716 132L727 129L744 129L744 131L779 129Q790 121 823 122Q824 141 803 155Q796 159 773 159L775 147L731 149L718 149L717 188L748 200L778 245L777 280L100 265Z M642 151L704 149L695 178Z M706 183L711 157L713 187Z",
  },
  zx10: {
    word: "KAWASAKI",
    top: "#011d09",
    bottom: "#021309",
    edge: "M214 297L245 253L277 240L262 233L260 225L265 217L262 211L276 186L289 177L282 171L276 172L264 167L261 157Q265 152 281 151L287 167L293 171L335 126Q342 122 354 130L384 152L380 163L373 163L370 173L379 175Q418 160 448 163Q476 163 490 204Q516 206 537 191L549 181Q556 169 568 170L611 169L620 171L602 194L642 205L641 210L632 210L647 236L623 235L617 224L594 205L537 237L560 260L624 259L641 305Z M308 155L334 131L332 148Z",
  },
  raptor: {
    word: "RAPTOR",
    top: "#030841",
    bottom: "#020c29",
    edge: "M94 276Q122 250 183 237L199 229Q235 202 256 201Q274 198 310 207L298 177Q309 173 325 174L453 211L478 126L506 126L545 215L571 221L572 226L590 227L666 157L697 156L649 255L746 275L709 296L540 296L97 288Z",
  },
  concorde: {
    word: "CONCORDE",
    top: "#672000",
    bottom: "#341407",
    edge: "M40 238L130 215L166 194Q217 178 304 190L560 237Q601 236 621 199L651 139L672 144L673 263L685 275L862 315L50 318Z",
  },
};
export function artwork(id, base = document.baseURI) {
  const { word, edge } = art[id];
  // CSS resolves the edge fills relative to the compiled stylesheet in assets/.
  // Give all three layers one absolute URL, including on subdirectory hosts.
  const src = new URL("./exhibits/" + id + ".webp", base).href.replaceAll(
    "'",
    "%27",
  );
  return `<div class="print" aria-hidden="true">
 <div class="plate" style="--art:url('${src}')">
 <div class="backdrop"><img src="${src}" fetchpriority="high" alt=""></div>
 <svg viewBox="0 0 1000 160" preserveAspectRatio="none" class="display-type" focusable="false">
 <text x="500" y="154" text-anchor="middle" textLength="994" lengthAdjust="spacingAndGlyphs">${word}</text></svg>
 <svg class="silhouette" viewBox="0 0 880 440" focusable="false"><defs><clipPath id="cut-${id}"><path d="${edge}" clip-rule="evenodd"/></clipPath></defs>
 <image href="${src}" width="880" height="440" clip-path="url(#cut-${id})"/></svg>
 </div></div>`;
}
