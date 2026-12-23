// Dependency-free reader, shared by the live preview and exported offline books.
export const viewerCSS='\
.fb-reader{--fb-accent:#5741df;--fb-paper:#fff;--fb-ink:#242333;--fb-bg:#f6f7fb;--fb-ui:#fff;--fb-text:#202035;--fb-rule:#dedfea;font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--fb-text);background:var(--fb-bg);border:1px solid var(--fb-rule);border-radius:15px;overflow:hidden;box-sizing:border-box;min-width:0}\
.fb-reader *{box-sizing:border-box}.fb-reader button,.fb-reader input,.fb-reader select{font:inherit;color:inherit}.fb-reader button{cursor:pointer;border:1px solid var(--fb-rule);background:var(--fb-ui);border-radius:8px;padding:8px 10px;min-height:36px;display:inline-flex;align-items:center;justify-content:center;gap:5px}.fb-reader button:hover{border-color:var(--fb-accent);color:var(--fb-accent)}.fb-reader button:disabled{opacity:.4;cursor:default}.fb-reader button:focus-visible,.fb-reader input:focus-visible,.fb-reader a:focus-visible{outline:2px solid var(--fb-accent);outline-offset:3px}.fb-reader [hidden]{display:none!important}\
.fb-top{padding:12px 14px;background:var(--fb-ui);border-bottom:1px solid var(--fb-rule);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.fb-title{min-width:0;overflow-wrap:anywhere;font-size:17px;font-weight:750}.fb-sub{font-size:12px;opacity:.75}.fb-tools,.fb-bottom{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.fb-bottom{justify-content:center;background:var(--fb-ui);padding:10px;border-top:1px solid var(--fb-rule)}.fb-bottom input{width:66px;background:var(--fb-ui);border:1px solid var(--fb-rule);border-radius:8px;padding:7px}.fb-bottom input[type=range]{width:min(200px,35vw);accent-color:var(--fb-accent)}.fb-stage{padding:18px 10px;overflow:auto;min-height:180px;overscroll-behavior:contain;touch-action:pan-y pinch-zoom}.fb-book{position:relative;margin:auto;display:flex;align-items:center;justify-content:center;transform-style:flat}.fb-page{position:relative;flex-shrink:0;aspect-ratio:var(--fb-ratio);background:var(--fb-paper);color:var(--fb-ink);box-shadow:0 4px 18px #0002,0 1px 3px #0003;overflow:hidden;display:flex;flex-direction:column;isolation:isolate;min-width:0}.fb-page.fb-left{border-radius:5px 0 0 5px;box-shadow:inset -8px 0 15px -13px #0009,0 4px 18px #0002}.fb-page.fb-right{border-radius:0 5px 5px 0;box-shadow:inset 8px 0 15px -13px #0009,0 4px 18px #0002}.fb-page.fb-single{border-radius:5px}.fb-blank{background:transparent;box-shadow:none!important}.fb-body{min-height:0;flex:1;display:flex;flex-direction:column;padding:6%;overflow:auto;overflow-wrap:anywhere}.fb-body.fb-picture{padding:1.3%;align-items:center;justify-content:center;overflow:hidden}.fb-picture img{width:100%;height:100%;min-height:0;object-fit:contain}.fb-heading{font-size:clamp(13px,2.1vw,22px);font-weight:750;margin:0 0 .55em;line-height:1.2;overflow-wrap:anywhere}.fb-text{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(11px,1.5vw,16px);line-height:1.55;margin:0}.fb-page .fb-table{border-collapse:collapse;width:100%;font-size:clamp(8px,1vw,12px);table-layout:fixed}.fb-table th,.fb-table td{border:1px solid #a9a9a980;padding:4px;overflow-wrap:anywhere;vertical-align:top}.fb-table th{background:#8882}.fb-media{margin:auto 0;max-width:100%;width:100%;max-height:70%}.fb-audio{width:100%;min-height:42px}.fb-footer{font-size:11px;display:flex;justify-content:space-between;gap:5px;padding:5px 8px;min-height:23px;opacity:.84;align-items:center}.fb-footer button,.fb-body button{min-height:26px;font-size:11px;background:transparent;border:1px solid #8885;color:inherit;padding:4px 7px}.fb-footer .fb-page-num{margin-left:auto}.fb-cover{justify-content:center;text-align:center;padding:9%;background:linear-gradient(145deg,#7771,transparent 65%)}.fb-cover .fb-heading{font-size:clamp(18px,4vw,40px);margin:0.6em 0;line-height:1.12}.fb-cover img{max-height:58%;max-width:100%;object-fit:contain;margin:0 auto}.fb-cover .fb-author{font-size:clamp(12px,1.8vw,18px);opacity:.8}.fb-side{border-top:1px solid var(--fb-rule);padding:12px;background:var(--fb-ui);max-height:300px;overflow:auto}.fb-side input{width:min(100%,400px);padding:8px;border:1px solid var(--fb-rule);border-radius:8px;background:var(--fb-ui)}.fb-list{display:flex;flex-direction:column;gap:5px;margin-top:10px}.fb-list button{justify-content:flex-start;text-align:left;overflow-wrap:anywhere}.fb-thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(86px,1fr));gap:8px;margin-top:10px}.fb-thumbs button{flex-direction:column;min-height:78px;font-size:11px;overflow:hidden;white-space:normal;overflow-wrap:anywhere}.fb-thumbs img{height:64px;width:100%;object-fit:contain;background:#fff}.fb-side .fb-active{border-color:var(--fb-accent);color:var(--fb-accent)}.fb-info{font-size:12px;opacity:.8;margin:6px 0}.fb-reader:fullscreen{border-radius:0;width:100%;height:100%;display:flex;flex-direction:column}.fb-reader:fullscreen .fb-stage{flex:1;display:flex;align-items:center}.fb-reader:fullscreen .fb-side{max-height:30vh}.fb-reader .fb-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}@media(max-width:540px){.fb-top{padding:8px}.fb-top .fb-tools{width:100%}.fb-reader button{padding:7px;font-size:12px}.fb-stage{padding:12px 5px}.fb-bottom{gap:4px}.fb-body{padding:5%}.fb-footer{padding:4px}}@media(prefers-reduced-motion:reduce){.fb-page{animation:none!important}}';
export const readerEnhancements="\n/* Readable pages and paper folds. */\n.fb-reader{font:16px/1.5 system-ui,-apple-system,\"Segoe UI\",sans-serif}\n.fb-stage{position:relative;padding:24px 18px;min-height:0;overflow:auto;display:block;scrollbar-gutter:stable;overscroll-behavior:contain}\n.fb-book{margin:0 auto;transform-style:flat;perspective:none;isolation:isolate}\n.fb-page{height:auto;flex:none;aspect-ratio:var(--fb-ratio);background:var(--fb-paper);isolation:isolate;border:1px solid #00000010}\n.fb-page.fb-left{box-shadow:inset -12px 0 18px -14px #0006,-1px 3px 5px #0002,0 12px 28px #0003}\n.fb-page.fb-right{box-shadow:inset 12px 0 18px -14px #0006,1px 3px 5px #0002,0 12px 28px #0003}\n.fb-page.fb-single{box-shadow:0 2px 4px #0003,0 12px 28px #0002}\n.fb-page.fb-blank{border:0;background:transparent;box-shadow:none!important}\n.fb-body{padding:6%;scrollbar-width:thin}\n.fb-heading{font-size:var(--fb-heading-size,26px);line-height:1.22;font-weight:750;margin:0 0 .7em}\n.fb-text{font-size:var(--fb-font-size,20px);line-height:1.56;font-weight:400;letter-spacing:.005em;color:var(--fb-ink);text-rendering:optimizeLegibility}\n.fb-page .fb-table{font-size:var(--fb-table-size,15px);line-height:1.35;table-layout:auto}\n.fb-table th,.fb-table td{min-width:48px;padding:6px}\n.fb-body.fb-picture{padding:0;overflow:hidden}\n.fb-picture img{display:block;width:100%;height:100%;object-fit:contain;image-rendering:auto}\n.fb-footer{font-size:13px;min-height:26px;padding:5px 9px}\n.fb-footer:empty{display:none}\n.fb-footer button,.fb-body button{font-size:13px}\n.fb-cover .fb-heading{font-size:var(--fb-cover-size,42px);line-height:1.13}\n.fb-cover .fb-author{font-size:var(--fb-font-size,20px)}\n/* Paint one unbroken face per side. Clipping the scene keeps a lifted\n   corner from changing the stage scroll range and causing a resize. */\n.fb-turn-scene{position:absolute;inset:0;z-index:15;pointer-events:none;overflow:hidden;overflow:clip;overflow-clip-margin:20px;isolation:isolate;user-select:none}\n.fb-page.fb-single+.fb-turn-scene{overflow-clip-margin:0}\n.fb-reveal,.fb-flap,.fb-cast,.fb-cast>div,.fb-fold-light{position:absolute;left:0;top:0;height:100%;width:100%;pointer-events:none;transform-origin:0 0}\n.fb-reveal,.fb-flap{overflow:hidden;background:var(--fb-paper)}\n.fb-flap,.fb-cast{will-change:transform}\n.fb-cast>div{background:#190e09}\n.fb-turn-scene .fb-page{height:100%;margin:0;box-shadow:none!important;outline:none;border-radius:0}\n.fb-fold-light{z-index:5}\n.fb-turning .fb-corner{opacity:0!important}\n.fb-turning>.fb-page{pointer-events:none}\n.fb-stage.fb-hand.fb-turnable,.fb-stage.fb-hand.fb-turnable .fb-page,.fb-stage.fb-hand.fb-turnable .fb-body{touch-action:pan-y pinch-zoom}\n.fb-reader .fb-corner,.fb-stage.fb-hand .fb-corner{cursor:grab;touch-action:none;min-height:0;padding:0;width:clamp(32px,10%,48px);height:clamp(32px,10%,48px)}\n.fb-reader:fullscreen,.fb-reader.fb-fullscreen-fallback{position:fixed!important;inset:0!important;z-index:2147483647!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;display:flex!important;flex-direction:column!important;background:var(--fb-bg)!important}\n.fb-reader:fullscreen .fb-stage,.fb-reader.fb-fullscreen-fallback .fb-stage{display:block;flex:1 1 0;min-height:0;min-width:0;padding:12px 14px;overflow:auto}\n.fb-reader:fullscreen .fb-top,.fb-reader:fullscreen .fb-bottom,.fb-reader.fb-fullscreen-fallback .fb-top,.fb-reader.fb-fullscreen-fallback .fb-bottom{flex:0 0 auto}\n.fb-reader:fullscreen .fb-side,.fb-reader.fb-fullscreen-fallback .fb-side{flex:0 1 auto;max-height:25dvh}\n.fb-reader:fullscreen .fb-book,.fb-reader.fb-fullscreen-fallback .fb-book{margin-left:auto;margin-right:auto}\n.fb-reader.fb-fullscreen-fallback::backdrop,.fb-reader:fullscreen::backdrop{background:var(--fb-bg)}\n.fb-reader .fb-corner{position:absolute;width:38px;height:38px;z-index:4;bottom:0;border:0;background:linear-gradient(135deg,transparent 48%,#0000000b 50%,#fff8);cursor:grab;touch-action:none;opacity:.55;padding:0;min-height:0;border-radius:0}\n.fb-reader .fb-corner:hover{opacity:1;background:linear-gradient(135deg,transparent 48%,#0002 50%,#fff9)}\n.fb-reader .fb-corner.fb-corner-left{left:0;transform:scaleX(-1)}.fb-reader .fb-corner.fb-corner-right{right:0}\n.fb-reader .fb-corner:disabled{display:none}\n@media(max-width:540px){.fb-stage{padding:12px 5px}.fb-text{line-height:1.48}.fb-footer{font-size:12px}.fb-reader .fb-corner{width:30px;height:30px}}\n@media(prefers-reduced-motion:reduce){.fb-turn-scene{display:none!important}}\n";

