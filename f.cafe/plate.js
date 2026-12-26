// Assiette en porcelaine inspirée de la vaisselle du café
function plate(src,id,cls){
 const B='#1d3f9e',P=[],n=48;
 for(let i=0;i<=n*2;i++){const a=i*Math.PI/n,r=i%2?452:466;P.push([500+r*Math.cos(a),500+r*Math.sin(a)])}
 let d='M'+P[0];d='M'+[(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2];P.push(P[1]);for(let i=1;i<P.length-1;i++){const m=[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];d+=`Q${P[i]} ${m}`}
 let mo='';
 for(let k=0;k<8;k++){const g=k%2?
  `<g fill="${B}"><path d="M0-22 9-7 24 0 9 7 0 22-9 7-24 0-9-7Z"/><circle cx="-36" r="4"/><circle cx="36" r="4"/></g>`:
  `<g fill="none" stroke="${B}" stroke-width="5"><rect x="-13" y="-13" width="26" height="26" transform="rotate(45)"/><path d="M-9 0H9M0-9V9"/></g><g fill="${B}">${[0,90,180,270].map(r=>`<g transform="rotate(${r+45})"><path d="M23-8h9v-6h9v28h-9v-6h-9z"/></g>`).join('')}</g>`;
  mo+=`<g transform="rotate(${k*45+22.5} 500 500) translate(500 86)">${g}</g>`}
 return `<svg class="${cls||''}" viewBox="0 0 1000 1000" aria-hidden="true"><defs><radialGradient id="g${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#f3f2ee"/><stop offset="1" stop-color="#cfd2dc"/></radialGradient><clipPath id="c${id}"><circle cx="500" cy="500" r="352"/></clipPath><radialGradient id="s${id}"><stop offset=".86" stop-color="#0a0d2a" stop-opacity="0"/><stop offset="1" stop-color="#0a0d2a" stop-opacity=".45"/></radialGradient></defs>
 <circle cx="500" cy="500" r="494" fill="url(#g${id})"/><g class="rim"><path d="${d}" fill="none" stroke="${B}" stroke-width="6"/><circle cx="500" cy="500" r="484" fill="none" stroke="${B}" stroke-width="3"/>${mo}</g>
 <circle cx="500" cy="500" r="362" fill="#fff"/><g clip-path="url(#c${id})"><image href="${src}" x="146" y="146" width="708" height="708" preserveAspectRatio="xMidYMid slice"/><circle cx="500" cy="500" r="352" fill="url(#s${id})"/></g></svg>`}
const FP='M0 0H165V59H146L140 26H72V73H97L101 53H116V119H101L97 98H72V147H89V172H0V147H20V26H0ZM136 142H167V172H136Z';
const F=(c)=>`<svg class="${c||'F'}" viewBox="0 0 167 172" aria-hidden="true"><path fill="currentColor" d="${FP}"/></svg>`;
