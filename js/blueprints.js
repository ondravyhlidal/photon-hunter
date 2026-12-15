const crosshair=(x,y)=>`<path d="M${x-6} ${y}h12m-6-6v12"/>`;

function lensSide(item) {
  const {length,radius,rings}=item.instrument;
  const left=-length/2,right=length/2,half=radius*.69;
  return `<path d="M${left-12} -8h12v16h-12z M${left} ${-half*.75}l14 ${-half*.25}h${length-19}v${half*2}h-${length-19}l-14 ${-half*.25}z"/>
    ${rings.map(position=>`<path d="M${left+length*position} ${-half}v${half*2}m4-${half*2}v${half*2}"/>`).join('')}
    <ellipse cx="${right-5}" cy="0" rx="8" ry="${half}"/>
    <ellipse cx="${right-5}" cy="0" rx="4" ry="${half*.73}"/>`;
}

const telescopeViews={
  airy:{
    name:'REFRACTOR',
    side:`<path d="M-89 -5h19v10h-19z M-70 -8h13l9-5H51v26h-99l-9-5h-13z M51 -19h29v38H51z M72 -19v38"/>
      <path d="M-40 -13v26m6-26v26M37-13v26"/><path class="schematic-optic" d="M62-15q9 15 0 30M65-15q9 15 0 30"/>
      <path class="schematic-rays" d="M88-11H64L-73 0M88 11H64L-73 0"/>`,
    front:'<circle r="23"/><circle r="19"/><circle class="schematic-optic" r="15"/>'
  },
  spikes:{
    name:'NEWTONIAN',
    side:`<path d="M-83 -25H82v50H-83z M-88 -25h9v50h-9z M78 -28h8v56h-8z M-70 -25v50m45-50v50"/>
      <path d="M40-25v-8h24v8M44-33v-10h16v10M41-43h22v-5H41zM64-37h9v6h-9"/>
      <path class="schematic-optic" d="M-73 -20q-11 20 0 40M44 7 59-8"/>
      <path class="schematic-rays" d="M94-18H-74L49-1V-45M94 18H-74L55 1V-45"/>`,
    front:'<circle r="25"/><circle r="21"/><path class="schematic-optic" d="M-21 0h42M0-21v42"/><circle class="schematic-obstruction" r="6"/>'
  },
  donut:{
    name:'SCHMIDT–CASSEGRAIN',
    side:`<path d="M-55-27h109v54H-55z M-62-29h13v58h-13z M48-30h12v60H48z
      M-78-7h16V7h-16z M-84-9h6V9h-6z M-73 9v8h9v-8"/>
      <path d="M-60-4h52v8h-52z M-36 27h70v5h-70z"/>
      <path class="schematic-optic" d="M53-25v18m0 14v18M45-7q-8 7 0 14M-47-21q-7 8-7 16m0 10q0 8 7 16"/>
      <path class="schematic-rays" d="M70-19H-49L43-4-78 1M70 19H-49L43 4-78-1"/>`,
    front:'<circle r="28"/><circle r="23"/><circle class="schematic-obstruction" r="8"/><circle r="4"/>'
  }
};