export const readingClarity="\n.fb-reader{font-kerning:normal;text-rendering:optimizeLegibility}\n.fb-book{gap:0}\n.fb-page{flex-shrink:0;border:0;outline:1px solid #00000012;transform:none;filter:none;opacity:1}\n.fb-page.fb-left{border-radius:4px 0 0 4px}\n.fb-page.fb-right{border-radius:0 4px 4px 0}\n.fb-text{font-family:Georgia,\"Times New Roman\",serif;font-weight:400;letter-spacing:0;line-height:1.52;-webkit-font-smoothing:auto;text-rendering:optimizeLegibility}\n.fb-heading{font-weight:700;letter-spacing:0}\n.fb-page .fb-table{font-family:system-ui,sans-serif;font-weight:400;table-layout:auto}\n.fb-picture img{image-rendering:auto;filter:none;transform:none;opacity:1}\n/* Display-sized, high-quality raster for two-page reading; never intercept text or drag events. */\n.fb-body.fb-picture{position:relative}\n.fb-reader .fb-spread-raster{position:absolute;display:block;pointer-events:none;user-select:none;z-index:1;image-rendering:auto;filter:none;transform:none}\n.fb-reader .fb-spread-raster[hidden]{display:none!important}\n\n.fb-body.fb-picture{padding:0!important}\n.fb-page.fb-blank{background:var(--fb-paper);outline:1px solid #00000012;box-shadow:0 8px 24px #0002!important}\n.fb-page.fb-blank::after{content:\"\";display:block;width:100%;height:100%;background:linear-gradient(90deg,#00000003,transparent)}\n.fb-stage{scrollbar-gutter:stable}\n.fb-reader:fullscreen .fb-book,.fb-reader.fb-fullscreen-fallback .fb-book{max-width:none}\n.fb-reader .fb-sound-muted{opacity:.65}\n";
export const defaultTurnSound="https://upload.wikimedia.org/wikipedia/commons/6/6b/Turning_a_page.ogg";

export const panCSS="\n/* Mouse, trackpad and hand-tool navigation. Applies to exported books too. */\n.fb-stage{overflow:auto!important;max-height:min(78vh,1100px);max-height:min(78dvh,1100px);min-height:0;overscroll-behavior:auto;touch-action:pan-x pan-y pinch-zoom;scrollbar-width:auto;scroll-behavior:auto}\n.fb-reader:fullscreen .fb-stage,.fb-reader.fb-fullscreen-fallback .fb-stage{max-height:none!important;min-height:0;flex:1 1 0}\n.fb-stage .fb-body{overscroll-behavior:auto;scroll-behavior:auto}\n.fb-stage.fb-hand,.fb-stage.fb-hand .fb-page,.fb-stage.fb-hand .fb-body,.fb-stage.fb-hand .fb-picture img{cursor:grab;user-select:none;-webkit-user-select:none}\n.fb-stage.fb-hand img{-webkit-user-drag:none}\n.fb-stage.fb-hand.fb-panning,.fb-stage.fb-hand.fb-panning *,.fb-stage.fb-panning,.fb-stage.fb-panning *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}\n.fb-stage.fb-hand button,.fb-stage.fb-hand a,.fb-stage.fb-hand video,.fb-stage.fb-hand audio,.fb-stage.fb-hand input,.fb-stage.fb-hand select{cursor:auto}\n.fb-stage.fb-hand .fb-corner{cursor:grab;touch-action:none}\n.fb-tools .fb-hand-button[aria-pressed=true]{background:var(--fb-accent);color:#fff;border-color:var(--fb-accent)}\n.fb-tools .fb-hand-button svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}\n.fb-stage:focus-visible{outline:2px solid var(--fb-accent);outline-offset:-2px}\n.fb-pan-hint{font-size:12px;opacity:.8;padding:0 12px 8px;text-align:center;flex:0 0 auto}\n";

export const selectionCSS="\n/* Actual, native selectable text over the original high-resolution PDF image. */\n.fb-stage:not(.fb-hand):not(.fb-panning) .fb-page,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-body,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-text,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-heading,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-table,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-pdf-text,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-pdf-text span{user-select:text!important;-webkit-user-select:text!important}\n.fb-stage:not(.fb-hand):not(.fb-panning) .fb-text,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-table,.fb-stage:not(.fb-hand):not(.fb-panning) .fb-pdf-text span{cursor:text}\n.fb-stage:not(.fb-hand) .fb-pdf-text ::selection{background:rgba(87,112,245,.35);color:transparent}\n.fb-stage:not(.fb-hand) .fb-text::selection,.fb-stage:not(.fb-hand) .fb-heading::selection,.fb-stage:not(.fb-hand) .fb-table ::selection{background:#b8c6ff;color:#14152a}\n.fb-pdf-surface{position:relative;flex:none;overflow:hidden;max-width:100%;max-height:100%}\n.fb-picture .fb-pdf-surface>img{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;pointer-events:none;user-select:none;-webkit-user-drag:none}\n.fb-pdf-text{position:absolute;inset:0;overflow:hidden;line-height:1;z-index:2;text-align:left;transform-origin:0 0;forced-color-adjust:none;-webkit-text-size-adjust:none;text-size-adjust:none}\n.fb-pdf-text span{position:absolute;display:inline-block;color:transparent!important;background:transparent!important;white-space:pre;transform-origin:0 0;line-height:1;letter-spacing:0;word-spacing:0;font-kerning:normal;cursor:text}\n.fb-pdf-text br{position:absolute;pointer-events:none;user-select:none}\n.fb-stage.fb-hand .fb-pdf-text,.fb-stage.fb-panning .fb-pdf-text{pointer-events:none;user-select:none}\n.fb-tools .fb-select-button[aria-pressed=true]{background:var(--fb-accent);color:#fff;border-color:var(--fb-accent)}\n.fb-pdf-transcript{width:100%;height:100%;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;padding:6%;font-size:var(--fb-font-size,20px);line-height:1.55;color:var(--fb-ink);background:var(--fb-paper);margin:0}\n.fb-stage:not(.fb-hand):not(.fb-panning) .fb-pdf-transcript{user-select:text!important;-webkit-user-select:text!important;cursor:text}\n.fb-page.fb-pdf-transcript-open .fb-body.fb-picture{align-items:stretch;justify-content:flex-start}\n.fb-turn-scene .fb-pdf-text{display:none!important}\n";

export const speechCSS="\n.fb-tts{padding:10px 14px;background:var(--fb-ui);border-top:1px solid var(--fb-rule);display:flex;flex-wrap:wrap;align-items:center;gap:7px;flex:0 0 auto;font-size:13px;max-height:28vh;overflow:auto}\n.fb-tts label{display:flex;align-items:center;gap:5px;flex-wrap:wrap}\n.fb-tts select{max-width:min(280px,75vw);padding:7px;background:var(--fb-ui);border:1px solid var(--fb-rule);border-radius:8px;min-width:0}\n.fb-tts input[type=range]{width:85px;accent-color:var(--fb-accent)}\n.fb-tts-status{flex:1 0 100%;line-height:1.4;color:var(--fb-text);opacity:.85;overflow-wrap:anywhere}\n.fb-tts-toggle[aria-expanded=true]{background:var(--fb-accent);color:#fff;border-color:var(--fb-accent)}\n.fb-page.fb-speaking{outline:2px solid var(--fb-accent);outline-offset:-2px}\n .fb-tts button:disabled{opacity:.45}.fb-tools .fb-tts-stop{color:#b42318;border-color:#b42318;font-weight:700}.fb-tools .fb-tts-stop:not(:disabled):hover{background:#b42318;color:white}.fb-tools .fb-tts-stop:disabled{color:var(--fb-text);border-color:var(--fb-rule);opacity:.55}\n@media(max-width:540px){.fb-tts{padding:8px;gap:5px;max-height:32vh}}\n";

export const cleanPageCSS="\n/* Clean source pages: generated labels are optional; reader actions stay off paper. */\n.fb-page-header{flex:0 0 auto;padding:7px 10px 4px;font-size:12px;font-weight:600;line-height:1.3;overflow-wrap:anywhere;color:var(--fb-ink)}\n.fb-page-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;align-items:center;background:var(--fb-ui);border-top:1px solid var(--fb-rule);padding:6px 10px;flex:0 0 auto}\n.fb-page-action-group{display:flex;align-items:center;gap:5px;flex-wrap:wrap}\n.fb-page-action-group>span{font-size:12px;color:var(--fb-text);opacity:.8}\n.fb-page-action-group button{font-size:12px;min-height:30px;padding:5px 8px}\n.fb-page-actions:empty{display:none}\n.fb-page .fb-footer:empty{display:none}\n.fb-page.fb-speaking{outline:2px solid var(--fb-accent);outline-offset:-2px}\n";

export const navigationCSS="\n/* Full-size reading and mouse-driven page-edge grabbing. */\n.fb-reader .fb-stage{min-width:0;max-width:none}\n.fb-stage.fb-edge-dragging,.fb-stage.fb-edge-dragging *{cursor:grabbing!important;user-select:none!important;-webkit-user-select:none!important}\n.fb-stage.fb-edge-dragging{touch-action:none}\n.fb-reader:fullscreen,.fb-reader.fb-fullscreen-fallback{box-sizing:border-box!important;min-width:0!important;min-height:0!important;max-width:none!important;max-height:none!important;overflow:hidden!important}\n.fb-reader:fullscreen .fb-stage,.fb-reader.fb-fullscreen-fallback .fb-stage{flex:1 1 0%!important;max-height:none!important;max-width:none!important;width:100%!important;min-height:0!important;padding:8px 12px 16px!important;display:block!important;overflow:auto!important}\n.fb-reader:fullscreen .fb-top,.fb-reader.fb-fullscreen-fallback .fb-top{padding:6px 10px;gap:5px}\n.fb-reader:fullscreen .fb-bottom,.fb-reader.fb-fullscreen-fallback .fb-bottom{padding:5px 8px;gap:4px}\n.fb-reader:fullscreen .fb-tools,.fb-reader.fb-fullscreen-fallback .fb-tools{gap:4px}\n.fb-reader:fullscreen .fb-tools button,.fb-reader.fb-fullscreen-fallback .fb-tools button{min-height:29px;padding:5px 8px;font-size:12px}\n.fb-reader:fullscreen .fb-page-actions,.fb-reader.fb-fullscreen-fallback .fb-page-actions{padding:3px 8px;gap:4px 12px}\n.fb-reader:fullscreen .fb-page-actions button,.fb-reader.fb-fullscreen-fallback .fb-page-actions button{min-height:24px;padding:3px 6px}\n.fb-reader:fullscreen .fb-title,.fb-reader.fb-fullscreen-fallback .fb-title{font-size:14px}\n.fb-reader:fullscreen .fb-sub,.fb-reader.fb-fullscreen-fallback .fb-sub{display:none}\n.fb-reader:fullscreen .fb-tts,.fb-reader.fb-fullscreen-fallback .fb-tts{max-height:22vh;padding:5px 8px;gap:4px}\n.fb-reader:fullscreen .fb-book,.fb-reader.fb-fullscreen-fallback .fb-book{max-width:none!important;flex:none}\n.fb-reader:fullscreen .fb-stage.fb-fit-width .fb-book,.fb-reader.fb-fullscreen-fallback .fb-stage.fb-fit-width .fb-book{margin-top:0!important}\n/* Native element fullscreen: reserve both edge gutters and keep the moving fold inside a stable scrollport. */\n.fb-reader:fullscreen .fb-stage,.fb-reader.fb-fullscreen-fallback .fb-stage{box-sizing:border-box!important;scrollbar-gutter:stable both-edges;overscroll-behavior:contain;padding-left:clamp(16px,2vw,28px)!important;padding-right:clamp(16px,2vw,28px)!important}\n.fb-reader:fullscreen .fb-stage.fb-full-fit,.fb-reader.fb-fullscreen-fallback .fb-stage.fb-full-fit{overflow-x:hidden!important}\n.fb-reader:fullscreen .fb-turn-scene,.fb-reader.fb-fullscreen-fallback .fb-turn-scene{overflow:hidden;overflow:clip;overflow-clip-margin:0}\n.fb-reader .fb-edge-rail{display:none}\n.fb-reader:fullscreen .fb-stage.fb-hand .fb-edge-rail,.fb-reader.fb-fullscreen-fallback .fb-stage.fb-hand .fb-edge-rail{display:block;position:absolute;top:0;bottom:0;width:clamp(18px,4%,36px);z-index:3;cursor:grab;touch-action:none;background:transparent;user-select:none;-webkit-user-select:none}\n.fb-edge-rail[data-side=left]{left:0}.fb-edge-rail[data-side=right]{right:0}\n.fb-turning .fb-edge-rail{pointer-events:none}\n.fb-reader:fullscreen .fb-stage.fb-full-fit.fb-fit-width,.fb-reader.fb-fullscreen-fallback .fb-stage.fb-full-fit.fb-fit-width{overflow-x:hidden!important;overflow-y:scroll!important;contain:layout paint}\n.fb-reader .fb-turn-viewport{position:fixed;z-index:50;overflow:hidden;overflow:clip;contain:strict;isolation:isolate;pointer-events:none;user-select:none}\n.fb-reader .fb-turn-viewport>.fb-turn-scene{position:absolute;inset:auto;overflow:hidden;overflow:clip;overflow-clip-margin:0;contain:strict}\n";

