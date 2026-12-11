const crosshair=(x,y)=>`<path d="M${x-6} ${y}h12m-6-6v12"/>`;

function tube(item,x=180,y=68) {
  const {length,radius,rings}=item.instrument;
  const left=x-length/2,right=x+length/2;
  const half=radius*.69;
  return `<g class="schematic-part">
    <path d="M${left-12} ${y-8}h12v16h-12z M${left} ${y-half*.75}l14 ${-half*.25}h${length-19}v${half*2}h-${length-19}l-14 ${-half*.25}z"/>
    ${rings.map(position=>`<path d="M${left+length*position} ${y-half}v${half*2}m4-${half*2}v${half*2}"/>`).join('')}
    <ellipse cx="${right-5}" cy="${y}" rx="8" ry="${half}"/>
    <ellipse cx="${right-5}" cy="${y}" rx="4" ry="${half*.73}"/>
    ${['spikes','donut'].includes(item.shotStyle)?`<ellipse cx="${right-5}" cy="${y}" rx="2.5" ry="${half*.23}"/>`:''}
  </g>`;
}

const partViews={
  mounts:'<path d="M126 45h108v17H126zM164 62v18l-17 15h65l-17-15V62M179 83l-29 31m31-31 31 31m-32-20v22"/><circle cx="181" cy="72" r="13"/><circle cx="181" cy="72" r="5"/>',
  cameras:'<path d="M130 32h95v76h-95zM138 40h79v60h-79zM164 54h34v32h-34zM137 52h15m-15 10h15m-15 10h15m-15 10h15m61-30h14m-14 10h14m-14 10h14m-14 10h14"/>',
  filters:'<circle cx="180" cy="68" r="36"/><circle cx="180" cy="68" r="29"/><path d="M160 75l27-27m-20 34 27-27m-20 34 27-27"/>',
  wheels:'<circle cx="180" cy="68" r="39"/><circle cx="180" cy="68" r="5"/><path d="M175 28v-6h10v6"/>',
  accessories:'<path d="M121 43h116v54H121zM132 53h55v32h-55zM200 52h26v6h-26zM200 64h26v6h-26zM200 76h26v6h-26z"/><path d="M137 98v9m15-9v9m15-9v9m15-9v9m15-9v9m15-9v9"/>',
  power:'<path d="M131 35h-9v66h116V35h-9m-80 0V25h62v10M131 39h98v55h-98zM139 46h42v16h-42z"/><circle cx="201" cy="69" r="7"/><circle cx="220" cy="69" r="5"/><path d="M140 79h42m-42 6h42"/>',
  processing:'<path d="M146 36h68v64h-68zM156 46h48v44h-48zM151 36V26m12 10V26m12 10V26m12 10V26m12 10V26m9 10V26m-62 73v11m13-11v11m13-11v11m13-11v11m13-11v11m13-11v11"/><path d="M160 74h11l5-13 9 20 5-12h11"/>'
};

export function catalogueDrawing(item,category) {
  const wheelHoles=category==='wheels'?Array.from({length:item.positions},(_,i)=>{
    const angle=i*2*Math.PI/item.positions-Math.PI/2;
    return `<circle cx="${180+23*Math.cos(angle)}" cy="${68+23*Math.sin(angle)}" r="7"/>`;
  }).join(''):'';
  const illustration=item.instrument?tube(item):`<g class="schematic-part">${partViews[category]??''}${wheelHoles}</g>`;
  return `<svg class="optic-illustration blueprint" viewBox="0 0 360 134" role="img" aria-label="Illustration of the ${item.instrument?.name??item.name}">
    <g class="schematic-lines"><path d="M28 34V18h16m272 0h16v16M28 100v16h16m288-16v16h-16M46 68h268M180 18v100"/>${crosshair(43,68)}${crosshair(317,68)}</g>
    ${illustration}
    <g class="schematic-measure"><path d="M91 100v11m178-11v11M91 106h178m-171-4-7 4 7 4m164-8 7 4-7 4"/></g>
  </svg>`;
}

export function rigDrawing(optic,mount) {
  return `<svg class="rig-drawing blueprint" viewBox="0 0 440 174" role="img" aria-label="Side elevation of the active optical rig">
    <g class="schematic-lines"><path d="M24 37V19h18m356 0h18v18M24 138v18h18m374-18v18h-18M38 61h364M220 19v136M52 147h336"/>${crosshair(37,61)}${crosshair(403,61)}</g>
    ${optic?tube(optic,220,61):'<path class="schematic-measure" d="M159 45h122v32H159z" stroke-dasharray="4 5"/>'}
    ${mount?`<g class="schematic-part"><path d="M192 87h56v11h-56zM207 98v19h26V98m-13 19-30 30m30-30 30 30m-30-30v30"/><circle cx="220" cy="106" r="9"/><circle cx="220" cy="106" r="3"/></g>`:''}
    <g class="schematic-measure"><path d="M114 36l22 18m151 23 37 21h49M237 111h92M105 128h73l23-18"/></g>
    <g class="schematic-label"><text x="50" y="34">OPTICAL AXIS</text><text x="332" y="94">OTA</text><text x="334" y="116">DRIVE</text></g>
  </svg>`;
}
