import{D as e,E as t,F as n,I as r,L as i,M as a,N as o,O as s,P as ee,S as c,T as te,b as ne,c as l,d as re,h as ie,i as ae,j as u,m as oe,n as se,o as d,p as ce,r as le,s as ue,t as f,x as de}from"./dice-CWNsHAeq.js";var fe=`mythic-dice:sound`,pe=`/audio/dice-roll.mp3`,p=null,me=null,he=null;function ge(){try{return localStorage.getItem(fe)!==`off`}catch{return!0}}function _e(e){try{localStorage.setItem(fe,e?`on`:`off`)}catch{}}async function ve(){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return null;if(p||=new e,p.state===`suspended`)try{await p.resume()}catch{return null}return p}async function ye(e){return me||(he||=fetch(d(pe)).then(e=>e.arrayBuffer()).then(t=>e.decodeAudioData(t)).then(e=>(me=e,e)).catch(()=>(he=null,null)),he)}function be(e=.7){if(typeof Audio<`u`)try{let t=new Audio(d(pe));t.volume=e,t.playbackRate=.95+Math.random()*.1,t.play().catch(()=>{})}catch{}}async function xe(e=1){if(!ge())return;let t=await ve();if(!t){be();return}let n=await ye(t);if(!n){be();return}let r=Math.min(3,Math.max(1,Math.ceil(e/2))),i=t.currentTime+.005;for(let e=0;e<r;e++){let r=t.createBufferSource();r.buffer=n,r.playbackRate.value=.94+Math.random()*.12;let a=t.createGain();a.gain.value=e===0?.75:.45,r.connect(a),a.connect(t.destination),r.start(i+e*.075)}}async function Se(){await xe(1)}var Ce=document.querySelector(`#app`),we=`
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
`,Te=`
  <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
`,Ee=`
  <svg id="token-shield" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3L4.5 6v5.5c0 4.7 3.2 8.7 7.5 10 4.3-1.3 7.5-5.3 7.5-10V6L12 3z" />
    <path d="M12 7v9M8.5 10.5h7" />
  </svg>
`,De=`
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2.2" />
    <line x1="12" y1="2" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="22" />
    <line x1="2" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="22" y2="12" />
  </svg>
`,Oe=`
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5a1 1 0 0 0 0-2h-9a1 1 0 0 0 0 2H8a1 1 0 0 1 1 1z" />
  </svg>
`,ke=`
  <svg class="dmg-sword" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M14.5 17.5L3 6V3h3l11.5 11.5" />
    <path d="M13 19l6-6" />
    <path d="M16 16l4 4" />
    <path d="M19 21l2-2" />
    <path d="M9.5 17.5L21 6V3h-3L6.5 14.5" />
    <path d="M11 19l-6-6" />
    <path d="M8 16l-4 4" />
    <path d="M5 21l-2-2" />
  </svg>
`,Ae=`
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
    <path d="M3 18h18v2H3v-2zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3z" />
  </svg>
`;Ce.innerHTML=`
  <main>
    <header class="topbar">
      <h1><span class="title-fleuron" aria-hidden="true">◆</span>Mythic Dice</h1>
      <div class="topbar-controls">
        <div class="scale-group" role="group" aria-label="Die size">${ae.map(e=>`
    <button
      type="button"
      class="scale-btn"
      data-scale="${e.id}"
      aria-pressed="false"
      title="Die size: ${e.label}"
    >${e.label}</button>
  `).join(``)}</div>
        <button id="sound-toggle" type="button" class="icon-btn" aria-label="Toggle roll sound" title="Toggle roll sound"></button>
      </div>
    </header>

    <div class="knight-bar">
      <button id="attach" type="button" class="knight-attach-btn" disabled>
        <span class="knight-medallion" aria-hidden="true">
          <img id="token-avatar" alt="" hidden />
          <video id="token-video" autoplay loop muted playsinline disablepictureinpicture hidden></video>
          ${Ee}
        </span>
        <span class="knight-copy">
          <span id="token-label" class="knight-name">Connecting…</span>
          <span id="token-sublabel" class="knight-sub">Owlbear Rodeo</span>
        </span>
      </button>
      <button
        id="locate-token"
        type="button"
        class="icon-btn knight-locate-btn"
        aria-label="Locate attached token on map"
        title="Locate attached token on map"
        hidden
      >${De}</button>
    </div>

    <div class="pigment-row">
      <div class="color-bar" role="group" aria-label="Die color">${f.map((e,t)=>`
    <button
      type="button"
      class="swatch"
      data-color="${e.id}"
      style="--swatch: ${e.swatch}"
      aria-label="${e.pigment} (${e.label})"
      aria-pressed="false"
      title="${e.pigment} · ${e.label} (${t+1})"
    ></button>
  `).join(``)}</div>
      <span id="pigment-name" class="pigment-nameplate"></span>
    </div>

    <div class="dice">${le.map(e=>`
    <button
      type="button"
      class="die"
      data-die="${e}"
      title="Click to roll ${e} · Right-click or Shift+click to queue"
      disabled
    >
      <img alt="${e}" width="512" height="512" />
      <span class="die-label" aria-hidden="true">${e}</span>
      <span class="pool-badge" hidden></span>
    </button>
  `).join(``)}</div>

    <div id="pool-tray" class="pool-tray">
      <div id="pool-idle" class="pool-idle">
        <span class="pool-hint">Right-click or Shift+click to pool</span>
        <button id="roll-again" type="button" class="pool-again-btn" hidden></button>
      </div>
      <div id="pool-active" class="pool-active" hidden>
        <ul id="pool-chips" class="pool-chips" role="list" aria-label="Queued dice pool"></ul>
        <div class="pool-controls">
          <button
            id="pin-pool"
            type="button"
            class="pool-pin-btn"
            aria-pressed="false"
            title="Keep Arms — keep this pool after rolling"
          >${Oe}<span id="pin-pool-label">Keep</span></button>
          <button id="roll-pool" type="button" class="pool-roll-btn">Roll Pool</button>
          <button id="clear-pool" type="button" class="pool-clear-btn" aria-label="Clear queued pool" title="Clear pool">×</button>
        </div>
      </div>
    </div>

    <section class="table-strip" aria-labelledby="table-heading">
      <div class="table-header">
        <h2 id="table-heading" class="table-title">On the Table</h2>
        <div id="table-gambits" class="table-gambits" hidden>
          <span id="gambit-4" class="gambit-tag"></span>
          <span id="gambit-8" class="gambit-tag" hidden></span>
        </div>
      </div>
      <p id="table-empty" class="table-empty">Attach a token to roll</p>
      <ul id="table-dice" class="table-dice" role="list" aria-label="Dice on the table" hidden></ul>
      <div id="table-actions" class="table-actions" hidden>
        <span id="table-action-hint" class="table-action-hint">Select a landed die to Gambit, Bolster, or Reroll</span>
        <div id="table-action-btns" class="table-action-btns" hidden>
          <button id="act-spend" type="button" class="table-act-btn">Gambit</button>
          <button id="act-bolster" type="button" class="table-act-btn">Bolster +1</button>
          <button id="act-reroll" type="button" class="table-act-btn">↻ Reroll</button>
        </div>
      </div>
    </section>

    <div class="clear-row">
      <button id="clear-color" type="button" class="clear-btn" disabled>Clear white</button>
      <button id="clear-all" type="button" class="clear-all-btn" title="Clear all your dice on this token" disabled>All</button>
    </div>

    <p id="sr-announcer" class="visually-hidden" aria-live="polite" aria-atomic="true"></p>
  </main>
`;var m=document.querySelector(`#attach`),h=document.querySelector(`#token-avatar`),g=document.querySelector(`#token-video`),_=document.querySelector(`#token-shield`),v=document.querySelector(`#token-label`),y=document.querySelector(`#token-sublabel`),b=document.querySelector(`#locate-token`),x=document.querySelector(`#sound-toggle`),je=[...document.querySelectorAll(`.scale-btn`)],Me=[...document.querySelectorAll(`.swatch`)],Ne=document.querySelector(`#pigment-name`),Pe=[...document.querySelectorAll(`.die`)],Fe=document.querySelector(`#pool-idle`),S=document.querySelector(`#roll-again`),Ie=document.querySelector(`#pool-active`),Le=document.querySelector(`#pool-chips`),Re=document.querySelector(`#pin-pool`),ze=document.querySelector(`#pin-pool-label`),Be=document.querySelector(`#roll-pool`),Ve=document.querySelector(`#clear-pool`),C=document.querySelector(`#table-heading`),w=document.querySelector(`#table-gambits`),He=document.querySelector(`#gambit-4`),T=document.querySelector(`#gambit-8`),E=document.querySelector(`#table-empty`),D=document.querySelector(`#table-dice`),O=document.querySelector(`#table-actions`),Ue=document.querySelector(`#table-action-hint`),We=document.querySelector(`#table-action-btns`),Ge=document.querySelector(`#act-spend`),k=document.querySelector(`#act-bolster`),Ke=document.querySelector(`#act-reroll`),A=document.querySelector(`#clear-color`),j=document.querySelector(`#clear-all`),qe=document.querySelector(`#sr-announcer`),M=se,N=`md`,P=null,F=null,I=!1,L=null,R=[],Je=!1,z=!1,B=[],Ye=null,V=null,H=[],U=[],W=!1,Xe=null,G=null,K=0;function Ze(e){if(!e)return;qe.textContent=``;let t=()=>{qe.textContent=e};typeof requestAnimationFrame==`function`?requestAnimationFrame(t):setTimeout(t,0)}function Qe(){g.pause(),g.hidden=!0,g.hasAttribute(`src`)&&(g.removeAttribute(`src`),g.load())}function $e(){return typeof window<`u`&&typeof window.matchMedia==`function`&&window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}function et(e){h.hidden=!0,h.removeAttribute(`src`),g.muted=!0,g.src=e,g.load(),g.hidden=!1,_.hidden=!0,$e()||g.play().catch(()=>{})}h.addEventListener(`error`,()=>{if(h.hidden=!0,V&&!V.retriedVideo&&!V.explicitImage){V.retriedVideo=!0,et(V.url);return}_.hidden=!1}),g.addEventListener(`error`,()=>{Qe(),_.hidden=!1}),g.addEventListener(`loadeddata`,()=>{$e()&&g.pause()});function q(e){let t=re(e);if(!t){Ye=null,V=null,h.hidden=!0,h.removeAttribute(`src`),Qe(),_.hidden=!1;return}let n=`${t.kind}:${t.url}`;if(Ye===n)return;let r=typeof e?.image?.mime==`string`?e.image.mime.trim().toLowerCase():``;if(Ye=n,V={url:t.url,explicitImage:r.startsWith(`image/`),retriedVideo:!1},t.kind===`video`){et(t.url);return}Qe(),h.src=t.url,h.hidden=!1,_.hidden=!0}function tt(){if(R.length!==1)return null;let e=R[0];return B.find(t=>t.id===e&&t.layer===`CHARACTER`)??null}function nt(){return P?B.find(e=>e.id===P&&e.layer===`CHARACTER`)||(B.length===0&&F?.id===P?F:null):null}function J(){if(!Je)return;let e=nt(),t=tt();if(z=!!e,m.disabled=!1,m.classList.remove(`is-pending`,`is-attached`,`is-smart-ready`),I){m.classList.add(`is-pending`),q(e),v.textContent=`Click a token on map…`,y.textContent=`Tap here or Esc to cancel`,b.hidden=!0;return}if(e){m.classList.add(`is-attached`),q(e),v.textContent=e.name||`Unnamed Knight`,y.textContent=`Attached · Click to switch`,b.hidden=!1;return}if(b.hidden=!0,t){m.classList.add(`is-smart-ready`),q(t),v.textContent=`Attach ${t.name||`Token`}`,y.textContent=`Selected on map · 1-click bind`;return}q(null),v.textContent=P?`Knight not on scene`:`Attach to Token`,y.textContent=`Click to pick on map`}function rt(){let e=ge();x.innerHTML=e?we:Te,x.setAttribute(`aria-pressed`,e?`true`:`false`),x.title=e?`Roll sound: On`:`Roll sound: Muted`}function it(){for(let e of je)e.setAttribute(`aria-pressed`,e.dataset.scale===N?`true`:`false`)}async function Y(e){let t=e?ne(e):[];Xe=JSON.stringify(t),i.isAvailable&&i.isReady&&await i.player.setMetadata({[a]:t.length>0?t:null})}function at(e){if(z){if(H.length>=12){i.isAvailable&&i.notification.show(`Pool limit is 12 dice.`);return}H.push({die:e,color:M}),X(),W&&Y(H)}}async function ot(){if(!z||H.length===0)return;let e=H.map(e=>({...e}));U=e,W||(H=[]),X(),await $(e)}function X(){let e=new Map;for(let t of H)e.set(t.die,(e.get(t.die)??0)+1);for(let t of Pe){let n=t.querySelector(`.pool-badge`),r=e.get(t.dataset.die)??0;r>0?(n.textContent=`×${r}`,n.hidden=!1):n.hidden=!0}if(H.length===0){Fe.hidden=!1,Ie.hidden=!0,z&&U.length>0?(S.textContent=`↻ Again (${ce(U)})`,S.hidden=!1):S.hidden=!0;return}Fe.hidden=!0,Ie.hidden=!1,Le.innerHTML=H.map((e,t)=>{let n=l(e.color)??f[0];return`<li><button type="button" class="pool-chip" data-pool-index="${t}" aria-label="Remove ${n.label} ${e.die} from pool"><span class="chip-dot" style="--swatch: ${n.swatch}" aria-hidden="true"></span><span>${e.die}</span><span aria-hidden="true" class="chip-x">×</span></button></li>`}).join(``),Re.setAttribute(`aria-pressed`,W?`true`:`false`),ze.textContent=W?`Pinned`:`Keep`,Be.disabled=!z,Be.textContent=W?`Roll Arms (${H.length})`:`Roll Pool (${H.length})`}function st(e,t){if(e.phase!==`landed`)return`${t} ${e.die} rolling`;let n=[];e.isHighest&&n.push(`Highest Damage`),e.gambitTier===`strong`?n.push(`Strong Gambit`):e.gambitTier===`standard`&&n.push(`Gambit`),e.bolster?n.push(`Bolster +1`):e.spent&&n.push(`Gambit`);let r=n.length>0?`, ${n.join(`, `)}`:``;return`${t} ${e.die} showing ${e.displayFace}${r}`}function Z(){if(!z||!P){G=null,K=0,A.disabled=!0,j.disabled=!0,A.textContent=`Clear ${M}`,j.textContent=`All`,C.classList.remove(`has-dmg`),C.textContent=`On the Table`,w.hidden=!0,E.textContent=`Attach a token to roll`,E.hidden=!1,D.hidden=!0,D.innerHTML=``,O.hidden=!0;return}let e=ue(B,P,L),t=e.filter(e=>e.color===M).length,n=e.length;if(A.disabled=t===0,A.textContent=t>0?`Clear ${M} (${t})`:`Clear ${M}`,j.disabled=n===0,j.textContent=n>0?`All (${n})`:`All`,n===0){G=null,K=0,C.classList.remove(`has-dmg`),C.textContent=`On the Table`,w.hidden=!0,E.textContent=`Roll dice onto the map`,E.hidden=!1,D.hidden=!0,D.innerHTML=``,O.hidden=!0;return}let r=te(e);if(K>0&&r.rollingCount===0&&r.activeCount>0){let e=r.gambits===1?`Gambit`:`Gambits`;Ze(`Landed: Damage ${r.totalDamage}, ${r.gambits} ${e}.`)}K=r.rollingCount,r.totalDamage>0?(C.classList.add(`has-dmg`),C.innerHTML=r.bolsterCount>0?`${ke}DMG <strong class="dmg-val">${r.totalDamage}</strong> <span class="dmg-breakdown">(${r.highest}+${r.bolsterCount})</span>`:`${ke}DMG <strong class="dmg-val">${r.highest}</strong>`):r.rollingCount>0?(C.classList.remove(`has-dmg`),C.textContent=`Rolling ${r.rollingCount}…`):r.spentCount>0?(C.classList.remove(`has-dmg`),C.textContent=`All Gambit (${r.spentCount})`):(C.classList.remove(`has-dmg`),C.textContent=`On the Table`),w.hidden=!1,He.textContent=`◆ 4+: ${r.gambits}`,He.classList.toggle(`is-active`,r.gambits>0),T.hidden=r.strongGambits===0,T.textContent=`✦ 8+: ${r.strongGambits}`,T.classList.toggle(`is-strong`,r.strongGambits>0);let i=c(e),a=i.find(e=>e.itemId===G&&e.phase===`landed`)??null;if(a||(G=null),E.hidden=!0,D.hidden=!1,D.innerHTML=i.map(e=>{let t=l(e.color)??f[0],n=e.phase!==`landed`,r=a?.itemId===e.itemId,i=[`table-die-pill`];n&&i.push(`is-rolling`),e.isHighest&&i.push(`is-highest`),e.gambitTier===`strong`?i.push(`is-strong-gambit`):e.gambitTier===`standard`&&i.push(`is-gambit`),e.bolster?i.push(`is-bolster`):e.spent&&i.push(`is-spent`);let o=``;return e.isHighest?o=`<span class="pill-emblem is-crown" aria-hidden="true">${Ae}</span>`:e.gambitTier===`strong`?o=`<span class="pill-emblem is-strong" aria-hidden="true">✦</span>`:e.gambitTier===`standard`?o=`<span class="pill-emblem is-gambit" aria-hidden="true">◆</span>`:e.bolster&&(o=`<span class="pill-emblem is-bolster" aria-hidden="true">+1</span>`),`<li><button type="button" class="${i.join(` `)}" data-item-id="${e.itemId}" aria-pressed="${r?`true`:`false`}" aria-label="${st(e,t.label)}"${n?` disabled`:``}><span class="pill-dot" style="--swatch: ${t.swatch}" aria-hidden="true"></span><span class="pill-type">${e.die}</span><span class="pill-face">${e.displayFace}</span>${o}</button></li>`}).join(``),O.hidden=!1,!a){Ue.hidden=!1,We.hidden=!0;return}Ue.hidden=!0,We.hidden=!1,Ge.textContent=a.spent?`Restore`:`Gambit`;let o=a.bolster||a.face>=4;k.textContent=a.bolster?`Unbolster`:`Bolster +1`,k.disabled=!o,k.title=o?a.bolster?`Restore bolstered die`:`Gambit a 4+ die for +1 Damage`:`4+ needed`}function Q(){let e=l(M)??f[0];document.documentElement.style.setProperty(`--pigment-glow`,e.glow),Ne.textContent=`${e.pigment} · ${e.label}`;for(let e of Me)e.setAttribute(`aria-pressed`,e.dataset.color===M?`true`:`false`);for(let e of Pe){let t=e.querySelector(`img`),n=d(ie(e.dataset.die,M));t.src!==n&&(t.src=n),t.alt=`${M} ${e.dataset.die}`,e.disabled=!z}it(),X(),Z()}function ct(){let e=()=>{for(let e of f)if(e.id!==M)for(let t of le){let n=new Image;n.decoding=`async`,n.src=d(ie(t,e.id))}};typeof requestIdleCallback==`function`?requestIdleCallback(e,{timeout:1500}):setTimeout(e,400)}function lt(e){let t=document.documentElement;t.dataset.mode=e?.mode===`DARK`?`DARK`:`LIGHT`}var ut=0;async function dt(t){let n=++ut;I=!!t.metadata?.[u],P=t.metadata?.[r]??null,Array.isArray(t.selection)&&(R=t.selection);let o=t.metadata?.[e];l(o)&&(M=o);let s=t.metadata?.[ee];s&&de(s).id===s&&(N=s);let c=ne(t.metadata?.[a]),te=JSON.stringify(c);if(te!==Xe&&(Xe=te,c.length>0?(H=c,W=!0):W&&=!1),!P)F=null;else{let e=B.find(e=>e.id===P&&e.layer===`CHARACTER`);if(e)F=e;else if(await i.scene.isReady()){let e=await i.scene.items.getItems([P]);if(n!==ut)return;F=e[0]?.layer===`CHARACTER`?e[0]:null}else F=null}J(),Q()}async function $(e){z&&i.isAvailable&&e.length!==0&&(xe(e.length),await i.broadcast.sendMessage(o,{dice:e},{destination:`LOCAL`}))}x.addEventListener(`click`,()=>{let e=!ge();_e(e),rt(),e&&Se()});for(let e of je)e.addEventListener(`click`,async()=>{N=e.dataset.scale,it(),i.isAvailable&&i.isReady&&await i.player.setMetadata({[ee]:N})});for(let t of Me)t.addEventListener(`click`,async()=>{M=t.dataset.color,Q(),i.isAvailable&&i.isReady&&await i.player.setMetadata({[e]:M})});for(let e of Pe)e.addEventListener(`click`,async t=>{if(!z||!i.isAvailable)return;if(t.shiftKey){at(e.dataset.die);return}let n={die:e.dataset.die,color:M};U=[n],e.classList.remove(`is-pop`),e.offsetWidth,e.classList.add(`is-pop`),X(),await $([n])}),e.addEventListener(`contextmenu`,t=>{t.preventDefault(),at(e.dataset.die)});S.addEventListener(`click`,async()=>{z&&U.length!==0&&await $(U.map(e=>({...e})))}),Le.addEventListener(`click`,async e=>{let t=e.target.closest(`.pool-chip`);if(!t)return;let n=Number(t.dataset.poolIndex);!Number.isInteger(n)||n<0||n>=H.length||(H.splice(n,1),H.length===0&&W?(W=!1,await Y(null)):W&&await Y(H),X())}),Re.addEventListener(`click`,async()=>{H.length!==0&&(W=!W,X(),await Y(W?H:null))}),Be.addEventListener(`click`,async()=>{await ot()}),Ve.addEventListener(`click`,async()=>{let e=W;H=[],W=!1,X(),e&&await Y(null)}),m.addEventListener(`click`,async()=>{if(!i.isAvailable)return;if(I){await i.player.setMetadata({[u]:!1,[n]:[]});return}if(!z){let e=tt();if(e){await i.player.setMetadata({[r]:e.id,[u]:!1,[n]:[]}),i.notification.show(`Attached to ${e.name||`token`}`);return}}let e=await i.player.getSelection()??[];await i.player.setMetadata({[u]:!0,[n]:e}),await i.player.deselect()}),b.addEventListener(`click`,async()=>{if(!z||!P||!i.isAvailable||!await i.scene.isReady())return;let e=ue(B,P,L),t=[P,...e.map(e=>e.itemId)],[n,r]=await Promise.all([i.scene.items.getItemBounds(t),i.scene.grid.getDpi()]);await i.player.select([P]),await i.viewport.animateToBounds(oe(n,r*6))});async function ft(e,t){t&&i.isAvailable&&await i.broadcast.sendMessage(s,{action:e,itemId:t},{destination:`LOCAL`})}D.addEventListener(`click`,e=>{let t=e.target.closest(`.table-die-pill`);if(!t||t.disabled)return;let n=t.dataset.itemId;G=G===n?null:n,Z()}),Ge.addEventListener(`click`,async()=>{if(!G)return;let e=Ge.textContent===`Restore`;await ft(`spend`,G),Ze(e?`Die restored to active.`:`Die marked Gambit.`)}),k.addEventListener(`click`,async()=>{if(!G||k.disabled)return;let e=k.textContent===`Unbolster`;await ft(`bolster`,G),Ze(e?`Bolster removed.`:`Bolster +1 Damage applied.`)}),Ke.addEventListener(`click`,async()=>{if(!G)return;let e=G;G=null,Z(),xe(1),await ft(`reroll`,e)}),A.addEventListener(`click`,async()=>{z&&i.isAvailable&&await i.broadcast.sendMessage(t,{color:M},{destination:`LOCAL`})}),j.addEventListener(`click`,async()=>{z&&i.isAvailable&&await i.broadcast.sendMessage(t,{all:!0},{destination:`LOCAL`})}),window.addEventListener(`keydown`,async t=>{if(!(t.metaKey||t.ctrlKey||t.altKey)){if(t.key>=`1`&&t.key<=String(f.length)){let n=f[Number(t.key)-1];n&&(M=n.id,Q(),i.isAvailable&&i.isReady&&await i.player.setMetadata({[e]:M}));return}if(t.key===`Backspace`||t.key===`Delete`){let e=document.activeElement?.tagName;if(e===`INPUT`||e===`TEXTAREA`)return;H.length>0&&(t.preventDefault(),H.pop(),H.length===0&&W?(W=!1,await Y(null)):W&&await Y(H),X());return}if(t.key===`Escape`){G?(G=null,Z()):H.length>0&&!W?(H=[],X()):I&&i.isAvailable&&await i.player.setMetadata({[u]:!1,[n]:[]});return}t.key===` `&&z&&document.activeElement===document.body&&(t.preventDefault(),H.length>0?await ot():U.length>0&&await $(U.map(e=>({...e}))))}}),rt(),Q(),i.onReady(async()=>{Je=!0,lt(await i.theme.getTheme()),i.theme.onChange(lt);let[e,t,n,r]=await Promise.all([i.player.getId(),i.player.getMetadata(),i.player.getSelection(),i.scene.isReady()]);L=e,R=n??[],r&&(B=await i.scene.items.getItems());let a=null,o=async()=>{a||(a=i.scene.items.onChange(e=>{B=e,J(),Q()}),B=await i.scene.items.getItems(),J(),Q())};r&&o(),i.scene.onReadyChange(e=>{e?o():(B=[],F=null,a&&=(a(),null),J(),Q())}),await dt({metadata:t,selection:R}),i.player.onChange(dt),ct()});