export const wordSpeechCSS="\n.fb-bottom .fb-tts-stop{color:#b42318;border-color:#b42318;font-weight:700}\n.fb-bottom .fb-tts-stop:not(:disabled):hover{background:#b42318;color:white}\n.fb-bottom .fb-tts-stop:disabled{color:var(--fb-text);border-color:var(--fb-rule);opacity:.55}\n.fb-word{display:inline;white-space:inherit;border-radius:2px}\n.fb-pdf-text .fb-word{position:static!important;display:inline!important;font:inherit!important;white-space:inherit;transform:none!important;letter-spacing:inherit;word-spacing:inherit;line-height:inherit}\n.fb-stage.fb-reading .fb-pdf-text{pointer-events:auto!important;user-select:none}\n.fb-stage.fb-reading .fb-word{cursor:pointer!important}\n.fb-stage .fb-word.fb-word-active{background:#ffe66b;color:inherit;box-shadow:0 0 0 1px #e5a600;border-radius:2px}\n.fb-stage .fb-pdf-text .fb-word.fb-word-active{background:rgba(255,210,0,.48)!important;color:transparent!important;box-shadow:0 0 0 1px rgba(222,151,0,.9)}\n.fb-stage.fb-reading .fb-page.fb-speaking{outline:1px solid var(--fb-accent)}\n.fb-tts .fb-tts-sync{font-size:12px;max-width:min(240px,75vw)}\n\n.fb-reader .fb-corner.fb-corner-top{top:0;bottom:auto}.fb-reader .fb-corner.fb-corner-top.fb-corner-right{transform:scaleY(-1)}.fb-reader .fb-corner.fb-corner-top.fb-corner-left{transform:scale(-1,-1)}\n";

