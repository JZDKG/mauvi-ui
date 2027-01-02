import{r as s,u as Be,P as Ie,j as t,C as Pe}from"./index-DIXEUjx5.js";const Ae=`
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
`;function ye(){return t.jsx("svg",{className:"mpde__spinner",viewBox:"0 0 16 16",children:Array.from({length:8},(u,h)=>t.jsx("line",{x1:"8",y1:"1.75",x2:"8",y2:"4.75",transform:`rotate(${h*45} 8 8)`,style:{animationDelay:(h-8)*100+"ms"}},h))})}function we(){return t.jsxs("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:[t.jsx("path",{d:"M13 8a5 5 0 1 1-1.6-3.7"}),t.jsx("path",{d:"M13 3v2.6h-2.6"})]})}function Le({state:u,n:h}){return u==="active"?t.jsx(ye,{}):u==="done"||u==="failed"?t.jsx("svg",{viewBox:"0 0 16 16",className:"mpde__mark",children:u==="failed"?t.jsx("path",{d:"M8 4.2v4.4M8 11.6h.01"}):t.jsx("path",{d:"M4.2 8.4 6.8 11l5-5.6",pathLength:"1",className:"mpde__draw"})}):t.jsx("span",{className:"mpde__num",children:h})}const Te=(u,h,$)=>{const E=u.slice();return E.splice($,0,...E.splice(h,1)),E};function Ye({title:u,estimate:h,steps:$,defaultSteps:E=[],status:Q="draft",onChange:F,onRun:Y,onRetry:oe,onCancel:pe,locale:ke,className:se,heading:je,fields:M,tools:Ne,locked:me,blocked:Me,onEditing:H}){var _e;const V=ke==="zh",d=(e,a)=>V?a:e,[Ce,$e]=s.useState(E),p=$??Ce,l=p.length,b=Q==="draft",c=!!me||!b||!!$&&!F,[Ee,w]=s.useState(""),[x,z]=s.useState(),[D,K]=s.useState(""),[W,X]=s.useState(),[_,Z]=s.useState(),[i,q]=s.useState(),ee=s.useRef(null),le=s.useRef(null),te=s.useId(),R=Be(),j=()=>{var e;return Array.from(((e=ee.current)==null?void 0:e.children)??[])},S=e=>{$||$e(e),F==null||F(e)},ze=s.useRef(0),U=s.useRef(void 0),De=JSON.stringify(p.map(e=>e.id)),ae=s.useRef(new Map),re=s.useRef(null);s.useLayoutEffect(()=>{var o;const e=j(),a=re.current??ae.current,n=new Map(p.map((m,f)=>[m.id,e[f].offsetTop]));!R&&n.size===a.size&&p.forEach((m,f)=>{var k,r;const N=(a.get(m.id)??0)-e[f].offsetTop;N&&a.has(m.id)&&((r=(k=e[f]).animate)==null||r.call(k,[{offset:0,transform:"translateY("+N+"px)"},{offset:1,transform:"none"}],{duration:420,easing:Ie("out"),fill:"backwards"}))}),ae.current=n,re.current=null,U.current&&((o=e[p.findIndex(m=>m.id===U.current)])==null||o.focus({preventScroll:!0}),U.current=void 0)},[De]),s.useEffect(()=>{c&&(q(void 0),z(void 0),Z(void 0),K(""))},[c]),s.useEffect(()=>{if(!W)return;const e=setTimeout(()=>X(void 0),R?0:1500);return()=>clearTimeout(e)},[W,R]);const ce=s.useRef({steps:p,change:S});s.useLayoutEffect(()=>{ce.current={steps:p,change:S}}),s.useEffect(()=>{if(!_||c)return;const e=setTimeout(()=>{const a=ce.current;Z(void 0),a.steps.some(n=>n.id===_)&&a.change(a.steps.filter(n=>n.id!==_))},R?0:270);return()=>clearTimeout(e)},[_,c,R]),s.useLayoutEffect(()=>{H==null||H(!!x||!!D.trim()||!!_||!!i)},[x,D,_,i,H]);function ue(e){var o;if(c||_||M&&l===1)return;const a=j(),n=a[e];n.style.height=n.offsetHeight+"px",n.offsetHeight,(o=a[e+1]??a[e-1]??le.current)==null||o.focus({preventScroll:!0}),X(void 0),Z(p[e].id),w(d("Removed “"+p[e].title+"”","已删除“"+p[e].title+"”"))}function he(e,a,n=!0){if(e===a||a<0||a>=l||c)return;const o=p[e];if(n){const m=j();ae.current=new Map(p.map((f,N)=>[f.id,m[N].offsetTop])),U.current=o.id}S(Te(p,e,a)),w(d(`Moved “${o.title}” to position ${a+1} of ${l}`,`“${o.title}”已移至第 ${a+1} 项，共 ${l} 项`))}function xe(e,a,n){const o=x==null?void 0:x.value.trim();x&&(z(void 0),a&&o&&o!==p[e].title&&!c&&(S(p.map((m,f)=>f===e?{...m,title:o}:m)),w(d("Renamed to “"+o+"”","已改名为“"+o+"”"))),n&&requestAnimationFrame(()=>{var m;return(m=j()[e])==null?void 0:m.focus({preventScroll:!0})}))}function Re(){const e=D.trim();if(!e||c)return;let a;do a=te+"-"+ ++ze.current;while(p.some(n=>n.id===a));K(""),X(a),S([...p,{id:a,title:e}]),w(d(`Added “${e}” as step ${l+1}`,`已添加第 ${l+1} 项“${e}”`))}function J(e){var n;if(!i)return;const a=j();if(e&&((n=p[i.from])==null?void 0:n.id)===i.id&&i.to!==i.from){re.current=new Map(p.map((o,m)=>[o.id,a[m].getBoundingClientRect().top-ee.current.getBoundingClientRect().top]));for(const o of a)o.style.transition="none",o.style.transform="",o.offsetHeight,o.style.transition="";he(i.from,i.to,!1)}q(void 0)}const B=p.findIndex(e=>e.status==="failed"),ie=p.findIndex(e=>e.status==="active"),g=b?"draft":B>=0?"failed":Q,y=g==="running",O=ie>=0?ie:p.findIndex(e=>!e.status||e.status==="pending"),[I,ne]=s.useState(0),C=s.useRef({start:0,resumed:0,active:"",at:0,durations:new Map}),de=((_e=p[ie])==null?void 0:_e.id)??"";s.useLayoutEffect(()=>{const e=C.current,a=Date.now();if(b){e.start=0,e.active="",e.durations.clear(),ne(0);return}if((!e.start||y&&A.current.phase==="done")&&(e.start=a,e.durations.clear(),w(d("Running plan","正在运行计划"))),y&&(!e.resumed||A.current.phase!==g)&&(e.resumed=a),de!==e.active&&(e.active&&e.durations.set(e.active,(a-e.at)/1e3),e.at=a,e.active=de),ne(a),y){const n=setInterval(()=>ne(Date.now()),50);return()=>clearInterval(n)}},[g,de]);const Se=y?I-(I-C.current.resumed)%100:I,P=Math.max(1,Math.round((Se-C.current.start)/1e3))+"s",A=s.useRef({phase:g,steps:p});s.useEffect(()=>{g==="done"&&A.current.phase!=="done"?w(d("Plan done in "+P,"计划完成，用时 "+P)):b||p.forEach((e,a)=>{var n;e.status!==((n=A.current.steps.find(o=>o.id===e.id))==null?void 0:n.status)&&(e.status==="done"&&w(d(`Step ${a+1} done: ${e.title}`,`第 ${a+1} 步完成，${e.title}`)),e.status==="failed"&&w(d(`Step ${a+1} failed: ${e.title}`,`第 ${a+1} 步失败，${e.title}`)+(e.error?". "+e.error:"")))}),A.current={phase:g,steps:p}},[p,g]);const fe=y?d(`Running · ${O<0?l:O+1} of ${l}`,`运行中 · ${O<0?l:O+1} / ${l}`):B>=0?d(`Stopped · step ${B+1} failed`,`已停止 · 第 ${B+1} 步失败`):d("Done in "+P,"已完成 · "+P);return t.jsxs(t.Fragment,{children:[t.jsx(Pe,{name:"plan-draft-editor",css:Ae}),t.jsxs("div",{className:"mpde mui-anim"+(se?" "+se:""),"data-status":Q,"data-dragging":i?"":void 0,children:[t.jsxs("div",{className:"mpde__card",children:[t.jsxs("div",{className:"mpde__head",children:[t.jsxs("div",{className:"mpde__meta",children:[t.jsxs("span",{className:"mpde__state",children:[t.jsx("span",{className:"mpde__state-icon","aria-hidden":"true",children:t.jsxs("svg",{viewBox:"0 0 16 16",children:[t.jsx("path",{d:"M6.5 4.5h7M6.5 8h7M6.5 11.5h7"}),[4.5,8,11.5].map(e=>t.jsx("circle",{cx:"3.25",cy:e,r:".6"},e))]})}),t.jsxs("span",{className:"mpde__state-label",children:[V?"计划 · ":"Plan · ",l," ",V?"步":l===1?"step":"steps"]})]}),h&&b&&t.jsxs("span",{className:"mpde__estimate",title:h,children:[t.jsxs("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:[t.jsx("circle",{cx:"8",cy:"8",r:"6"}),t.jsx("path",{d:"M8 5v3.2l2 1.3"})]}),t.jsxs("span",{children:[t.jsx("span",{className:"mpde__sr",children:d("Estimated time ","预计用时 ")}),h]})]})]}),je??(u&&t.jsx("h3",{className:"mpde__title",dir:"auto",children:u}))]}),t.jsx("p",{id:te,className:"mpde__sr",children:d("Press Enter to rename, Alt plus arrow keys to move, Delete to remove.","回车重命名，Alt 加方向键移动，Delete 删除。")}),t.jsx("ol",{ref:ee,className:"mpde__list","aria-label":u?d("Plan: ","计划，")+u:d("Plan","计划"),children:p.map((e,a)=>{const n=b?void 0:e.status??"pending",o=a+1,m=(x==null?void 0:x.id)===e.id,f=(i==null?void 0:i.id)===e.id,N=i&&i.boxes.length===l?f?i.dy:a>i.from&&a<=i.to?-i.boxes[i.from].height:a<i.from&&a>=i.to?i.boxes[i.from].height:0:0,k=e.duration??(n==="active"?I-C.current.at<100?0:(I-C.current.at)/1e3:C.current.durations.get(e.id));return t.jsxs("li",{className:"mpde__step",tabIndex:c||m?void 0:0,"aria-describedby":c?void 0:te,"aria-current":n==="active"?"step":void 0,"data-step":n,"data-dragging":f?"":void 0,"data-enter":W===e.id?"":void 0,"data-removing":_===e.id?"":void 0,style:N?{transform:"translateY("+N+"px)"}:void 0,onDoubleClick:r=>{!c&&!r.target.closest("button,input,textarea,select,details,label,.mpde-tools")&&z({id:e.id,value:e.title})},onKeyDown:r=>{var v;if(r.key==="Escape"&&i){J(!1);return}if(!(c||r.target!==r.currentTarget||r.nativeEvent.isComposing)){if(r.key==="Enter")z({id:e.id,value:e.title});else if(r.key==="Delete")ue(a);else if(r.key==="ArrowDown"||r.key==="ArrowUp"){const L=a+(r.key==="ArrowDown"?1:-1);r.altKey?he(a,L):(v=j()[L])==null||v.focus()}else return;r.preventDefault()}},children:[!c&&t.jsx("span",{className:"mpde__grip","aria-hidden":"true",title:d("Drag to reorder","拖动排序"),onPointerDown:r=>{r.button!==0||!r.isPrimary||_||(r.preventDefault(),r.currentTarget.setPointerCapture(r.pointerId),q({id:e.id,pointer:r.pointerId,from:a,to:a,start:r.clientY,dy:0,boxes:j().map(v=>v.getBoundingClientRect())}))},onPointerMove:r=>{if(!i||r.pointerId!==i.pointer||i.boxes.length!==l)return;const v=r.clientY-i.start,L=i.boxes[i.from],ge=L.top+L.height/2+v;let T=i.from;i.boxes.forEach((ve,G)=>{const be=ve.top+ve.height/2;G<i.from&&ge<be&&(T=Math.min(T,G)),G>i.from&&ge>be&&(T=Math.max(T,G))}),q({...i,dy:v,to:T})},onPointerUp:()=>J(!0),onPointerCancel:()=>J(!1),onLostPointerCapture:()=>J(!1),children:t.jsx("svg",{viewBox:"0 0 16 16",children:[4,8,12].map(r=>[6,10].map(v=>t.jsx("circle",{cx:v,cy:r,r:"1.1"},v+"-"+r)))})}),t.jsx("span",{className:"mpde__marker","aria-hidden":"true",children:t.jsx(Le,{state:n,n:o},n)}),t.jsxs("div",{className:"mpde__main",children:[m?t.jsx("input",{className:"mpde__edit",dir:"auto","aria-label":d("Rename step "+o,"重命名第 "+o+" 步"),autoFocus:!0,onFocus:r=>r.target.select(),value:x.value,onChange:r=>z({...x,value:r.target.value}),onBlur:()=>xe(a,!0,!1),onKeyDown:r=>{r.nativeEvent.isComposing||(r.key==="Enter"||r.key==="Escape")&&(r.preventDefault(),xe(a,r.key==="Enter",!0))}}):t.jsx("span",{className:"mpde__name",dir:"auto",children:e.title}),(e.detail||e.tool)&&t.jsxs("span",{className:"mpde__sub",children:[e.detail&&t.jsx("span",{className:"mpde__detail",dir:"auto",children:e.detail}),e.tool&&t.jsx("code",{className:"mpde__tool",title:e.tool,children:e.tool})]}),M==null?void 0:M(e.id,a),n&&t.jsx("span",{className:"mpde__sr",children:", "+{done:d("Done","完成"),active:d("In progress","执行中"),failed:d("Failed","失败"),skipped:d("Skipped","已跳过"),pending:d("Pending","等待中")}[n]}),n==="failed"&&t.jsxs("span",{className:"mpde__fail",children:[e.error&&t.jsx("span",{className:"mpde__error",dir:"auto",children:e.error}),oe&&t.jsxs("button",{type:"button",className:"mpde__retry",onClick:()=>oe(e.id),children:[t.jsx(we,{}),d("Retry from here","从这里重试")]})]})]}),t.jsxs("span",{className:"mpde__aside",children:[!c&&(!M||l>1)&&t.jsx("button",{type:"button",className:"mpde__remove","aria-label":d("Remove step "+o+": ","删除第 "+o+" 步，")+e.title,onClick:()=>ue(a),children:t.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:t.jsx("path",{d:"M4.5 4.5l7 7M11.5 4.5l-7 7"})})}),n==="active"&&t.jsx("span",{className:"mpde__time","aria-hidden":"true",children:(k==null?void 0:k.toFixed(1))+"s"},"active"),n==="done"&&k!=null&&t.jsxs("span",{className:"mpde__time",children:[t.jsx("span",{className:"mpde__sr",children:d("took ","用时 ")}),k.toFixed(1)+"s"]},"done")]}),o<l&&t.jsx("span",{className:"mpde__rail","aria-hidden":"true"})]},e.id)})}),t.jsx("div",{className:"mpde__tail",inert:c,children:t.jsx("div",{className:"mpde__tail-inner",children:t.jsxs("label",{className:"mpde__add",children:[t.jsx("span",{className:"mpde__add-icon","aria-hidden":"true",children:t.jsx("svg",{viewBox:"0 0 16 16",children:t.jsx("path",{d:"M8 4.5v7M4.5 8h7"})})}),t.jsx("input",{ref:le,placeholder:d("Add step","添加步骤"),"aria-label":d("Add a step at the end","在末尾添加步骤"),enterKeyHint:"done",value:D,onChange:e=>K(e.target.value),onKeyDown:e=>{e.nativeEvent.isComposing||(e.key==="Enter"&&(e.preventDefault(),Re()),e.key==="Escape"&&K(""))}})]})})}),Ne,t.jsxs("div",{className:"mpde__foot","data-phase":g,children:[b?t.jsx("span",{className:"mpde__hint","aria-hidden":"true",children:d("Drag to reorder · double-click to rename","拖动排序 · 双击重命名")}):t.jsxs("span",{className:"mpde__status",children:[t.jsx("span",{className:"mpde__status-icon","aria-hidden":"true",children:y?t.jsx(ye,{}):t.jsxs("svg",{viewBox:"0 0 16 16",className:"mpde__badge",children:[t.jsx("circle",{cx:"8",cy:"8",r:"7"}),B>=0?t.jsx("path",{d:"M8 4.8v3.8M8 11.2h.01"}):t.jsx("path",{d:"M5.2 8.2 7.1 10l3.7-4",pathLength:"1",className:"mpde__draw"})]})}),t.jsx("span",{className:"mpde__status-label"+(y?" mpde__shimmer":""),"data-text":fe,children:fe})]}),y&&t.jsx("span",{className:"mpde__elapsed","aria-hidden":"true",children:P}),b?t.jsxs("span",{className:"mpde__actions",children:[pe&&t.jsx("button",{type:"button",className:"mpde__btn mpde__btn--secondary",onClick:()=>pe(),children:d("Cancel","取消")}),Y&&t.jsxs("button",{type:"button",className:"mpde__btn mpde__btn--primary",disabled:!!me||!!Me||!l||!!D.trim(),onClick:()=>Y(p.filter(e=>e.id!==_)),children:[M?d("Confirm and run","确认并执行"):d("Run plan","运行计划"),t.jsx("svg",{viewBox:"0 0 16 16","aria-hidden":"true",children:t.jsx("path",{d:"M5.5 3.8v8.4L12 8z"})})]})]}):g==="done"&&Y?t.jsx("span",{className:"mpde__actions",children:t.jsxs("button",{type:"button",className:"mpde__btn mpde__btn--secondary mpde__again",onClick:()=>Y(p.slice()),children:[t.jsx(we,{}),d("Run again","再次运行")]})}):null]},g)]}),t.jsx("p",{className:"mpde__sr",role:"status","aria-live":"polite",children:Ee})]})]})}export{Le as M,Ye as S,Ae as d};
