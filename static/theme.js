"use strict";
let savedTheme='system',hideVerdict=false;try{savedTheme=localStorage.getItem('voice-theme')||'system';hideVerdict=localStorage.getItem('voice-hide-verdict')==='1';}catch{}
document.documentElement.dataset.theme=savedTheme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):savedTheme;
if(hideVerdict)document.documentElement.dataset.hideVerdict='1';