function tube(item,x=180,y=68) {
  const profile=telescopeViews[item.shotStyle];
  return `<g class="schematic-part" transform="translate(${x} ${y})">${profile?.side??lensSide(item)}</g>`;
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

const itemViews={
  tracker:'<path d="M142 88h82v11h-82z M148 88l26-41h16l25 41 M169 45l24-16 21 29-24 16z M185 99v13m-29 5h58"/><circle cx="179" cy="69" r="10"/>',
  harmonic:'<path d="M145 43h77v13h-77z M162 56h45v38h-45z M151 94h67v13h-67z M181 108v10m-26 0h54"/><circle cx="199" cy="74" r="19"/><circle cx="199" cy="74" r="10"/>',
  'direct-drive':'<path d="M142 38h84v14h-84z M162 51v24l-12 12v13h70V87l-14-12V51M184 100v11m-34 5h68"/><circle cx="184" cy="69" r="23"/><circle cx="184" cy="69" r="13"/><circle cx="184" cy="69" r="6"/>',
  cooler:'<path d="M141 41h78v57h-78z M140 44h-9v50h9m88-50h-9m9 0v50h-9"/><circle cx="180" cy="69" r="22"/><circle cx="180" cy="69" r="4"/><path d="M180 64q-14-4-10-13 12 1 14 14m1 4q4-14 13-10-1 12-14 14m-4 1q14 4 10 13-12-1-14-14m-1-4q-4 14-13 10 1-12 14-14"/>',
  heater:'<ellipse cx="176" cy="66" rx="43" ry="25"/><ellipse cx="176" cy="66" rx="35" ry="17"/><path d="M211 80q25 12 24 24h21m-4-4v8h9v-8z"/>',
  guide:'<path d="M123 54h94v24h-94z M111 58h12v16h-12z M139 54v24m57-24v24m-56 0v14h54V78"/><ellipse cx="216" cy="66" rx="7" ry="12"/><path d="M224 83h20m-10-10v20"/>',
  focus:'<path d="M137 52h55v39h-55zM192 60h25v23h-25zm26 5h12v13h-12zM145 53v38m9-38v38m9-38v38m9-38v38"/><circle cx="180" cy="71" r="5"/>',
  'cable-management':'<path d="M124 53h21v17h-21z M211 74h21v17h-21z M145 61h49a16 16 0 0 1 0 32h-32a16 16 0 0 1 0-32m32 21h17M167 55v13m14-13v13m-14 19v13m14-13v13"/>',
  'power-box':'<rect x="125" y="46" width="110" height="48" rx="4"/><path d="M135 57h22v11h-22zM165 76h12m5 0h12m5 0h12m5 0h12"/><circle cx="185" cy="61" r="4"/><circle cx="200" cy="61" r="4"/><circle cx="215" cy="61" r="4"/>',
  battery:'<path d="M128 46h104v49H128z M138 38h16v8m55-8h14v8m-73 21v16m-8-8h16m48 0h15"/>',
  'power-bank':'<path d="M123 50h117v42H123z M133 57h35v11h-35zm66 2h13v6h-13zm19 0h13v6h-13zM138 80h86"/>',
  'dark-calibration':'<path d="M140 32h80v72h-80z M150 42h60v52h-60z"/><path class="schematic-optic" d="M165 55h3m12 24h3m13-16h3m-44 20h3"/>',
  'flat-calibration':'<path d="M140 32h80v72h-80z M150 42h60v52h-60z"/><circle class="schematic-optic" cx="180" cy="68" r="20"/><circle cx="180" cy="68" r="11"/>'
};

export function catalogueDrawing(item,category) {
  const wheelHoles=category==='wheels'?Array.from({length:item.positions},(_,i)=>{
    const angle=i*2*Math.PI/item.positions-Math.PI/2;
    return `<circle cx="${180+23*Math.cos(angle)}" cy="${68+23*Math.sin(angle)}" r="7"/>`;
  }).join(''):'';
  const profile=item.instrument?telescopeViews[item.shotStyle]:null;
  const telescopeInset=profile?`<g class="schematic-part" transform="translate(296 67)">${profile.front}</g>
    <g class="schematic-label"><text x="40" y="126">${profile.name}</text><text x="296" y="108" text-anchor="middle">FRONT VIEW</text></g>`:'';
  const filterColor=category==='filters'?` style="stroke:${item.color}"`:'';
  const illustration=item.instrument?tube(item,profile?153:180):`<g class="schematic-part"${filterColor}>${itemViews[item.id]??partViews[category]??''}${wheelHoles}</g>`;
  return `<svg class="optic-illustration blueprint" viewBox="0 0 360 134" role="img" aria-label="Illustration of the ${item.instrument?.name??item.name}">
    <g class="schematic-lines"><path d="M28 34V18h16m272 0h16v16M28 100v16h16m288-16v16h-16M46 68h268M180 18v100"/>${crosshair(43,68)}${crosshair(317,68)}</g>
    ${illustration}
    <g class="schematic-measure"><path d="${profile?'M66 100v11m174-11v11M66 106h174m-167-4-7 4 7 4m160-8 7 4-7 4':'M91 100v11m178-11v11M91 106h178m-171-4-7 4 7 4m164-8 7 4-7 4'}"/></g>
    ${telescopeInset}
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
