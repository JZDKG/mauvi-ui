// Agent Plan Clean measurements, scoped to the draft editor.
export const draftCss = `
.mpde{
  --mpde-card:#ffffff;
  --mpde-ink:var(--mui-plan-ink, rgba(0, 0, 0, 0.88));
  --mpde-strong:var(--mui-plan-ink, #000000);
  --mpde-text:var(--mui-plan-muted, rgba(0, 0, 0, 0.61));
  --mpde-muted:var(--mui-plan-muted, rgba(0, 0, 0, 0.45));
  --mpde-faint:var(--mui-plan-placeholder, rgba(0, 0, 0, 0.27));
  --mpde-icon:var(--mui-plan-muted, rgba(0, 0, 0, 0.447));
  --mpde-line:var(--mui-plan-border, rgba(0, 0, 0, 0.06));
  --mpde-ring:rgba(0, 0, 0, 0.1);
  --mpde-rail:#ebebeb;
  --mpde-rail-on:color-mix(in srgb, #0060e2 76.5%, var(--mpde-card));
  --mpde-fill:var(--mui-plan-subtle, rgba(0, 0, 0, 0.06));
  --mpde-wash:var(--mui-plan-subtle, rgba(0, 0, 0, 0.03));
  --mpde-chip:var(--mui-plan-subtle, rgba(0, 0, 0, 0.045));
  --mpde-accent:rgba(0, 96, 226, 0.765);
  --mpde-on-accent:#ffffff;
  --mpde-red:var(--mui-plan-red, #f04438);
  --mpde-red-bg:color-mix(in srgb, var(--mui-plan-red, #f04438) 8%, transparent);
  --mpde-primary:var(--mui-plan-primary, rgba(0, 0, 0, 0.88));
  --mpde-primary-hover:rgba(0, 0, 0, 0.78);
  --mpde-on-primary:var(--mui-plan-on-primary, #fcfcfc);
  --mpde-raise-hover:#fafafa;
  --mpde-shine:rgba(255, 255, 255, 0.82);
  --mpde-shadow:0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mpde-shadow-pop:0 0 0 0.5px rgba(0, 0, 0, 0.08), 0 12px 28px -10px rgba(0, 0, 0, 0.16), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --mpde-focus:var(--mui-plan-focus, rgba(0, 96, 226, 0.7));
  --mpde-edit-glow:rgba(0, 96, 226, 0.1);
  --mpde-ease:var(--mui-plan-ease, var(--mui-ease-out));
  --mpde-inset:30px;container-type:inline-size;position:relative;box-sizing:border-box;display:grid;grid-template-columns:minmax(0, 1fr);width:100%;max-width:440px;color:var(--mpde-ink);font-family:var(--mui-plan-font, var(--mui-reference-font));font-size:13px;font-weight:var(--mui-weight-regular);line-height:20px;text-align:left;-webkit-font-smoothing:antialiased}
.mpde__card{position:relative;border-radius:var(--mui-plan-radius-lg, 10px);background:var(--mui-plan-surface, var(--mpde-card));box-shadow:var(--mui-plan-shadow-card, var(--mpde-shadow))}
.mpde:not([data-status="draft"]){--mpde-inset:10px}
.mpde[data-dragging]{cursor:grabbing;user-select:none}
.mpde *, .mpde ::before, .mpde ::after{box-sizing:border-box}
.mpde svg{display:block;width:100%;height:100%;overflow:visible}
:where(.mpde) button{margin:0;padding:0;border:0;background:none;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer}
.mpde__sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0, 0, 0, 0);white-space:nowrap;border:0}
.mpde__head{display:grid;grid-template-columns:minmax(0, 1fr);gap:4px;padding:16px 16px 10px}
.mpde__meta{display:flex;align-items:center;gap:10px;min-height:16px;font-size:12px;line-height:16px;color:var(--mpde-muted)}
.mpde__state{display:inline-flex;align-items:center;gap:6px;flex:0 0 auto}
.mpde__state-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.mpde__state-icon{flex:0 0 auto;width:16px;height:16px;color:var(--mpde-icon);fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.mpde__state-icon circle[r=".6"]{fill:currentColor}
.mpde__estimate{display:inline-flex;align-items:center;min-width:0;gap:6px;margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
.mpde__estimate > span{overflow:hidden;text-overflow:ellipsis}
.mpde__estimate svg{flex:0 0 auto;width:16px;height:16px;color:var(--mpde-icon);fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.mpde__title{margin:0;color:var(--mpde-strong);font-size:15px;font-weight:var(--mui-weight-medium);line-height:24px;text-wrap:balance;overflow-wrap:anywhere;text-align:start}
.mpde__list{position:relative;margin:0;padding:0 6px 6px;list-style:none}
.mpde__step{position:relative;display:grid;grid-template-columns:20px minmax(0, 1fr) auto;column-gap:10px;align-items:start;padding:8px 10px 8px var(--mpde-inset);border-radius:calc(var(--mui-plan-radius-sm, 5px) + 1px);outline:none;transition:transform 420ms var(--mpde-ease), padding 420ms var(--mpde-ease), height 260ms var(--mpde-ease), opacity 180ms ease, background-color 140ms ease, box-shadow 200ms ease}
.mpde[data-status="draft"] .mpde__step:hover{background:var(--mpde-wash)}
.mpde__step:focus-visible{outline:2px solid var(--mpde-focus);outline-offset:-2px}
.mpde__step[data-dragging]{z-index:2;box-shadow:var(--mpde-shadow-pop);transition:background-color 140ms, box-shadow 200ms;background:var(--mui-plan-surface, var(--mpde-card)) !important}
.mpde__step[data-removing]{padding-top:0;padding-bottom:0;overflow:hidden;opacity:0;pointer-events:none;height:0 !important}
.mpde__step[data-enter]{animation:mpde-enter 380ms var(--mpde-ease) both}
.mpde__grip{position:absolute;top:8px;left:6px;display:grid;place-items:center;width:18px;height:20px;border-radius:var(--mui-plan-radius-sm, 5px);color:var(--mpde-faint);fill:currentColor;cursor:grab;touch-action:none;opacity:0;transition:opacity 140ms, color 140ms, background-color 140ms}
.mpde__grip svg{width:16px;height:16px}
.mpde__step:hover .mpde__grip, .mpde__step:focus-visible .mpde__grip, .mpde__step[data-dragging] .mpde__grip{opacity:1}
.mpde__grip:hover, .mpde__step[data-dragging] .mpde__grip{color:var(--mpde-icon);background:var(--mpde-fill)}
.mpde__step[data-dragging] .mpde__grip{cursor:grabbing}
.mpde__marker{position:relative;z-index:1;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--mpde-card);box-shadow:inset 0 0 0 0.5px var(--mpde-ring), 0 1px 1px -1px rgba(0, 0, 0, 0.1);color:var(--mpde-muted);font-size:11px;font-weight:var(--mui-weight-medium);line-height:1;font-variant-numeric:tabular-nums;transition:background-color 320ms, color 320ms, box-shadow 320ms}
.mpde__marker > *{grid-area:1 / 1;animation:mpde-pop 360ms var(--mpde-ease) both}
.mpde__num{animation:none!important}
.mpde__marker .mpde__spinner{width:14px;height:14px}
.mpde__mark{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;width:12px !important;height:12px !important}
.mpde__step[data-step="active"] .mpde__marker{box-shadow:none;color:var(--mpde-accent)}
.mpde__step[data-step="done"] .mpde__marker{background:var(--mpde-accent);box-shadow:none;color:var(--mpde-on-accent)}
.mpde__step[data-step="failed"] .mpde__marker{background:var(--mpde-red-bg);box-shadow:none;color:var(--mpde-red)}
.mpde__step[data-step="skipped"] .mpde__marker{box-shadow:none;outline:1px dashed var(--mpde-faint);outline-offset:-1px}
.mpde__draw{stroke-dasharray:1;stroke-dashoffset:1;animation:mpde-draw 420ms var(--mpde-ease) 80ms forwards}
.mpde__spinner line{stroke:currentColor;stroke-width:1.4;stroke-linecap:round;opacity:0.18;animation:800ms linear 0s infinite normal none running mpde-ray}
.mpde__main{display:grid;gap:2px;min-width:0}
.mpde__name{color:var(--mpde-ink);font-weight:var(--mui-weight-medium);overflow-wrap:anywhere;text-align:start;transition:color 300ms}
.mpde[data-status="draft"] .mpde__name{cursor:text}
.mpde__step[data-step="pending"] .mpde__name{color:var(--mpde-text)}
.mpde__step[data-step="skipped"] .mpde__name{color:var(--mpde-muted);text-decoration-line:line-through;text-decoration-thickness:initial;text-decoration-style:initial;text-decoration-color:var(--mpde-faint)}
.mpde__sub{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-width:0;color:var(--mpde-muted);font-size:12px;line-height:16px}
.mpde__detail{min-width:0;overflow-wrap:anywhere;white-space:pre-line;text-align:start}
.mpde__tool{padding:0 5px;border-radius:var(--mui-plan-radius-sm, 5px);background:var(--mpde-chip);color:var(--mpde-text);font-family:var(--mui-plan-font-mono, ui-monospace, "SF Mono", Menlo, monospace);font-size:11px;line-height:16px;letter-spacing:0;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.mpde__edit{width:calc(100% + 14px);height:28px;margin:-4px -7px;padding:0 6px;border:0;border-radius:calc(var(--mui-plan-radius, 7px) - 1px);background:var(--mui-plan-surface, var(--mpde-card));box-shadow:0 0 0 0.5px var(--mpde-faint);color:var(--mpde-ink);font:inherit;font-weight:var(--mui-weight-medium);letter-spacing:inherit;outline:none}
.mpde__fail{display:grid;justify-items:start;gap:8px;margin-top:4px;animation:mpde-fade 360ms var(--mpde-ease) both}
.mpde__error{color:var(--mpde-red);font-size:12px;line-height:16px;overflow-wrap:anywhere;white-space:pre-line;text-align:start}
.mpde__retry, .mpde__btn{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:calc(var(--mui-plan-radius, 7px) - 1px);font-size:13px;font-weight:var(--mui-weight-medium);white-space:nowrap;transition:background-color 140ms ease, opacity 140ms ease, transform 160ms var(--mpde-ease)}
.mpde__retry, .mpde__btn--secondary{background:var(--mui-plan-surface, var(--mpde-card));box-shadow:var(--mpde-shadow);color:var(--mpde-strong)}
.mpde__retry, .mpde__again{padding:0 10px 0 8px}
.mpde__retry svg, .mpde__btn--secondary svg{width:16px;height:16px;color:var(--mpde-icon);fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round}
.mpde__retry:hover, .mpde__btn--secondary:hover{background:var(--mpde-raise-hover)}
.mpde__retry:active, .mpde__btn:active{transform:scale(0.97)}
.mpde__aside{display:flex;align-items:center;min-height:20px;color:var(--mpde-muted);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.mpde__time{animation:300ms ease 0s 1 normal both running mpde-fade}
.mpde__step[data-step="active"] .mpde__time{color:var(--mpde-ink)}
.mpde__remove{display:grid;place-items:center;width:28px;height:28px;margin:-4px -6px -4px 0;border-radius:calc(var(--mui-plan-radius-sm, 5px) + 1px);color:var(--mpde-icon);fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round;opacity:0;transition:opacity 140ms, color 140ms, background-color 140ms}
.mpde__remove svg{width:16px;height:16px}
.mpde__step:hover .mpde__remove, .mpde__step:focus-visible .mpde__remove, .mpde__remove:focus-visible{opacity:1}
.mpde__remove:hover{color:var(--mpde-ink);background:var(--mpde-wash)}
.mpde__remove:focus-visible, .mpde__retry:focus-visible, .mpde__btn:focus-visible{outline:2px solid var(--mpde-focus);outline-offset:2px}
.mpde__rail{position:absolute;top:31px;bottom:-5px;left:calc(var(--mpde-inset) + 9.5px);width:1px;overflow:hidden;background:var(--mpde-rail);opacity:0;pointer-events:none;transition:opacity 300ms}
.mpde:not([data-status="draft"]) .mpde__rail{opacity:1;transition-delay:240ms}
.mpde__rail::after{content:"";position:absolute;inset:0;background:var(--mpde-rail-on);transform:scaleY(0);transform-origin:center top;transition:transform 560ms var(--mpde-ease)}
.mpde__step[data-step="done"] .mpde__rail::after, .mpde__step[data-step="skipped"] .mpde__rail::after{transform:scaleY(1)}
.mpde__tail{display:grid;grid-template-rows:1fr;transition:grid-template-rows 420ms var(--mpde-ease), opacity 260ms ease}
.mpde:not([data-status="draft"]) .mpde__tail{grid-template-rows:0fr;opacity:0}
.mpde__tail-inner{min-height:0;overflow:hidden}
.mpde__add{display:grid;grid-template-columns:20px minmax(0, 1fr);column-gap:10px;align-items:center;margin:-4px 6px 8px;padding:6px 10px 6px var(--mpde-inset);border-radius:calc(var(--mui-plan-radius-sm, 5px) + 1px);cursor:text;transition:background-color 140ms}
.mpde__add:hover, .mpde__add:focus-within{background:var(--mpde-wash)}
.mpde__add-icon{display:grid;place-items:center;width:20px;height:20px;color:var(--mpde-icon);fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round}
.mpde__add-icon svg{width:16px;height:16px}
.mpde__add input{width:100%;min-width:0;height:20px;padding:0;border:0;background:none;color:var(--mpde-ink);font:inherit;letter-spacing:inherit;outline:none}
.mpde__add input::placeholder{color:var(--mpde-faint);opacity:1}
.mpde__foot{display:flex;align-items:center;gap:12px;min-height:48px;padding:0 10px 0 16px;border-top:0.5px solid var(--mpde-line);color:var(--mpde-muted);font-size:12px;line-height:16px}
.mpde__foot > *{animation:mpde-fade 320ms var(--mpde-ease) both}
.mpde__hint{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mpde__actions{display:flex;flex:0 0 auto;gap:8px;margin-left:auto}
.mpde__btn--primary{padding:0 8px 0 10px;background:var(--mpde-primary);color:var(--mpde-on-primary)}
.mpde__btn--primary:hover{background:var(--mpde-primary-hover)}
.mpde__btn--primary:disabled{opacity:0.4;cursor:default;transform:none}
.mpde__btn--primary svg{width:16px;height:16px;fill:currentColor}
.mpde__status{display:inline-flex;align-items:center;gap:8px;min-width:0;color:var(--mpde-ink);font-size:13px;line-height:20px}
.mpde__status-icon{flex:0 0 auto;width:16px;height:16px;color:var(--mpde-accent)}
.mpde__status-icon .mpde__spinner{width:14px;height:14px;margin:1px}
.mpde__badge circle{fill:currentColor}
.mpde__badge path{fill:none;stroke:var(--mpde-on-accent);stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.mpde__foot[data-phase="failed"] .mpde__status-icon{color:var(--mpde-red-bg)}
.mpde__foot[data-phase="failed"] .mpde__badge path{stroke:var(--mpde-red);stroke-width:1.6}
.mpde__foot[data-phase="failed"] .mpde__status{color:var(--mpde-red)}
.mpde__status-label{position:relative;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}
.mpde__foot[data-phase="done"] .mpde__status-label{font-weight:var(--mui-weight-medium)}
.mpde__shimmer{color:var(--mpde-muted)}
.mpde__shimmer::after{content:attr(data-text) / "";position:absolute;inset:0;white-space:nowrap;color:transparent;background:linear-gradient(90deg,transparent 38%,var(--mpde-shine) 50%,transparent 62%) 100% 0/300% 100% no-repeat;background-clip:text;animation:1.6s linear 0s infinite normal none running mpde-sweep;pointer-events:none}
.mpde__elapsed{margin-left:auto;padding-right:6px;color:var(--mpde-faint);font-variant-numeric:tabular-nums;white-space:nowrap}
@media (hover:none) {
  .mpde__grip, .mpde__remove{opacity:1}
}
@media (pointer:coarse) {
  .mpde__foot{min-height:56px}
  .mpde__btn, .mpde__retry{height:36px}
  .mpde__remove{width:36px;height:36px;margin:-8px -10px -8px 0}
  .mpde__grip::after{content:"";position:absolute;inset:-8px -6px}
}
@container (max-width:400px) {
  .mpde__hint{display:none}
}
@container (max-width:340px) {
  .mpde__head{padding:14px 14px 10px}
  .mpde__list{padding-inline:4px}
  .mpde__step, .mpde__add{column-gap:8px;padding-right:8px}
  .mpde__add{margin-inline:4px}
  .mpde__foot{padding-left:14px}
}
@keyframes mpde-fade{
  0%{opacity:0;transform:translateY(3px)}
  100%{opacity:1;transform:none}
}
@keyframes mpde-enter{
  0%{opacity:0;transform:translateY(6px)}
  100%{opacity:1;transform:none}
}
@keyframes mpde-pop{
  0%{opacity:0;transform:scale(0.5)}
  100%{opacity:1;transform:none}
}
@keyframes mpde-draw{
  100%{stroke-dashoffset:0}
}
@keyframes mpde-ray{
  0%{opacity:1}
  100%{opacity:0.18}
}
@keyframes mpde-sweep{
  0%{background-position:100% 0}
  100%{background-position:0% 0}
}
@media (prefers-reduced-motion:reduce) {
  .mpde *, .mpde ::before, .mpde ::after{animation-duration:1ms !important;animation-delay:0ms !important;animation-iteration-count:1 !important;transition-duration:1ms !important;transition-delay:0ms !important}
  .mpde__spinner line{opacity:0.6}
  .mpde__draw{stroke-dashoffset:0}
  .mpde__shimmer::after{display:none}
}
:where(.dark, [data-theme="dark"]) .mpde{
  --mpde-card:#1c1c1e;
  --mpde-ink:var(--mui-plan-ink, rgba(255, 255, 255, 0.9));
  --mpde-strong:var(--mui-plan-ink, #ffffff);
  --mpde-text:var(--mui-plan-muted, rgba(255, 255, 255, 0.62));
  --mpde-muted:var(--mui-plan-muted, rgba(255, 255, 255, 0.46));
  --mpde-faint:var(--mui-plan-placeholder, rgba(255, 255, 255, 0.3));
  --mpde-icon:var(--mui-plan-muted, rgba(255, 255, 255, 0.5));
  --mpde-line:var(--mui-plan-border, rgba(255, 255, 255, 0.08));
  --mpde-ring:rgba(255, 255, 255, 0.14);
  --mpde-rail:#333334;
  --mpde-rail-on:var(--mpde-accent);
  --mpde-fill:var(--mui-plan-subtle, rgba(255, 255, 255, 0.08));
  --mpde-wash:var(--mui-plan-subtle, rgba(255, 255, 255, 0.04));
  --mpde-chip:var(--mui-plan-subtle, rgba(255, 255, 255, 0.07));
  --mpde-accent:var(--mui-plan-blue, #4fb0fe);
  --mpde-red:var(--mui-plan-red, #ff6b5f);
  --mpde-red-bg:color-mix(in srgb, var(--mui-plan-red, #ff6b5f) 14%, transparent);
  --mpde-primary:var(--mui-plan-primary, rgba(255, 255, 255, 0.9));
  --mpde-primary-hover:rgba(255, 255, 255, 0.8);
  --mpde-on-primary:var(--mui-plan-on-primary, #1c1c1e);
  --mpde-raise-hover:#232326;
  --mpde-shine:#ffffff;
  --mpde-shadow:0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4);
  --mpde-shadow-pop:0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 12px 28px -10px rgba(0, 0, 0, 0.6);
  --mpde-focus:var(--mui-plan-focus, rgba(77, 141, 255, 0.8));
  --mpde-edit-glow:rgba(77, 141, 255, 0.14)}
:where(.dark, [data-theme="dark"]) .mpde__marker{box-shadow:inset 0 0 0 0.5px var(--mpde-ring)}
:where(.mpde) input{margin:0}
.mpde{letter-spacing:normal}
.mpde:not([data-agent-tones=reference] *){--mpde-muted:var(--mui-muted);--mpde-faint:var(--mui-muted);--mpde-icon:var(--mui-muted)}
.mpde-host{width:100%;max-width:440px;min-width:0}
.mpde-host input.mpde__title{width:100%;min-width:0;border:0;border-radius:5px;padding:0;background:none;font-family:inherit}
.mpde-host input.mpde__title:hover{background:var(--mpde-wash)}
.mpde-tools{min-width:0;display:grid;gap:6px;color:var(--mpde-text);font-size:12px;line-height:18px;overflow-wrap:anywhere;grid-template-columns:minmax(0,1fr)}
.mpde-tools summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;width:fit-content;max-width:100%;padding:2px 0}
.mpde-tools summary::-webkit-details-marker{display:none}
.mpde-tools summary::before{content:"";width:5px;height:5px;flex-shrink:0;margin-left:2px;border-right:1px solid currentColor;border-bottom:1px solid currentColor;transform:rotate(-45deg);transition:transform 300ms var(--mpde-ease)}
.mpde-tools details[open] summary::before{transform:rotate(45deg)}
.mpde-settings .mpic{box-shadow:none;background:transparent;max-width:none}
.mpde-settings .mpic-history{padding:0}
.mpde-tools summary:hover,.mpde-tools details[open] summary{color:var(--mpde-strong)}
.mpde-tools fieldset{display:grid;grid-template-columns:minmax(0,1fr);border:0;min-width:0;margin:0;padding:6px 0;gap:8px;animation:mpde-fade 320ms var(--mpde-ease)}
.mpde-tools label{display:grid;gap:3px;min-width:0}
.mpde-tools label:has(input[type=checkbox]){display:flex;align-items:center;gap:6px;min-height:24px}
.mpde-tools :is(textarea,select,input:not([type=checkbox])){display:block;min-width:0;width:100%;border:1px solid var(--mpde-ring);border-radius:6px;padding:5px 7px;resize:vertical;font:inherit;background:var(--mpde-card);color:var(--mpde-ink)}
.mpde-tools button:not(:where(.mpic *)){font-weight:var(--mui-weight-medium);color:var(--mpde-strong);justify-self:start;border-radius:5px;background:var(--mpde-chip);padding:4px 8px;transition:background-color 140ms}
.mpde-tools button:not(:where(.mpic *)):hover{background:var(--mpde-fill)}
.mpde-tools button:disabled{opacity:.5;cursor:default}
.mpde-host :is(summary,input:not(.mpde__edit),textarea,select,.mpde-tools button):focus-visible{outline:2px solid var(--mpde-focus);outline-offset:1px}
.mpde-alert{color:var(--mpde-red)}
.mpde-note{padding:8px 10px;background:var(--mpde-wash);border-radius:6px;white-space:pre-wrap;animation:mpde-fade 320ms var(--mpde-ease)}
.mpde-note p{margin:0 0 6px}
.mpde-note button{margin-top:4px}
.mpde-settings{padding:4px 16px 12px;gap:10px}
.mpde-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
@media(pointer:coarse){.mpde-tools :is(button,summary,label:has(input[type=checkbox])){min-height:34px}}
`;
