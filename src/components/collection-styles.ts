// The inbox uses the shorter Inter fallback stack of the public layout switch.
export const toolbarBase = `
:where(.mih,.mqh){container-type:inline-size;width:100%;min-width:0;text-align:left;font:var(--mui-weight-regular) 13px/20px var(--mui-reference-font);color:var(--mui-muted);-webkit-font-smoothing:antialiased}
.mih{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
:is(.mih,.mqh) *{box-sizing:border-box}
:where(.mih,.mqh) button{margin:0;padding:0;border:0;background:none;font:inherit;color:inherit;text-align:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
:is(.mih,.mqh) button:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
:is(.mih,.mqh) svg{display:block;flex:none}
@media(prefers-reduced-motion:reduce){:is(.mih,.mqh) *{transition:none!important;animation:none!important}}
`;