export function mountReader(host,book,initialIndex=0,onInspectEnd=()=>{}){
 const s=book.settings||{},pages=Array.isArray(book.pages)?book.pages:[],assets=book.assets||{},hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v||'')?v:d,clamp=(n,a,b,d)=>Number.isFinite(+n)?Math.max(a,Math.min(b,+n)):d;
 const root=document.createElement('section');root.className='fb-reader';root.tabIndex=0;root.setAttribute('aria-label','Interactive flipbook reader');root.style.setProperty('--fb-accent',hex(s.accent,'#5741df'));root.style.setProperty('--fb-paper',hex(s.paper,'#ffffff'));root.style.setProperty('--fb-ink',hex(s.ink,'#242333'));root.style.setProperty('--fb-ratio',clamp(s.shape,.45,2.4,.707));if(s.theme==='dark'){root.style.setProperty('--fb-bg','#151624');root.style.setProperty('--fb-ui','#202134');root.style.setProperty('--fb-text','#f0efff');root.style.setProperty('--fb-rule','#393b50');}host.replaceChildren(root);
 const el=(p,t,text,cls)=>{const e=document.createElement(t);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;p.append(e);return e;},button=(p,t,fn,label)=>{const b=el(p,'button',t);b.type='button';b.onclick=fn;if(label)b.setAttribute('aria-label',label);return b;};
 let index=initialIndex,zoom=1,textScale=clamp(s.textScale,0.85,2.5,1.15),panel='',timer=null,audioCtx=null,dead=false,showingDouble=false,thumbOffset=0,query='',resizeFrame=0,turn=null,fullFallback=false,savedOverflow='',savedBodyOverflow='',savedScroll=0,viewMode=s.spread||'double',fitWidth=false,soundEnabled=s.sound!==false,turnAudio=null,handMode=true,pan=null,fullscreenFitSaved=null,fullscreenZoomSaved=null,fullModeActive=false,resizeDeferred=false,fullscreenLayoutToken=0;
 const rtl=s.direction==='rtl',top=el(root,'div',undefined,'fb-top'),heading=el(top,'div');el(heading,'div',s.title||'Flipbook','fb-title');if(s.author)el(heading,'div',s.author,'fb-sub');const tools=el(top,'div',undefined,'fb-tools');const stage=el(root,'div',undefined,'fb-stage'),spread=el(stage,'div',undefined,'fb-book'),bottom=el(root,'div',undefined,'fb-bottom'),side=el(root,'div',undefined,'fb-side');side.hidden=true;const pageActions=el(root,'div',undefined,'fb-page-actions');root.insertBefore(pageActions,side);pageActions.hidden=true;pageActions.setAttribute('aria-label','Actions for visible pages');stage.tabIndex=0;stage.setAttribute('aria-label','Drag a corner or edge to turn. Drag inside a fitted page to turn, or pan when zoomed in.');
 const asset=id=>assets[id],url=id=>asset(id)?.url||'',download=(id)=>{const a=asset(id);if(!a?.url)return;const link=document.createElement('a');link.href=a.url;link.download=a.name||'attachment';link.rel='noopener';document.body.append(link);link.click();link.remove();};
 function accessibleText(p){return [p.title,p.source,p.text,p.search,...(p.rows||[]).map(r=>r.join(' '))].filter(Boolean).join(' ');}
 const buttonContents=button(tools,'Contents',()=>togglePanel('contents')),buttonThumbs=button(tools,'Thumbnails',()=>togglePanel('thumbs')),buttonSearch=button(tools,'Search',()=>togglePanel('search'));button(tools,'−',()=>setZoom(zoom-.25),'Zoom out');const zoomLabel=button(tools,'100%',()=>setZoom(1),'Reset zoom');button(tools,'+',()=>setZoom(zoom+.25),'Zoom in');const handButton=button(tools,'Hand tool',()=>setHandMode(!handMode),'Hand tool: turn pages or pan when zoomed in');handButton.classList.add('fb-hand-button');handButton.setAttribute('aria-pressed','true');handButton.title='Drag inward to turn a page. Zoom in to pan, or choose Select text to copy words.';const handIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');handIcon.setAttribute('viewBox','0 0 24 24');handIcon.setAttribute('aria-hidden','true');const handPath=document.createElementNS('http://www.w3.org/2000/svg','path');handPath.setAttribute('d','M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-3a1.5 1.5 0 0 1 3 0v5c0 4.5-2.5 7-7 7h-1c-3 0-4.5-1.5-6-3.5L3.5 14a1.7 1.7 0 0 1 2.6-2.1L8 14');handIcon.append(handPath);handButton.prepend(handIcon);const handLabel=document.createElement('span');handLabel.textContent='Hand tool';handButton.replaceChildren(handIcon,handLabel);const selectButton=button(tools,'Select text',()=>setHandMode(false),'Select and copy text');selectButton.classList.add('fb-select-button');selectButton.setAttribute('aria-pressed','false');stage.classList.add('fb-hand');selectButton.title='Select text with the mouse, then copy with Ctrl+C or Cmd+C.';const textMinus=button(tools,'A−',()=>setTextScale(textScale-.15),'Decrease reading text size'),textPlus=button(tools,'A+',()=>setTextScale(textScale+.15),'Increase reading text size');const layoutButton=button(tools,'Single / spread',()=>{viewMode=two()?'single':'double';paint();},'Switch between single page and two-page spread');const fitButton=button(tools,'Fit width',()=>{fitWidth=!fitWidth;fitButton.textContent=fitWidth?'Fit page':'Fit width';zoom=1;zoomLabel.textContent='100%';paint();},'Switch between fitting the page and the available width');const soundButton=button(tools,soundEnabled?'Sound on':'Sound off',()=>{soundEnabled=!soundEnabled;soundButton.textContent=soundEnabled?'Sound on':'Sound off';soundButton.setAttribute('aria-pressed',String(soundEnabled));soundButton.classList.toggle('fb-sound-muted',!soundEnabled);if(!soundEnabled&&turnAudio)turnAudio.pause();else if(soundEnabled){if(turnAudio?.error){turnAudio.pause();turnAudio=null;}playPaper();}},'Toggle recorded page-turn sound');soundButton.setAttribute('aria-pressed',String(soundEnabled));const fullButton=button(tools,'Fullscreen',()=>toggleFullscreen(),'Enter fullscreen');const ttsButton=button(tools,'Read aloud',()=>toggleSpeechPanel(),'Open read-aloud controls');ttsButton.classList.add('fb-tts-toggle');ttsButton.setAttribute('aria-expanded','false');const ttsStopButton=button(bottom,'■ Stop TTS',()=>stopReading('Narration stopped.'),'Stop text-to-speech immediately');ttsStopButton.classList.add('fb-tts-stop');ttsStopButton.title='Stop narration and cancel automatic page advancement';
 const first=button(bottom,'⏮',()=>go(0,-1),'First page'),prev=button(bottom,'Previous',()=>step(-1),'Previous page'),jump=el(bottom,'input');jump.type='number';jump.min=1;jump.max=Math.max(1,pages.length);jump.setAttribute('aria-label','Go to page');jump.onchange=()=>go((Number(jump.value)||1)-1);const total=el(bottom,'span','/ '+pages.length);const next=button(bottom,'Next',()=>step(1),'Next page'),last=button(bottom,'⏭',()=>go(pages.length-1,1),'Last page'),play=button(bottom,'Auto-play',()=>togglePlay(),'Toggle auto-play');const slider=el(bottom,'input');slider.type='range';slider.min=1;slider.max=Math.max(1,pages.length);slider.value=1;slider.setAttribute('aria-label','Page position');slider.oninput=()=>go(Number(slider.value)-1);bottom.append(ttsStopButton);const live=el(bottom,'span',undefined,'fb-sr');live.setAttribute('aria-live','polite');
 function isFull(){return document.fullscreenElement===root||document.webkitFullscreenElement===root||fullFallback;} function two(){return viewMode==='double'||viewMode==='auto'&&root.clientWidth>=700;}
 function normalize(i){i=Math.max(0,Math.min(pages.length-1,Math.trunc(i)||0));if(two())return 2*Math.floor(i/2);return i;}
 function width(){const ratio=clamp(s.shape,.45,2.4,.707),n=showingDouble?2:1,cs=getComputedStyle(stage),paddingX=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0),paddingY=(parseFloat(cs.paddingTop)||0)+(parseFloat(cs.paddingBottom)||0),available=Math.max(120,stage.clientWidth-paddingX-2),height=isFull()?Math.max(150,stage.clientHeight-paddingY-2):Math.max(720,Math.min(1120,window.innerHeight*1.03));return pageWidth(available,height,ratio,n,fitWidth,zoom);} function pageWidth(available,height,ratio,n,fill,scale){return Math.max(100,Math.floor((fill?available/n:Math.min(available/n,height*ratio))*scale));}
 // Display-only, device-pixel resampling for small facing pages. Keep the original image as a fallback.
 function sharpenSpreadInk(ctx,w,h){const data=ctx.getImageData(0,0,w,h),d=data.data,n=w*h;let light=0,dark=0,color=0,count=0;for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=7){const i=(y*w+x)*4,hi=Math.max(d[i],d[i+1],d[i+2]),lo=Math.min(d[i],d[i+1],d[i+2]);count++;if(lo>=190&&hi>=215)light++;if(hi<170&&hi-lo<30)dark++;if(hi-lo>40)color++;}if(!count||light/count<.62||dark/count<.002||color/count>.05)return false;const luma=new Uint8Array(n);for(let j=0,i=0;j<n;j++,i+=4)luma[j]=(d[i]+2*d[i+1]+d[i+2])>>2;let changed=false;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const j=y*w+x,i=j*4,v=luma[j];if(v<8||v>231)continue;const r=d[i],g=d[i+1],b=d[i+2];if(Math.max(r,g,b)-Math.min(r,g,b)>24)continue;const avg=(luma[j-1]+luma[j+1]+luma[j-w]+luma[j+w])*.25,delta=Math.min(18,Math.max(0,Math.round((avg-v-4)*.32)));if(delta){d[i]=Math.max(0,r-delta);d[i+1]=Math.max(0,g-delta);d[i+2]=Math.max(0,b-delta);changed=true;}}if(changed)ctx.putImageData(data,0,0);return changed;}
 function queueSpreadImage(sheet,im,fullSrc){if(dead||!showingDouble||sheet.parentNode!==spread||sheet._spreadFrame)return;sheet._spreadFrame=requestAnimationFrame(()=>{sheet._spreadFrame=0;if(dead||!showingDouble||sheet.parentNode!==spread||turn||!im.complete||!im.naturalWidth||im.getAttribute('src')!==fullSrc)return;const parent=im.parentElement,box=im.getBoundingClientRect(),host=parent.getBoundingClientRect();if(!box.width||!box.height)return;const fill=parent.classList.contains('fb-pdf-surface'),k=Math.min(box.width/im.naturalWidth,box.height/im.naturalHeight),cw=fill?box.width:im.naturalWidth*k,ch=fill?box.height:im.naturalHeight*k,left=box.left-host.left+(box.width-cw)/2,top=box.top-host.top+(box.height-ch)/2;const scale=Math.min(window.devicePixelRatio||1,Math.sqrt(4000000/(cw*ch))),w=Math.max(1,Math.round(cw*scale)),h=Math.max(1,Math.round(ch*scale)),key=[w,h,cw,ch,left,top].join('|');if(sheet._spreadKey===key&&sheet._spreadCanvas?.isConnected)return;let c=sheet._spreadCanvas;try{if(!c){c=document.createElement('canvas');c.className='fb-spread-raster';c.setAttribute('aria-hidden','true');}c.width=w;c.height=h;const ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});if(!ctx)throw Error('Canvas unavailable');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h);sharpenSpreadInk(ctx,w,h);Object.assign(c.style,{left:left+'px',top:top+'px',width:cw+'px',height:ch+'px'});if(!c.isConnected)parent.append(c);sheet._spreadCanvas=c;sheet._spreadKey=key;}catch{c?.remove();sheet._spreadCanvas=null;sheet._spreadKey='';}});}
 function refreshSpreadImages(){if(showingDouble)for(const sheet of spread.querySelectorAll(':scope > .fb-page'))sheet._queueSpreadImage?.();}
 function makePage(p,i,cls,parent=spread,pw=width(),moving=false){const sheet=el(parent,'article',undefined,'fb-page '+cls);if(p)sheet.dataset.page=String(i);sheet.style.width=pw+'px';sheet.style.setProperty('--fb-font-size',Math.max(18,Math.min(30,pw*.040))*textScale+'px');sheet.style.setProperty('--fb-heading-size',Math.max(23,Math.min(40,pw*.050))*textScale+'px');sheet.style.setProperty('--fb-table-size',Math.max(14,Math.min(25,pw*.028))*textScale+'px');sheet.style.setProperty('--fb-cover-size',Math.max(30,pw*.073)*textScale+'px');if(!p){sheet.classList.add('fb-blank');sheet.setAttribute('aria-hidden','true');return sheet;}sheet.setAttribute('aria-label','Page '+(i+1)+': '+(p.title||''));if(s.headers===true&&p.kind!=='cover'&&p.kind!=='blank'&&p.title)el(sheet,'div',p.title,'fb-page-header');const body=el(sheet,'div',undefined,'fb-body');
 if(p.kind==='cover'){body.classList.add('fb-cover');if(url(p.asset)){const im=el(body,'img');im.src=url(p.asset);im.alt='Cover image';}el(body,'h2',s.title||p.title||'Flipbook','fb-heading');if(s.author)el(body,'p',s.author,'fb-author');}
 else if(p.kind==='image'&&url(p.asset)){body.classList.add('fb-picture');const fullSrc=url(p.asset),motionSrc=moving?url(p.turnAsset)||fullSrc:fullSrc;function setPageImage(im){im.decoding='async';sheet._queueSpreadImage=()=>queueSpreadImage(sheet,im,fullSrc);im.addEventListener('load',sheet._queueSpreadImage);im.src=motionSrc;if(motionSrc!==fullSrc){sheet._restoreTurnImage=()=>{im.src=fullSrc;sheet._queueSpreadImage();};im.addEventListener('error',()=>{if(im.getAttribute('src')===motionSrc)im.src=fullSrc;},{once:true});}}if(Array.isArray(p.textRuns)&&p.textRuns.length&&p.w>0&&p.h>0){const surface=el(body,'div',undefined,'fb-pdf-surface'),im=el(surface,'img');setPageImage(im);im.alt=p.title||'Book page';im.draggable=false;const layer=el(surface,'div',undefined,'fb-pdf-text');layer.setAttribute('aria-label','Selectable PDF text');sheet._pdfLayout=()=>layoutPDFText(surface,layer,body,p,i);}else{const im=el(body,'img');setPageImage(im);im.alt=p.title||'Book page';im.draggable=false;}}
 else if(p.kind==='table'){const table=el(body,'table',undefined,'fb-table');if(s.headers===true){const head=el(el(table,'thead'),'tr');el(head,'th','#');const cols=Math.max(0,...(p.rows||[]).map(r=>r.length));for(let j=0;j<cols;j++)el(head,'th','C'+((p.colStart||1)+j));}const tb=el(table,'tbody');(p.rows||[]).forEach((r,k)=>{const tr=el(tb,'tr');if(s.headers===true)el(tr,'th',String((p.rowStart||1)+k));r.forEach(v=>el(tr,'td',String(v)));});}
 else if((p.kind==='audio'||p.kind==='video')&&url(p.asset)){const m=el(body,p.kind,undefined,p.kind==='audio'?'fb-audio':'fb-media');m.controls=true;m.preload='metadata';m.playsInline=true;m.src=url(p.asset);m.addEventListener('error',()=>{if(!body.querySelector('.fb-media-error'))el(body,'p','The browser could not play this media. Download the original instead.','fb-media-error fb-info');});if(p.text)el(body,'p',p.text,'fb-info');}
 else{if(p.kind!=='blank'){const para=el(body,'p',undefined,'fb-text');appendWordNodes(para,String(p.text||''),0,i);}}
 if(s.numbers===true&&p.kind!=='cover'){const footer=el(sheet,'div',undefined,'fb-footer');el(footer,'span',String(i+1),'fb-page-num');}if(sheet._pdfLayout)sheet._pdfLayout();return sheet;
 }

 // Match the exact letterboxed image rectangle. The page image stays sharp;
 // transparent native HTML text is positioned over it for browser selection.
 let textMeasure=null;
 function layoutPDFText(surface,layer,body,p,pageIndex){const bw=body.clientWidth,bh=body.clientHeight;if(!(bw>0&&bh>0&&p.w>0&&p.h>0))return;const k=Math.min(bw/p.w,bh/p.h),w=p.w*k,h=p.h*k;surface.style.width=w+'px';surface.style.height=h+'px';layer.replaceChildren();if(!textMeasure)textMeasure=document.createElement('canvas').getContext('2d');const frag=document.createDocumentFragment(),model=pageSpeechModel(p);for(let runIndex=0;runIndex<p.textRuns.length;runIndex++){const r=p.textRuns[runIndex];if(typeof r.str!=='string'||![r.x,r.y,r.size,r.width,r.angle].every(Number.isFinite)||r.size<=0)continue;if(r.str){const span=document.createElement('span'),size=r.size*k,family=['serif','sans-serif','monospace'].includes(r.font)?r.font:'serif';appendWordNodes(span,r.str,model.offsets[runIndex]??0,pageIndex);span.dir=r.dir==='rtl'?'rtl':'ltr';span.style.left=r.x*k+'px';span.style.top=r.y*k+'px';span.style.fontSize=size+'px';span.style.fontFamily=family;textMeasure.font=size+'px '+family;const actual=textMeasure.measureText(r.str).width,sx=r.width>0&&actual>0?Math.max(.05,Math.min(20,r.width*k/actual)):1;span.style.transform='rotate('+r.angle+'rad) scaleX('+sx+')';frag.append(span);}if(r.eol){const br=document.createElement('br');br.setAttribute('role','presentation');frag.append(br);}}layer.append(frag);}
 function toggleTranscript(sheet,body,p,control){const existing=body.querySelector('.fb-pdf-transcript');if(existing){existing.remove();for(const node of body.children)node.hidden=false;sheet.classList.remove('fb-pdf-transcript-open');control.textContent='Read text';control.setAttribute('aria-pressed','false');if(sheet._pdfLayout)sheet._pdfLayout();return;}setHandMode(false);for(const node of body.children)node.hidden=true;const text=el(body,'div',undefined,'fb-pdf-transcript');appendWordNodes(text,speakableText(p),0,Number(sheet.dataset.page));text.tabIndex=0;text.setAttribute('aria-label','Extracted text. Select and copy using your browser.');sheet.classList.add('fb-pdf-transcript-open');control.textContent='Page image';control.setAttribute('aria-pressed','true');text.focus({preventScroll:true});}

 // Keep every optional control outside the document surface.
 function renderPageActions(group){pageActions.replaceChildren();for(let pos=0;pos<group.length;pos++){const i=group[pos],p=i===null?null:pages[i];if(!p)continue;const sheet=spread.querySelector(':scope > .fb-page[data-page="'+i+'"]'),body=sheet?.querySelector('.fb-body');if(!body)continue;const att=p.attachment||(s.originals?p.original:null),transcript=p.kind==='image'&&speakableText(p),canRead=!!speakableText(p);if(!(att&&url(att))&&!transcript&&!canRead)continue;const row=el(pageActions,'div',undefined,'fb-page-action-group');el(row,'span',group.length===2?(pos===0?'Left page':'Right page'):'Current page');if(att&&url(att))button(row,'Download original',()=>download(att),'Download '+(asset(att)?.name||'original file'));if(transcript){const show=button(row,'Read text',()=>toggleTranscript(sheet,body,p,show),'Show selectable extracted page text');show.setAttribute('aria-pressed','false');}if(canRead)button(row,'Listen from here',()=>startReading('book',i),'Read this page and continue through the book');}pageActions.hidden=!pageActions.childElementCount;}
 function paint(){
  if(dead)return;
  endPan();finishTurn();
  showingDouble=two();
  stage.classList.toggle('fb-fit-width',fitWidth);
  stage.classList.toggle('fb-full-fit',isFull()&&zoom<=1);
  layoutButton.textContent=showingDouble?'Single page':'Two-page spread';
  layoutButton.setAttribute('aria-pressed',String(showingDouble));
  index=normalize(index);
  for(const m of spread.querySelectorAll('audio,video'))m.pause();
  spread.replaceChildren();
  if(!pages.length){
   pageActions.replaceChildren();pageActions.hidden=true;
   el(spread,'p','No pages to display.');return;
  }
  const group=pageGroup(index),ratio=clamp(s.shape,.45,2.4,.707);
  // Account for a vertical scrollbar before measuring either page.
  // Both sides must use exactly the same width, including after zoom.
  spread.style.marginTop='0';
  spread.style.height=width()/ratio+'px';
  const w=width(),wide=w*group.length>stage.clientWidth;
  spread.style.width=w*group.length+'px';
  spread.style.marginLeft=spread.style.marginRight=wide?'0':'auto';
  if(isFull()&&!fitWidth)spread.style.marginTop=Math.max(0,(stage.clientHeight-w/ratio-28)/2)+'px';
  group.forEach((i,j)=>makePage(i===null?null:pages[i],i,pageClass(j),spread,w));
  spread.style.height='';
  syncPages(group);
 }
 function syncPages(group){
  stage.classList.toggle('fb-turnable',zoom<=1&&(isFull()&&fitWidth||stage.scrollWidth<=stage.clientWidth+2));
  jump.value=index+1;slider.value=index+1;
  const lastIndex=showingDouble?Math.min(index+1,pages.length-1):index;
  total.textContent='/ '+pages.length;
  live.textContent='Showing page '+(index+1)+(lastIndex!==index?' to '+(lastIndex+1):'')+' of '+pages.length;
  first.disabled=prev.disabled=index===0;
  next.disabled=last.disabled=lastIndex>=pages.length-1;
  if(next.disabled&&timer)stopPlay();
  if(panel==='contents'||panel==='thumbs')renderSide();
  addCorners();renderPageActions(group);markSpeakingPage();restoreWordHighlight();refreshSpreadImages();
 }

 // Page space always runs from the spine (0) to the outside edge (w).
 // The crease is x = b + k*y. Clip the exposed sheet on one side of
 // this line and reflect its neighbour across it to form the reverse.
 // Both faces use the same boundary, including during diagonal pulls.
 function foldGeometry(w,h,p,sign,hinge,grabY,slope,curl,lift){
  const arch=Math.sin(Math.PI*p), k=Math.max(-.96,Math.min(.96,slope))*(1-p*p);
  const scale=1-arch*(.045+.22*curl);
  const a=(1+scale)/(1+k*k);
  const near=k>=0?grabY:1-grabY;
  // Ease an interior pinch into the outer edge. Keep both ends of
  // the spine fixed and reach the exact flat rectangle at either end.
  const space=w*(1-p);
  const extra=w*p*(2/a-1)+Math.abs(k)*h*near*Math.min(1,p*6);
  const depth=w*p+space*extra/Math.max(.0001,space+extra);
  const b=w-depth-Math.min(0,k*h);
  const x0=sign>0?w:0;
  // A steep fold can carry the far tip beyond the book. Foreshorten
  // that end in perspective instead of cutting the tip off. Projective
  // corrections are proportional to distance from the crease, so every
  // point on the crease stays fixed on both faces.
  const span=Math.max(0,depth-Math.abs(k)*h),rise=Math.abs(k)*a;
  const lip=8*Math.tanh(span*rise/8);
  const projection=span>0?Math.min((rise-lip/span)/(h+lip),.8/Math.max(1,b,b+k*h)):0;
  const pitch=Math.sign(k)*(span>0?Math.min(rise,lip/span+projection*(h+lip)):rise);
  const px=hinge+sign*(w-a*depth),py=k<0?h:0;
  const qx=-sign*projection,qy=-k*projection,qt=(x0-b)*projection;
  const matrix=[
   a-1+px*qx,-sign*pitch+py*qx,0,qx,
   sign*k*a+px*qy,1-k*pitch+py*qy,0,qy,
   0,0,1,0,
   hinge+sign*(x0-a*(x0-b))+px*qt,pitch*(x0-b)+py*qt,0,1+qt
  ];
  // Signed distances in CSS gradient coordinates are measured from
  // the nearest corner of the page along the gradient axis.
  const radius=Math.min(w*.32,162)*(.16+.84*curl)*Math.sqrt(Math.max(0,arch));
  const height=Math.min(w,h,650)*(.016+.08*lift)*arch;
  return {matrix,k,b,depth,radius,height,arch};
 }

 const unit=n=>Math.max(0,Math.min(1,n));
 function paperSettings(){
  return {curl:clamp(s.turnCurl,0,100,60)/100,lift:clamp(s.turnLift,0,100,55)/100,
          shadow:clamp(s.turnShadow,0,100,55)/100,sheen:clamp(s.turnSheen,0,100,32)/100};
 }
 function pathHeight(target){
  const path=s.turnPath, number=Math.max(index,target)/(showingDouble?2:1);
  if(path==='top')return .025;
  if(path==='middle')return .5;
  if(path==='bottom')return .975;
  if(path==='alternate')return number%2 ? .94 : .06;
  return [.83,.91,.16,.68,.94,.26,.79][number%7];
 }
 function naturalSlope(v,t){
  const corner=1-2*v.grabY;
  return corner*(.09+.64*Math.exp(-4*t))*(.35+1.15*v.paper.lift)*Math.min(1.15,v.h/v.w);
 }
 function drawTurn(v,t,slope=naturalSlope(v,t)){
  const {w,h,sign,hinge,paper,flap,reveal,shade,gloss,cast}=v;
  v.progress=t;v.slope=slope;
  const {matrix,k,b,depth,radius,height,arch}=foldGeometry(w,h,t,sign,hinge,v.grabY,slope,paper.curl,paper.lift);
  const far=Math.max(w,b,b+k*h)+1;
  function mask(direction){
   const x=n=>(direction>0?n:w-n)+'px';
   return 'polygon('+x(b)+' 0,'+x(far)+' 0,'+x(far)+' 100%,'+x(b+k*h)+' 100%)';
  }
  reveal.style.clipPath=mask(sign);
  const reverseMask=mask(-sign);
  flap.style.clipPath=reverseMask;
  flap.style.transform='matrix3d('+matrix.join(',')+')';
  // Blur a solid silhouette only, never a copy of the page contents.
  cast.firstChild.style.clipPath=reverseMask;
  cast.style.transform='translate('+-sign*height*.48+'px,'+height*.32+'px) '+flap.style.transform;
  cast.style.filter='blur('+(1+height*.55)+'px)';
  cast.style.opacity=paper.shadow*(.64*arch+.18*Math.sqrt(arch));

  // The contact shadow and the curved band of reflected light share
  // the crease normal. They rotate with the paper, independent of RTL.
  const angle=Math.atan2(sign,k)*180/Math.PI;
  const offset=(w+Math.abs(k)*h-depth)/Math.hypot(1,k);
  const stop=(colour,amount)=>colour+' '+(offset+amount*radius)+'px';
  const fade=Math.min(1,arch*6);
  shade.style.background='linear-gradient('+angle+'deg,'+[
   stop('rgba(14,10,7,.74)',0),stop('rgba(19,14,10,.29)',.25),stop('transparent',1.04)
  ].join(',')+')';
  shade.style.opacity=paper.shadow*fade;
  gloss.style.background='linear-gradient('+-angle+'deg,'+[
   stop('rgba(25,18,12,.48)',0),stop('rgba(255,255,255,.7)',.018),
   stop('rgba(255,255,255,'+(.06+.52*paper.sheen)+')',.15),
   stop('rgba(255,255,255,0)',.38),stop('rgba(28,20,15,'+(.07+.19*paper.shadow)+')',.82),
   stop('rgba(28,20,15,0)',1.96)
  ].join(',')+')';
  gloss.style.opacity=fade;
 }

 function pageGroup(i){
  if(!showingDouble)return [i];
  const other=i+1<pages.length?i+1:null;
  return rtl?[other,i]:[i,other];
 }
 function pageClass(j){return !showingDouble?'fb-single':j===0?'fb-left':'fb-right';}
 function motionOff(){
  return clamp(s.duration,0,1600,700)===0||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 }
 function positionTurnViewport(viewport,scene){const a=stage.getBoundingClientRect(),b=spread.getBoundingClientRect(),left=a.left+stage.clientLeft,top=a.top+stage.clientTop;Object.assign(viewport.style,{left:left+'px',top:top+'px',width:stage.clientWidth+'px',height:stage.clientHeight+'px'});Object.assign(scene.style,{left:b.left-left+'px',top:b.top-top+'px',width:b.width+'px',height:b.height+'px'});}
 function followTurnScroll(){if(turn?.viewport)positionTurnViewport(turn.viewport,turn.scene);}
 function beginTurn(target,dir,grabY=pathHeight(target)){
  if(!pages.length||target===index||motionOff())return false;
  try{
  const sign=(dir>0)!==rtl?1:-1,side=showingDouble&&sign>0?1:0;
  const front=spread.children[side];
  if(!front)return false;
  const {width:w,height:h}=front.getBoundingClientRect();
  if(w<30||h<30)return false;
  const hinge=showingDouble?w:sign>0?0:w,group=pageGroup(target);
  // Keep the original DOM (including scroll, selection and playing
  // media) in place until commit. Only build the two incoming pages.
  const detached=isFull()&&fitWidth&&zoom<=1;
  const viewport=detached?el(root,'div',undefined,'fb-turn-viewport'):null;
  const scene=el(viewport||spread,'div',undefined,'fb-turn-scene');
  if(viewport){viewport.setAttribute('aria-hidden','true');viewport.inert=true;positionTurnViewport(viewport,scene);}
  scene.setAttribute('aria-hidden','true');scene.inert=true;
  const reveal=el(scene,'div',undefined,'fb-reveal');
  const cast=el(scene,'div',undefined,'fb-cast');
  el(cast,'div');
  const flap=el(scene,'div',undefined,'fb-flap');
  reveal.style.left=side*w+'px';
  for(const layer of [reveal,cast,flap])layer.style.width=w+'px';
  const incoming=group.map((i,j)=>makePage(i===null?null:pages[i],i,pageClass(j),j===side?reveal:flap,w,true));
  const shade=el(reveal,'div',undefined,'fb-fold-light'),gloss=el(flap,'div',undefined,'fb-fold-light');
  spread.classList.add('fb-turning');
  turn={scene,viewport,reveal,flap,cast,shade,gloss,incoming,group,target,sign,w,h,hinge,grabY,
        paper:paperSettings(),progress:0,slope:0,raf:0,commit:false};
  drawTurn(turn,0);
  return true;
  }catch(error){if(turn){turn.commit=false;finishTurn();}spread.querySelector(':scope > .fb-turn-scene')?.remove();root.querySelector(':scope > .fb-turn-viewport')?.remove();spread.classList.remove('fb-turning');console.warn('Page-turn animation unavailable; using direct navigation.',error);return false;}
 }
 // The editor can hold the actual fold at a chosen point for tuning.
 // This position is temporary and never enters book settings.
 function inspectTurn(t,options){
  Object.assign(s,options);
  if(pan||turn&&!turn.inspect)return t?'Finish the current turn first.':'';
  if(!t){if(turn)finishTurn();return '';}
  if(motionOff())return 'Enable animation and set a non-zero page-turn speed to inspect the fold.';
  if(!turn){
   const dir=next.disabled?-1:1,target=normalize(index+dir*(showingDouble?2:1));
   if(!beginTurn(target,dir))return 'Add another page or spread to preview a turn.';
   turn.inspect=true;
  }
  turn.grabY=pathHeight(turn.target);turn.paper=paperSettings();
  drawTurn(turn,t);
  return '';
 }
 function finishTurn(){
  if(!turn)return;
  const v=turn;turn=null;
  if(v.inspect)onInspectEnd();
  cancelAnimationFrame(v.raf);
  spread.classList.remove('fb-turning');
  if(v.commit&&!dead){
   for(const m of spread.querySelectorAll(':scope > .fb-page video,:scope > .fb-page audio'))m.pause();
   index=v.target;
   spread.replaceChildren(...v.incoming);for(const sheet of v.incoming){sheet._restoreTurnImage?.();}
   syncPages(v.group);
  }else v.scene.remove();
  v.viewport?.remove();
  refreshSpreadImages();flushDeferredResize();
 }
 function animateTurn(to,velocity=0){
  const v=turn;if(!v)return;
  cancelAnimationFrame(v.raf);
  const from=v.progress,delta=to-from,initial=v.slope-naturalSlope(v,from);
  v.commit=to===1;
  if(Math.abs(delta)<.001||motionOff()){finishTurn();return;}
  const boost=1+Math.min(1.35,Math.abs(velocity)*.58);
  const duration=Math.max(65,clamp(s.duration,0,1600,700)*Math.pow(Math.abs(delta),.72)/boost);
  const speed=Math.max(0,Math.min(2.35,velocity*duration/(2*v.w*delta)));
  let start;
  function frame(now){
   if(dead||turn!==v)return;
   start??=now;
   const u=unit((now-start)/duration);
   // Hermite easing matches the release speed and lands with zero velocity.
   const ease=u*u*(3-2*u)+speed*u*(1-u)*(1-u),t=from+delta*ease;
   try{drawTurn(v,t,naturalSlope(v,t)+initial*(1-ease));}catch(error){console.warn('Page-turn animation interrupted.',error);finishTurn();return;}
   if(u<1)v.raf=requestAnimationFrame(frame);else finishTurn();
  }
  v.raf=requestAnimationFrame(frame);
 }
 function enterFallback(){if(fullFallback)return;savedScroll=window.scrollY;savedOverflow=document.documentElement.style.overflow;savedBodyOverflow=document.body.style.overflow;document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';fullFallback=true;root.classList.add('fb-fullscreen-fallback');fullscreenChanged();}
 function leaveFallback(){if(!fullFallback)return;fullFallback=false;root.classList.remove('fb-fullscreen-fallback');document.documentElement.style.overflow=savedOverflow;document.body.style.overflow=savedBodyOverflow;window.scrollTo(0,savedScroll);fullscreenChanged();}
 function toggleFullscreen(){if(fullFallback){leaveFallback();return;}if(document.fullscreenElement===root){document.exitFullscreen?.().catch(()=>{});return;}if(document.webkitFullscreenElement===root){document.webkitExitFullscreen?.();return;}try{if(root.requestFullscreen){const request=root.requestFullscreen({navigationUI:'hide'});if(request?.catch)request.catch(()=>{if(!dead)enterFallback();});}else if(root.webkitRequestFullscreen){root.webkitRequestFullscreen();}else enterFallback();}catch{enterFallback();}}
 function fullscreenChanged(){if(dead)return;const full=isFull();if(full!==fullModeActive){fullModeActive=full;if(full){fullscreenFitSaved=fitWidth;fullscreenZoomSaved=zoom;fitWidth=fullscreenFitSaved;zoom=1;}else{fitWidth=fullscreenFitSaved??false;zoom=fullscreenZoomSaved??1;fullscreenFitSaved=null;fullscreenZoomSaved=null;}fitButton.textContent=fitWidth?'Fit page':'Fit width';zoomLabel.textContent=Math.round(zoom*100)+'%';stage.scrollTop=0;stage.scrollLeft=0;}fullButton.textContent=full?'Exit fullscreen':'Fullscreen';fullButton.setAttribute('aria-label',full?'Exit fullscreen':'Enter fullscreen');fullButton.title=fullFallback?'Viewport mode: browser does not permit native fullscreen. Press Escape to exit.':full?'Exit native fullscreen':'Enter native fullscreen';finishTurn();const token=++fullscreenLayoutToken;requestAnimationFrame(()=>{if(dead||token!==fullscreenLayoutToken)return;if(pan||turn){resizeDeferred=true;return;}paint();stage.focus({preventScroll:true});});}
 function escapeFullscreen(e){if(e.key==='Escape'&&pan){e.preventDefault();endPan();return;}if(e.key==='Escape'&&fullFallback){e.preventDefault();leaveFallback();}}
 function getPaperAudio(){if(turnAudio)return turnAudio;const src=typeof s.turnSound==='string'&&(/^(data:audio\/|blob:|https:\/\/upload\.wikimedia\.org\/)/i.test(s.turnSound))?s.turnSound:'https://upload.wikimedia.org/wikipedia/commons/6/6b/Turning_a_page.ogg';try{turnAudio=new Audio(src);turnAudio.preload='auto';turnAudio.volume=.78;turnAudio.addEventListener('error',()=>{soundButton.title='Recorded sound could not load. Toggle sound to retry.';});return turnAudio;}catch{return null;}}
 function playPaper(){if(!soundEnabled)return;try{const a=getPaperAudio();if(!a)return;a.pause();a.currentTime=0;const duration=Number.isFinite(a.duration)?a.duration:1.4;const motion=Math.max(.55,clamp(s.duration,0,1600,700)/1000);a.playbackRate=Math.max(.85,Math.min(1.65,duration/(motion+.35)));a.play().catch(()=>{soundButton.title='Page-turn audio unavailable or browser blocked playback. Tap Sound on to retry.';});}catch{}}
 function go(i,dir=0,fromSpeech=false,grabY){
  if(dead)return;
  endPan();
  const n=normalize(i);
  if(turn&&turn.commit&&n===index){animateTurn(0);return;}
  if(turn)finishTurn();
  if(n===index){jump.value=index+1;slider.value=index+1;return;}
  if(!fromSpeech)stopReading('Reading stopped because the page changed.');
  if(!beginTurn(n,dir||Math.sign(n-index),grabY)){index=n;paint();}else animateTurn(1);
  playPaper();
 }
 function step(d,grabY){go((turn?.commit?turn.target:index)+d*(two()?2:1),d,false,grabY);}

  // Route wheel motion by available scroll range rather than focus. In-page text
 // scrolls first; any remaining movement passes to the book viewport.
 function moveScroll(node,dx,dy){if(!node)return {dx,dy,used:false};const x=node.scrollLeft,y=node.scrollTop,maxX=Math.max(0,node.scrollWidth-node.clientWidth),maxY=Math.max(0,node.scrollHeight-node.clientHeight);if(dx&&maxX>0)node.scrollLeft=Math.max(0,Math.min(maxX,x+dx));if(dy&&maxY>0)node.scrollTop=Math.max(0,Math.min(maxY,y+dy));const usedX=node.scrollLeft-x,usedY=node.scrollTop-y;return {dx:dx-usedX,dy:dy-usedY,used:Math.abs(usedX)+Math.abs(usedY)>.01};}
 function scrollChain(nodes,dx,dy){let used=false;for(const node of [...new Set(nodes.filter(Boolean))]){const result=moveScroll(node,dx,dy);dx=result.dx;dy=result.dy;used=used||result.used;}return {dx,dy,used};}
 function bodyAt(target){if(!(target instanceof Element))return null;const body=target.closest('.fb-body');return body&&stage.contains(body)&&!body.closest('.fb-turn-scene')?body:null;}
 function wheelPages(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey)return;let dx=e.deltaX,dy=e.deltaY;const factor=e.deltaMode===1?18:e.deltaMode===2?Math.max(1,stage.clientHeight):1;dx*=factor;dy*=factor;if(e.shiftKey&&Math.abs(dx)<.01){dx=dy;dy=0;}if(!Number.isFinite(dx)||!Number.isFinite(dy))return;const result=scrollChain([bodyAt(e.target),stage],dx,dy);if(result.used)e.preventDefault();}
 function setHandMode(enabled){endPan();handMode=!!enabled;stage.classList.toggle('fb-hand',handMode);handButton.setAttribute('aria-pressed',String(handMode));handButton.title=handMode?'Drag inward to turn a page. Zoom in to pan, or choose Select text to copy words.':'Enable the hand tool to turn pages and pan.';handLabel.textContent='Hand tool';handButton.setAttribute('aria-label','Hand tool: turn pages or pan when zoomed in');selectButton.setAttribute('aria-pressed',String(!handMode));}
 // One pointer owns the gesture. Wait for intent before taking a page
 // away from a tap, text selection, vertical scroll or zoomed pan.
 function edgeAt(e,rect){
  const c=e.target.closest('.fb-corner,.fb-edge-rail');
  const available=dir=>dir<0&&!prev.disabled||dir>0&&!next.disabled?dir:0;
  if(c)return available(Number(c.dataset.dir));
  if(!handMode&&e.target.closest('.fb-page'))return 0;
  const w=rect.width/(showingDouble?2:1);
  const corner=Math.min(e.clientY-rect.top,rect.bottom-e.clientY)<Math.min(90,rect.height*.15);
  const zone=corner?w*.26:Math.max(18,Math.min(64,w*.13));
  // Use the visible paper edges in fit-width fullscreen, not the hidden
  // part of a spread behind the vertical scrollbar or viewport boundary.
  const bounds=stage.getBoundingClientRect();
  const fit=isFull()&&zoom<=1;
  const left=fit?Math.max(rect.left,bounds.left+stage.clientLeft):rect.left;
  const right=fit?Math.min(rect.right,bounds.right,bounds.left+stage.clientLeft+stage.clientWidth):rect.right;
  const sign=e.clientX<=left+zone?-1:e.clientX>=right-zone?1:0;
  return available(rtl?-sign:sign);
 }
 function startPan(e){
  const inspecting=turn?.inspect;
  if(inspecting)finishTurn();
  if(dead||pan||turn||e.defaultPrevented||e.isPrimary===false||e.button>1)return;
  if(!(e.target instanceof Element)||e.target.closest('button:not(.fb-corner),a,input,select,textarea,video,audio,[contenteditable]'))return;
  const bounds=stage.getBoundingClientRect();
  // A real page/corner hit is valid even when fullscreen scrollbar
  // metrics round or clip the rightmost pixels. Only reject scrollbar
  // presses on the stage itself, never presses on the paper.
  const pageHit=!!e.target.closest('.fb-page');
  if(!pageHit&&!isFull()&&(e.clientX>=bounds.left+stage.clientLeft+stage.clientWidth||e.clientY>=bounds.top+stage.clientTop+stage.clientHeight))return;
  if(!pageHit&&(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom))return;
  const rect=spread.getBoundingClientRect(),body=bodyAt(e.target),touch=e.pointerType==='touch';
  if(!pages.length||!rect.width)return;
  const edge=e.button===0?edgeAt(e,rect):0;
  if(!edge&&e.button===0&&!handMode)return;
  const fits=zoom<=1&&(isFull()||stage.scrollWidth<=stage.clientWidth+2)&&(!body||body.scrollWidth<=body.clientWidth+2);
  const inside=e.button===0&&handMode&&fits&&(!!e.target.closest('.fb-page')||inspecting&&e.target===spread);
  if(touch&&!edge&&!inside)return;
  const word=reading&&e.button===0?wordTarget(e.target):null;
  const w=rect.width/(showingDouble?2:1);
  pan={id:e.pointerId,body,edge,word,touch,inside,rect,w,h:rect.height,
       x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,
       time:performance.now(),velocity:0,mode:'pending'};
  try{stage.setPointerCapture(e.pointerId);}catch{}
  if(!touch){stage.focus({preventScroll:true});if(e.cancelable)e.preventDefault();}
 }
 function startPull(d,dir){
  const target=normalize(index+dir*(showingDouble?2:1));
  if(target===index)return false;
  d.mode='pull';d.target=target;d.dir=dir;d.sign=(dir>0)!==rtl?1:-1;
  const outer=d.sign>0?d.rect.right:d.rect.left;
  d.grabX=unit(1-d.sign*(outer-d.x)/d.w);
  d.grabY=unit((d.y-d.rect.top)/d.h);
  stopPlay();stopReading('Reading stopped because the page changed.');
  beginTurn(target,dir,d.grabY);
  stage.classList.add('fb-edge-dragging');
  return true;
 }
 function dragPose(d,dx,dy){
  // An inner grab has a shorter lever. Blend in the paper beyond the
  // pointer gradually, so a press never exposes a rectangular chunk.
  const lever=Math.max(.35,d.grabX);
  const pull=unit(dx/(2*d.w*lever)),u=unit(pull/.38);
  const t=pull+(1-lever)*(1-pull)*u*u*(3-2*u);
  // Pulling beyond the top or bottom must not lift the opposite
  // corner. Limit the projected tilt by the available paper.
  const vertical=Math.max(-d.grabY*d.h,Math.min((1-d.grabY)*d.h,dy));
  const tilt=vertical/(Math.max(0,dx)+d.w*.095);
  const bias=naturalSlope(turn,t)*(1-.53*unit(Math.abs(tilt)*3));
  const angle=bias+tilt*.93;
  const reach=(angle>=0?d.grabY:1-d.grabY)*d.h;
  const room=.06*d.w+.65*Math.max(0,dx);
  const slope=Math.max(-.96,Math.min(.96,angle*room/Math.hypot(room,angle*reach)));
  return {t,slope};
 }
 function updateDrag(d,x,y,now){
  const dx=d.x-x,dy=y-d.y,travel=Math.hypot(dx,dy);
  if(d.mode==='pending'){
   if(travel<(d.touch?8:5))return;
   const side=d.x<d.rect.left+d.rect.width/2?-1:1;
   const sign=showingDouble?side:Math.sign(dx);
   const inward=sign*dx>Math.abs(dy)*.65;
   const dir=d.edge||(d.inside&&inward?(rtl?-sign:sign):0);
   if(!dir||!startPull(d,dir)){
    d.mode='pan';
    if(!d.touch)stage.classList.add('fb-panning');
   }
  }
  if(d.mode==='pull'){
   const dt=Math.max(8,now-d.time),vx=d.sign*(d.lastX-x)/dt;
   const weight=1-Math.exp(-dt/38);
   d.velocity+=(Math.max(-4,Math.min(4,vx))-d.velocity)*weight;
   if(turn){
    const pose=dragPose(d,dx*d.sign,dy);
    d.pose=pose;
    if(!turn.raf){
     const v=turn;
     v.raf=requestAnimationFrame(()=>{
      v.raf=0;
      if(turn===v){try{drawTurn(v,d.pose.t,d.pose.slope);}catch{v.commit=false;finishTurn();}}
     });
    }
   }
  }else if(!d.touch)scrollChain([stage,d.body],d.lastX-x,d.lastY-y);
  d.lastX=x;d.lastY=y;d.time=now;
 }
 function movePan(e){
  if(!pan||e.pointerId!==pan.id)return;
  if(e.pointerType==='mouse'&&e.buttons===0){endPan({type:'pointerup',pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY});return;}
  updateDrag(pan,e.clientX,e.clientY,performance.now());
  if(e.cancelable&&(!pan.touch||pan.mode==='pull'))e.preventDefault();
 }
 function shouldCommitDrag(d,dx,dy,vx){
  if(dx<=0||Math.abs(dy)>Math.abs(dx)*2.2||vx<-.42&&dx<d.w*.9)return false;
  const corner=Math.abs(d.grabY-.5)*2;
  const threshold=Math.min(isFull()&&zoom<=1?Math.max(90,Math.min(190,d.w*.25)):Infinity,d.w*(.37-.085*corner)*(.54+.46*d.grabX));
  const projection=Math.min(.23*d.w,Math.max(-.18*d.w,vx*118));
  return dx>Math.min(16,d.w*.08)&&(dx+projection>=threshold||vx>.62&&dx>d.w*.07);
 }
 function endPan(e){
  if(!pan||e&&e.pointerId!==pan.id)return;
  const d=pan,up=e?.type==='pointerup',now=performance.now();
  if(up&&(e.clientX!==d.lastX||e.clientY!==d.lastY))updateDrag(d,e.clientX,e.clientY,now);
  pan=null;
  stage.classList.remove('fb-panning','fb-edge-dragging');
  try{if(stage.hasPointerCapture(d.id))stage.releasePointerCapture(d.id);}catch{}
  if(d.mode==='pending'&&up){
   if(d.word&&reading)seekWord(d.word);
   else if(d.edge){stopPlay();step(d.edge,unit((d.y-d.rect.top)/d.h));}
  }
  if(d.mode!=='pull'){flushDeferredResize();return;}
  const velocity=d.velocity*Math.exp(-Math.max(0,now-d.time-24)/60);
  const commit=up&&shouldCommitDrag(d,d.sign*(d.x-d.lastX),d.lastY-d.y,velocity);
  if(!turn){if(commit)go(d.target,d.dir);else flushDeferredResize();return;}
  if(d.pose){try{drawTurn(turn,d.pose.t,d.pose.slope);}catch{turn.commit=commit;finishTurn();if(commit)playPaper();return;}}
  if(commit)playPaper();
  animateTurn(commit?1:0,velocity);
 }
 function cancelPull(){endPan();}
 function stopDrag(e){if(handMode||pan)e.preventDefault();}
 stage.addEventListener('wheel',wheelPages,{passive:false,capture:true});
 stage.addEventListener('pointerdown',startPan,{capture:true});
 // Window capture listeners still receive release events if fullscreen temporarily loses stage capture.
 stage.addEventListener('lostpointercapture',e=>{if(pan&&e.pointerId===pan.id&&e.pointerType!=='mouse')endPan(e);});
 stage.addEventListener('scroll',followTurnScroll,{passive:true});
 stage.addEventListener('dragstart',stopDrag);
 window.addEventListener('pointermove',movePan,{passive:false,capture:true});
 window.addEventListener('pointerup',endPan,true);
 window.addEventListener('pointercancel',endPan,true);
 window.addEventListener('blur',cancelPull);
 function addCorners(){
  const leaves=Array.from(spread.querySelectorAll(':scope > .fb-page'));
  function make(node,dir,sideName){
   if(!node||node.classList.contains('fb-blank'))return;
   const rail=el(node,'div',undefined,'fb-edge-rail');rail.dataset.dir=String(dir);rail.dataset.side=sideName;rail.setAttribute('aria-hidden','true');
   for(const position of ['top','bottom']){
    const c=el(node,'button',undefined,'fb-corner fb-corner-'+sideName+' fb-corner-'+position);
    c.type='button';c.dataset.dir=dir;
    c.title='Drag '+position+' corner to turn '+(dir>0?'forward':'backward');
    c.setAttribute('aria-label',c.title);
    c.onclick=e=>{if(e.detail===0&&!turn&&!pan)step(dir,position==='top'?0:1);};
   }
  }
  if(!prev.disabled)make(leaves[showingDouble?(rtl?1:0):0],-1,rtl?'right':'left');
  if(!next.disabled)make(leaves[showingDouble?(rtl?0:1):0],1,rtl?'left':'right');
 }
 function setZoom(v){zoom=Math.max(.75,Math.min(4,v));zoomLabel.textContent=Math.round(zoom*100)+'%';paint();} function setTextScale(v){textScale=clamp(v,.85,2.5,1.15);paint();}

 // Offline read-aloud. Only voices explicitly marked localService by the
 // browser are offered; no text is sent to network speech providers.
 const speech=window.speechSynthesis||null,Utterance=window.SpeechSynthesisUtterance;
 let reading=null,speechToken=0,speechTimer=0,speechWatch=0,localVoices=[],selectedSpeech='',lastWord=null;const speechModels=new WeakMap();
 const speechPanel=el(root,'div',undefined,'fb-tts');speechPanel.hidden=true;speechPanel.setAttribute('role','group');speechPanel.setAttribute('aria-label','Offline read-aloud controls');
 const makeSpeechSelect=(label,options)=>{const l=el(speechPanel,'label',label+' '),x=el(l,'select');x.setAttribute('aria-label',label);for(const [v,t] of options){const o=el(x,'option',t);o.value=v;}return x;};
 const voiceSelect=makeSpeechSelect('Local voice',[]),scopeSelect=makeSpeechSelect('Read',[['book','Continuous · turn pages automatically'],['spread','Current spread only (no further turns)'],['page','Current page only'],['selection','Selected text only']]);
 const syncSelect=makeSpeechSelect('Word tracking',[['exact','Exact · one word at a time'],['natural','Natural phrases · voice word events']]);syncSelect.classList.add('fb-tts-sync');const rateLabel=el(speechPanel,'label','Speed '),rate=el(rateLabel,'input');rate.type='range';rate.min=.5;rate.max=2;rate.step=.1;rate.value=1;rate.setAttribute('aria-label','Reading speed');const rateValue=el(rateLabel,'span','1.0×');rate.oninput=()=>{rateValue.textContent=Number(rate.value).toFixed(1)+'×';};
 const pitchLabel=el(speechPanel,'label','Pitch '),pitch=el(pitchLabel,'input');pitch.type='range';pitch.min=.5;pitch.max=1.5;pitch.step=.1;pitch.value=1;pitch.setAttribute('aria-label','Voice pitch');
 const volumeLabel=el(speechPanel,'label','Volume '),volume=el(volumeLabel,'input');volume.type='range';volume.min=0;volume.max=1;volume.step=.05;volume.value=1;volume.setAttribute('aria-label','Reading volume');
 const readStart=button(speechPanel,'Play',()=>startReading(scopeSelect.value),'Start reading aloud'),readPause=button(speechPanel,'Pause',()=>pauseReading(),'Pause or resume speech'),readStop=button(speechPanel,'Stop',()=>stopReading('Reading stopped.'),'Stop speech');
 const readStatus=el(speechPanel,'div','Checking locally installed voices…','fb-tts-status');readStatus.setAttribute('role','status');readStatus.setAttribute('aria-live','polite');

 function wordRanges(value){const text=String(value||''),out=[];if(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0eff\u1000-\u109f]/u.test(text)&&typeof Intl.Segmenter==='function'){try{for(const x of new Intl.Segmenter(undefined,{granularity:'word'}).segment(text)){if(x.isWordLike)out.push({start:x.index,end:x.index+x.segment.length});else if(x.segment.trim()&&out.length&&out.at(-1).end===x.index)out.at(-1).end+=x.segment.length;}if(out.length)return out;}catch{}}for(const m of text.matchAll(/\S+/gu))out.push({start:m.index,end:m.index+m[0].length});return out;}
 function pageSpeechModel(p){if(!p||typeof p!=='object')return {text:'',offsets:[]};if(speechModels.has(p))return speechModels.get(p);let text='',offsets=[];if(p.kind==='image'){if(Array.isArray(p.textRuns)&&p.textRuns.some(r=>r.str)){for(const r of p.textRuns){offsets.push(text.length);text+=String(r.str||'')+(r.eol?'\n':' ');}}else text=String(p.search||'');}else if(p.kind==='cover')text=[s.title||p.title,s.author].filter(Boolean).join('. ');else if(p.kind==='table')text=(p.rows||[]).map(r=>r.filter(v=>String(v).trim()).join(', ')).filter(Boolean).join('.\n');else if(p.kind==='text'&&p.text!=='(No readable text found.)')text=String(p.text||'');const model={text,offsets};speechModels.set(p,model);return model;}
 function speakableText(p){return pageSpeechModel(p).text;}
 function appendWordNodes(parent,value,base,page){const text=String(value||'');let cursor=0;for(const w of wordRanges(text)){if(w.start>cursor)parent.append(document.createTextNode(text.slice(cursor,w.start)));const span=el(parent,'span',text.slice(w.start,w.end),'fb-word');span.dataset.wordStart=String(base+w.start);span.dataset.wordEnd=String(base+w.end);span.dataset.wordPage=String(page);cursor=w.end;}if(cursor<text.length)parent.append(document.createTextNode(text.slice(cursor)));}
 function speechChunks(text,offset=0,exact=true,max=180){const words=wordRanges(text).filter(w=>w.end>offset),out=[];if(exact){for(const w of words)out.push({text:text.slice(w.start,w.end),start:w.start,end:w.end});return out;}for(let i=0;i<words.length;){const start=words[i].start;let j=i+1;while(j<words.length&&words[j].end-start<=max){if(/[.!?。！？।؛]$/u.test(text.slice(words[j-1].start,words[j-1].end)))break;j++;}const end=words[j-1].end;out.push({text:text.slice(start,end),start,end});i=j;}return out;}
 function wordTarget(target){const node=target instanceof Element?target.closest('.fb-word[data-word-start]'):null;if(!node||!stage.contains(node)||node.closest('.fb-turn-scene'))return null;const page=Number(node.dataset.wordPage),offset=Number(node.dataset.wordStart);return Number.isInteger(page)&&Number.isFinite(offset)?{page,offset}:null;}
 function seekWord(word){if(!reading||!word)return;let scope=reading.scope;if(scope==='selection')scope='book';startReading(scope,word.page,word.offset);}
 function clearWordHighlight(){for(const node of spread.querySelectorAll('.fb-word-active'))node.classList.remove('fb-word-active');lastWord=null;}
 function ensureWordVisible(node){const body=node.closest('.fb-body,.fb-pdf-transcript');const adjust=(container,margin)=>{if(!container)return;const r=node.getBoundingClientRect(),b=container.getBoundingClientRect();if(container.scrollHeight>container.clientHeight+1){if(r.bottom>b.bottom-margin)container.scrollTop+=r.bottom-b.bottom+margin;else if(r.top<b.top+margin)container.scrollTop+=r.top-b.top-margin;}if(container.scrollWidth>container.clientWidth+1){if(r.right>b.right-margin)container.scrollLeft+=r.right-b.right+margin;else if(r.left<b.left+margin)container.scrollLeft+=r.left-b.left-margin;}};adjust(body,Math.min(35,(body?.clientHeight||0)*.1));adjust(stage,Math.min(64,stage.clientHeight*.12));}
 function highlightWord(page,offset,scroll=true){if(page===null||!Number.isFinite(offset))return;lastWord={page,offset};const nodes=spread.querySelectorAll(':scope > .fb-page[data-page="'+page+'"] .fb-word');let target=null;for(const n of nodes){const start=Number(n.dataset.wordStart),end=Number(n.dataset.wordEnd);const hit=start<=offset&&offset<end;n.classList.toggle('fb-word-active',hit);if(hit&&n.getClientRects().length)target=n;}for(const n of spread.querySelectorAll('.fb-word-active'))if(Number(n.dataset.wordPage)!==page)n.classList.remove('fb-word-active');if(target&&scroll&&!turn){ensureWordVisible(target);}}
 function restoreWordHighlight(){if(lastWord&&reading)highlightWord(lastWord.page,lastWord.offset,false);}
 stage.addEventListener('click',e=>{if(!handMode&&reading&&!window.getSelection()?.toString()){const word=wordTarget(e.target);if(word){e.preventDefault();seekWord(word);}}});

 function chunkSpeech(text,max=180){const out=[];let rest=String(text||'').replace(/\s+/gu,' ').trim();while(rest.length>max){let cut=-1;for(let i=max;i>=Math.floor(max*.45);i--){if(/[.!?。！？।؛]/u.test(rest[i-1])){cut=i;break;}}if(cut<0){cut=rest.lastIndexOf(' ',max);if(cut<max*.35)cut=max;}if(/[\uD800-\uDBFF]/.test(rest[cut-1]))cut--;if(cut<1)cut=Math.min(2,rest.length);out.push(rest.slice(0,cut).trim());rest=rest.slice(cut).trim();}if(rest)out.push(rest);return out.filter(Boolean);}
 function updateSpeechControls(){readStart.disabled=!speech||!Utterance||!localVoices.length;readPause.disabled=!reading;readStop.disabled=!reading;ttsStopButton.disabled=!reading;readPause.textContent=reading?.paused?'Resume':'Pause';}
 function refreshVoices(){const old=voiceSelect.value;localVoices=speech&&Utterance?speech.getVoices().filter(v=>v.localService===true).sort((a,b)=>a.lang.localeCompare(b.lang)||a.name.localeCompare(b.name)):[];voiceSelect.replaceChildren();for(let i=0;i<localVoices.length;i++){const v=localVoices[i],o=el(voiceSelect,'option',v.name+' ('+v.lang+')');o.value=v.voiceURI||v.name;}const chosen=localVoices.find(v=>(v.voiceURI||v.name)===old)||localVoices.find(v=>v.default)||localVoices.find(v=>v.lang.toLowerCase()===String(navigator.language||'en').toLowerCase())||localVoices.find(v=>v.lang.toLowerCase().startsWith('en'))||localVoices[0];if(chosen)voiceSelect.value=chosen.voiceURI||chosen.name;if(!reading){readStatus.textContent=!speech||!Utterance?'This browser does not expose speech synthesis. Open the flipbook in a browser with installed system voices.':localVoices.length?localVoices.length+' offline voice(s) available. Choose a voice and press Play. Continuous reading turns the spread after its last readable page.':'No offline voices detected. Install a system text-to-speech voice, then reopen this flipbook. Network voices are not used.';}updateSpeechControls();}
 function toggleSpeechPanel(force){speechPanel.hidden=typeof force==='boolean'?!force:!speechPanel.hidden;ttsButton.setAttribute('aria-expanded',String(!speechPanel.hidden));if(!speechPanel.hidden)refreshVoices();}
 function captureSelection(){const sel=window.getSelection?.();if(sel&&!sel.isCollapsed&&sel.anchorNode&&sel.focusNode&&stage.contains(sel.anchorNode)&&stage.contains(sel.focusNode)){const value=sel.toString().trim();if(value)selectedSpeech=value;}}
 function markSpeakingPage(){stage.classList.toggle('fb-reading',!!reading);for(const node of spread.querySelectorAll(':scope > .fb-page'))node.classList.toggle('fb-speaking',!!reading&&Number(node.dataset.page)===reading.page);}
 function stopReading(message){const was=!!reading;speechToken++;clearTimeout(speechTimer);clearTimeout(speechWatch);speechTimer=speechWatch=0;reading=null;if(was&&speech){try{speech.cancel();if(speech.paused)speech.resume();speech.cancel();}catch{}}if(message&&was)readStatus.textContent=message;clearWordHighlight();markSpeakingPage();updateSpeechControls();}
 function finishReading(){stopReading('Finished reading.');}
 function startReading(scope,pageIndex=index,wordOffset=null){if(turn?.inspect)finishTurn();captureSelection();toggleSpeechPanel(true);if(['book','spread','page','selection'].includes(scope))scopeSelect.value=scope;if(!speech||!Utterance||!localVoices.length){refreshVoices();return;}stopReading();stopPlay();if(turnAudio)turnAudio.pause();for(const m of root.querySelectorAll('audio,video'))m.pause();const voice=localVoices.find(v=>(v.voiceURI||v.name)===voiceSelect.value)||localVoices[0];let from=Math.max(0,Math.min(pages.length-1,pageIndex));const spreadStart=normalize(from);if(scope==='spread'&&wordOffset===null)from=spreadStart;const to=scope==='book'?pages.length-1:scope==='spread'?Math.min(pages.length-1,spreadStart+(two()?1:0)):from;
 const queue=[];if(scope==='selection'){if(!selectedSpeech){readStatus.textContent='Select text on a page with the Select text tool, then choose Selected text and press Play.';return;}queue.push({page:null,text:selectedSpeech,chunks:speechChunks(selectedSpeech,0,syncSelect.value==='exact')});}else for(let p=from;p<=to;p++){const text=speakableText(pages[p]),chunks=speechChunks(text,p===from?(wordOffset??0):0,syncSelect.value==='exact');if(chunks.length)queue.push({page:p,text,chunks});}
 if(!queue.length){readStatus.textContent='No readable text in the chosen pages. Image-only scans require OCR before reading aloud.';return;}
 reading={queue,entry:0,chunk:0,page:null,voice,paused:false,token:++speechToken,utterance:null,scope,exact:syncSelect.value==='exact',boundaryCount:0,spokenStarted:false,idlePolls:0,watchStarted:0};updateSpeechControls();readNext();}
 // Complete each utterance exactly once. Some installed speech engines omit
 // the end event; the watchdog advances only after observed speech goes idle.
 function completeSpeechChunk(state,u){if(reading!==state||state.utterance!==u)return;clearTimeout(speechWatch);speechWatch=0;state.utterance=null;const part=state.queue[state.entry],done=part?.chunks[state.chunk];state.chunk++;if(!state.exact&&state.boundaryCount===0&&done&&wordRanges(done.text).length>1){state.exact=true;syncSelect.value='exact';if(part){part.chunks=part.chunks.slice(0,state.chunk).concat(speechChunks(part.text,done.end,true));}for(let i=state.entry+1;i<state.queue.length;i++){const next=state.queue[i];next.chunks=speechChunks(next.text,0,true);}}if(!state.paused){clearTimeout(speechTimer);speechTimer=setTimeout(()=>{speechTimer=0;if(reading===state&&!state.paused)readNext();},0);}}
 function watchSpeech(state,u){if(reading!==state||state.utterance!==u||state.paused||dead)return;clearTimeout(speechWatch);if(speech.speaking&&!speech.paused){state.spokenStarted=true;state.idlePolls=0;}else if(!speech.speaking&&!speech.pending&&!speech.paused){if(state.spokenStarted){if(++state.idlePolls>=3){completeSpeechChunk(state,u);return;}}else if(Date.now()-state.watchStarted>18000){stopReading('The installed voice did not start. Choose another offline voice and press Play.');return;}}speechWatch=setTimeout(()=>watchSpeech(state,u),250);}
 function readNext(){const state=reading;if(!state||state.paused||dead||state.utterance)return;while(state.entry<state.queue.length&&state.chunk>=state.queue[state.entry].chunks.length){state.entry++;state.chunk=0;}const part=state.queue[state.entry];if(!part){finishReading();return;}state.page=part.page;if(part.page!==null&&normalize(part.page)!==index)go(part.page,1,true);markSpeakingPage();const token=state.token;
 const say=()=>{if(!reading||reading.token!==token||reading.paused||dead||state.utterance)return;try{if(turnAudio&&!turnAudio.paused)turnAudio.pause();const chunk=part.chunks[state.chunk],u=new Utterance(chunk.text);u.voice=state.voice;u.lang=state.voice.lang;u.rate=Number(rate.value);u.pitch=Number(pitch.value);u.volume=Number(volume.value);state.utterance=u;state.boundaryCount=0;state.spokenStarted=false;state.idlePolls=0;state.watchStarted=Date.now();readStatus.textContent=(part.page===null?'Selected text':'Reading page '+(part.page+1))+' · '+(state.entry+1)+'/'+state.queue.length+' · '+state.voice.name;highlightWord(part.page,chunk.start);u.onstart=()=>{if(reading===state&&state.utterance===u){state.spokenStarted=true;highlightWord(part.page,chunk.start);}};u.onboundary=e=>{if(reading===state&&state.utterance===u){state.spokenStarted=true;if(e.name==='word'||!e.name){state.boundaryCount++;const at=Math.max(0,Number(e.charIndex)||0);highlightWord(part.page,Math.min(chunk.end-1,chunk.start+at));}}};u.onend=()=>completeSpeechChunk(state,u);u.onerror=e=>{if(reading!==state||state.utterance!==u)return;stopReading('Speech could not continue ('+String(e.error||'voice unavailable')+'). Choose an installed offline voice and try again.');};speech.speak(u);if(reading===state&&state.utterance===u)speechWatch=setTimeout(()=>watchSpeech(state,u),250);}catch(e){stopReading('Unable to start speech: '+String(e?.message||e));}};
 if(turn){readStatus.textContent='Turning to the next spread…';const wait=()=>{if(reading!==state||state.paused||dead)return;if(turn){speechTimer=setTimeout(wait,40);return;}speechTimer=0;say();};speechTimer=setTimeout(wait,40);}else say();}
 function pauseReading(){if(!reading)return;const state=reading;if(state.paused){state.paused=false;state.watchStarted=Date.now();state.idlePolls=0;try{speech.resume();}catch{}readStatus.textContent='Reading resumed.';if(state.utterance)watchSpeech(state,state.utterance);else readNext();}else{state.paused=true;clearTimeout(speechTimer);clearTimeout(speechWatch);speechTimer=speechWatch=0;try{speech.pause();}catch{}readStatus.textContent='Reading paused.';}updateSpeechControls();}
 ttsButton.addEventListener('pointerdown',captureSelection);readStart.addEventListener('pointerdown',captureSelection);document.addEventListener('selectionchange',captureSelection);if(speech?.addEventListener)speech.addEventListener('voiceschanged',refreshVoices);refreshVoices();
 function stopPlay(){if(timer)clearInterval(timer);timer=null;play.textContent='Auto-play';}
 function togglePlay(){if(turn?.inspect)finishTurn();if(timer){stopPlay();return;}stopReading('Reading stopped for auto-play.');if(next.disabled)go(0,-1);if(next.disabled&&!turn)return;play.textContent='Pause';timer=setInterval(()=>{if(turn||pan)return;if(next.disabled)stopPlay();else step(1);},clamp(s.interval,1,120,5)*1000);}
 function togglePanel(v){panel=panel===v?'':v;thumbOffset=0;renderSide();}
 function renderSide(){side.hidden=!panel;side.replaceChildren();for(const [b,k] of [[buttonContents,'contents'],[buttonThumbs,'thumbs'],[buttonSearch,'search']])b.setAttribute('aria-pressed',String(panel===k));if(!panel)return;const head=el(side,'div',undefined,'fb-tools');el(head,'strong',panel==='search'?'Search pages':panel==='thumbs'?'Page thumbnails':'Contents');button(head,'Close',()=>{panel='';renderSide();});if(panel==='search'){const q=el(side,'input');q.type='search';q.placeholder='Search extracted text and titles';q.value=query;const results=el(side,'div',undefined,'fb-list');function find(){query=q.value;results.replaceChildren();const term=query.trim().toLowerCase();if(!term){el(results,'p','Enter text to search.','fb-info');return;}const hits=[];pages.forEach((p,i)=>{if(accessibleText(p).toLowerCase().includes(term))hits.push(i);});el(results,'p',hits.length+' matching pages'+(hits.length>500?' · first 500 shown':''),'fb-info');for(const i of hits.slice(0,500))button(results,(i+1)+'. '+(pages[i].title||'Page'),()=>go(i));}q.oninput=find;find();return;}
 const limit=panel==='thumbs'?100:250;if(thumbOffset>=pages.length)thumbOffset=0;const nav=el(side,'div',undefined,'fb-tools');const older=button(nav,'Previous list',()=>{thumbOffset=Math.max(0,thumbOffset-limit);renderSide();});older.disabled=thumbOffset===0;el(nav,'span',(thumbOffset+1)+'–'+Math.min(thumbOffset+limit,pages.length)+' / '+pages.length,'fb-info');const newer=button(nav,'Next list',()=>{thumbOffset+=limit;renderSide();});newer.disabled=thumbOffset+limit>=pages.length;const list=el(side,'div',undefined,panel==='thumbs'?'fb-thumbs':'fb-list');pages.slice(thumbOffset,thumbOffset+limit).forEach((p,j)=>{const i=j+thumbOffset,b=button(list,panel==='thumbs'?'':(i+1)+'. '+(p.title||p.kind||'Page'),()=>go(i));if(i===index)b.classList.add('fb-active');if(panel==='thumbs'){if(p.kind==='image'&&url(p.asset)){const img=el(b,'img');img.loading='lazy';img.src=url(p.turnAsset)||url(p.asset);img.alt='';}el(b,'span',(i+1)+'. '+(p.title||'Page'));}});}
 root.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,video,audio,button'))return;if(e.target===stage&&(e.key==='ArrowUp'||e.key==='ArrowDown'||e.key===' ')){const dy=e.key==='ArrowUp'?-48:e.key==='ArrowDown'?48:(e.shiftKey?-1:1)*stage.clientHeight*.8;if(scrollChain([stage],0,dy).used){e.preventDefault();return;}}if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step((e.key==='ArrowRight')!==rtl?1:-1);}else if(e.key==='Home'){e.preventDefault();go(0);}else if(e.key==='End'){e.preventDefault();go(pages.length-1);}else if(e.key==='PageDown'||e.key==='PageUp'){e.preventDefault();step(e.key==='PageDown'?1:-1);}});
 let lastWidth=root.clientWidth,lastHeight=stage.clientHeight,lastStageWidth=stage.clientWidth,lastViewportHeight=window.innerHeight,lastFullscreen=isFull();function queueLayoutRefresh(){cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{if(dead)return;if(pan||turn){resizeDeferred=true;return;}resizeDeferred=false;paint();});}function flushDeferredResize(){if(!dead&&resizeDeferred&&!pan&&!turn){resizeDeferred=false;queueLayoutRefresh();}}const resize=()=>{const w=root.clientWidth,h=stage.clientHeight,sw=stage.clientWidth,vh=window.innerHeight,full=isFull();if(w===lastWidth&&sw===lastStageWidth&&vh===lastViewportHeight&&full===lastFullscreen&&(!full||h===lastHeight))return;lastWidth=w;lastHeight=h;lastStageWidth=sw;lastViewportHeight=vh;lastFullscreen=full;if(pan||turn){resizeDeferred=true;return;}queueLayoutRefresh();};const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;if(ro){ro.observe(root);ro.observe(stage);}else window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',fullscreenChanged);document.addEventListener('webkitfullscreenchange',fullscreenChanged);document.addEventListener('keydown',escapeFullscreen);window.addEventListener('resize',resize);if(soundEnabled)getPaperAudio();paint();
 return {go,inspectTurn,getIndex:()=>turn?.commit?turn.target:index,destroy(){dead=true;stopReading();document.removeEventListener('selectionchange',captureSelection);speech?.removeEventListener?.('voiceschanged',refreshVoices);endPan();finishTurn();stopPlay();if(fullFallback)leaveFallback();if(document.fullscreenElement===root)document.exitFullscreen?.().catch(()=>{});else if(document.webkitFullscreenElement===root)document.webkitExitFullscreen?.();cancelAnimationFrame(resizeFrame);ro?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('fullscreenchange',fullscreenChanged);document.removeEventListener('webkitfullscreenchange',fullscreenChanged);document.removeEventListener('keydown',escapeFullscreen);window.removeEventListener('pointermove',movePan,true);window.removeEventListener('pointerup',endPan,true);window.removeEventListener('pointercancel',endPan,true);window.removeEventListener('blur',cancelPull);for(const m of root.querySelectorAll('audio,video'))m.pause();if(turnAudio){turnAudio.pause();turnAudio.removeAttribute('src');turnAudio.load();}audioCtx?.close().catch(()=>{});root.remove();}};
}
export function makeHTML(book){const payload=JSON.stringify(book).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');const title=String(book.settings?.title||'Flipbook').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>body{margin:0;padding:clamp(0px,2vw,20px);background:#e9e9f1}#book{max-width:1400px;margin:auto}'+viewerCSS+readerEnhancements+readingClarity+panCSS+selectionCSS+speechCSS+cleanPageCSS+navigationCSS+wordSpeechCSS+'</style></head><body><main id="book"></main><script id="book-data" type="application/json">'+payload+'</script><script>('+mountReader.toString()+')(document.getElementById("book"),JSON.parse(document.getElementById("book-data").textContent));</script></body></html>';}
