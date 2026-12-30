'use strict';
const glyphs={
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
 back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
 right:'<path d="m9 6 6 6-6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 tick:'<path stroke-width="3" d="m4 12 5 5L20 6"/>',
 mark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 edit:'<path d="m4 16 12-12q1.5-1.5 3 0l1 1q1.5 1.5 0 3L8 20l-5 1 1-5Zm10-10 4 4"/>',
 learn:'<path d="m3 11 8-7q1-1 2 0l8 7v8q0 2-2 2h-4v-6H9v6H5q-2 0-2-2Z"/>',
 gym:'<path d="m3 10 3-3 5 5m1-1 5-5 3 3-5 5m-4 1-4 4m-3-5 6 6m4-16 6 6M2 15l7 7M15 2l7 7"/><path d="m8 14 6-6m-4 8 6-6"/>',
 target:'<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="m11 13 8-8m-2-2v4h4"/>',
 review:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/><path d="M12 7v6l3 2"/>',
 stats:'<rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="3" width="4" height="18" rx="1"/><rect x="17" y="8" width="4" height="13" rx="1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/>',
 flag:'<path d="M5 22V3c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 sum:'<path d="M3 6h7M6.5 2v8m8-4H21M4 15l5 5m-5 0 5-5m5 0h7m-7 5h7"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
 spark:'<path d="M10 3c1 6 3 8 8 9-5 1-7 3-8 9-1-6-3-8-8-9 5-1 7-3 8-9Zm9-1v6m-3-3h6"/>',
 alert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4v.1"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 pen:'<path d="M3 21l2-10 10-6 4 4-6 10-10 2Zm11-16 3-3 5 5-3 3M3 21l7-7"/><circle cx="11" cy="13" r="1"/>',
 msg:'<path d="M7 19l-4 3V7q0-3 3-3h12q3 0 3 3v9q0 3-3 3ZM8 9h8m-8 5h5"/>',
 cards:'<rect x="8" y="3" width="12" height="16" rx="2"/><path d="m4 7-2 1 3 13 9 1m-3-13h6m-6 4h4"/>',
 fire:'<g stroke="none"><path fill="#FF682D" d="M13 1c1 6 8 8 8 14a9 9 0 1 1-18 0c0-3 2-6 4-8 0 2 1 3 2 3-1-3 1-7 4-9Z"/><path fill="#FFB821" d="M12 10c0 4-5 5-5 9a5 5 0 0 0 10-1c0-3-3-6-5-8Z"/><path fill="#FFEBA2" d="M12 16c0 2-2 2-2 4a2 2 0 0 0 4 0c0-1-1-3-2-4Z"/></g>',
 bolt:'<path stroke="#EC9411" stroke-width="1.3" fill="#FFC52E" d="M13 2 3 14h8l-1 8 11-13h-8l2-7Z"/>',
 star:'<path fill="#FFC541" stroke="#E99700" stroke-width="1.5" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
 medal:'<path d="M7 4h10v5c0 6-10 6-10 0V4Zm0 2H3q0 6 5 6m9-6h4q0 6-5 6m-4 2v6m-5 1h10"/>'
};
function ic(name,size=22,fill=false){
 return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round" fill="'+(fill?'currentColor':'none')+'">'+glyphs[name]+'</svg>';
}
const logo='<svg width="39" height="35" viewBox="0 0 46 38" aria-hidden="true"><circle cx="34" cy="8" r="5.6" fill="#FFB927"/><path fill="#56CAB0" d="M20 33 31 16q2-3 4 0L45 31q1 2-2 2Z"/><path fill="#008577" d="M1 30 16 4q2-4 5 0l9 15-8 14H3q-4 0-2-3"/><path fill="white" d="m12 18 6.5-11 6 10-5-2-3 3-2-2Z"/></svg>';
const pictures=[
 '<path fill="#FFD375" d="M4 10q10-2 16 2 6-4 16-2v21q-9-2-16 2-7-4-16-2Z"/><path fill="#fff" d="M4 7q8-2 16 2 7-4 16-2v21q-9-2-16 2-7-4-16-2Z"/><path d="M20 9v21M9 14l6 1m-6 4 6 1m10-5 6-1m-6 6 6-1" stroke="#9DDFD3" stroke-width="2.3" stroke-linecap="round"/><path fill="#FFAE32" d="M27 7v10l3-2 3 1V7Z"/>',
 '<rect x="7" y="4" width="26" height="32" rx="5" fill="#fff"/><rect x="11" y="8" width="18" height="8" rx="2" fill="#AAF0FF"/><path d="M13 21h4m-2-2v4m7-2h5m-14 6 4 4m-4 0 4-4m5 0h5m-5 4h5" stroke="#317FE4" stroke-width="2.4" stroke-linecap="round"/>',
 '<path fill="#FFC953" d="M15 14h18q5 0 5 6v9l-1 7-7-4H17q-4 0-4-4Z"/><path fill="white" d="M3 11q0-6 6-6h15q7 0 7 6v9q0 6-6 6H12l-8 5v-9Z"/><g fill="#8654CD"><circle cx="11" cy="16" r="2"/><circle cx="17" cy="16" r="2"/><circle cx="23" cy="16" r="2"/></g>',
 '<rect x="8" y="4" width="25" height="32" rx="4" fill="white"/><path d="M14 12h13m-13 6h13m-13 6h8" stroke="#FF9850" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="26" r="7.5" fill="#CCF7FF" stroke="#136C80" stroke-width="3"/><path d="m32 32 5 5" stroke="#136C80" stroke-width="4" stroke-linecap="round"/>'
];
function node(i,done){return done?ic('tick',30):'<svg viewBox="0 0 40 40" width="37" height="37" aria-hidden="true">'+pictures[i]+'</svg>';}
