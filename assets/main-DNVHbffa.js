import{O as e,T as t,a as n,b as r,c as i,d as a,f as o,g as ee,h as s,k as c,l as te,n as l,o as u,p as d,r as f,s as p,t as m,u as h}from"./ids-C6UVIsyz.js";var g=`mythic-dice:sound`,_=`/audio/dice-roll.mp3`,v=null,y=null,b=null;function x(){try{return localStorage.getItem(g)!==`off`}catch{return!0}}function ne(e){try{localStorage.setItem(g,e?`on`:`off`)}catch{}}async function re(){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return null;if(v||=new e,v.state===`suspended`)try{await v.resume()}catch{return null}return v}async function ie(e){return y||(b||=fetch(s(_)).then(e=>e.arrayBuffer()).then(t=>e.decodeAudioData(t)).then(e=>(y=e,e)).catch(()=>(b=null,null)),b)}function S(e=.7){if(typeof Audio<`u`)try{let t=new Audio(s(_));t.volume=e,t.playbackRate=.95+Math.random()*.1,t.play().catch(()=>{})}catch{}}async function C(e=1){if(!x())return;let t=await re();if(!t){S();return}let n=await ie(t);if(!n){S();return}let r=Math.min(3,Math.max(1,Math.ceil(e/2))),i=t.currentTime+.005;for(let e=0;e<r;e++){let r=t.createBufferSource();r.buffer=n,r.playbackRate.value=.94+Math.random()*.12;let a=t.createGain();a.gain.value=e===0?.75:.45,r.connect(a),a.connect(t.destination),r.start(i+e*.075)}}async function w(){await C(1)}var ae=document.querySelector(`#app`),oe=`
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
`,se=`
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
`;ae.innerHTML=`
  <main>
    <header class="topbar">
      <h1>Mythic Dice</h1>
      <div class="topbar-controls">
        <div class="scale-group" role="group" aria-label="Die size">${d.map(e=>`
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

    <p id="status" class="status">Connecting to Owlbear…</p>

    <button id="attach" type="button" class="token-btn" disabled>
      <span class="token-dot" aria-hidden="true"></span>
      <span id="token-label">No token attached</span>
    </button>

    <div class="color-bar" role="group" aria-label="Die color">${h.map((e,t)=>`
    <button
      type="button"
      class="swatch"
      data-color="${e.id}"
      style="--swatch: ${e.swatch}"
      aria-label="${e.label}"
      aria-pressed="false"
      title="${e.label} (${t+1})"
    ></button>
  `).join(``)}</div>

    <div class="dice">${o.map(e=>`
    <button
      type="button"
      class="die"
      data-die="${e}"
      title="Click to roll ${e} · Right-click to queue"
      disabled
    >
      <img alt="${e}" width="512" height="512" />
      <span class="pool-badge" hidden></span>
    </button>
  `).join(``)}</div>

    <div id="pool-bar" class="pool-bar" hidden>
      <button id="roll-pool" type="button" class="pool-roll-btn">Roll Pool</button>
      <button id="clear-pool" type="button" class="pool-clear-btn" aria-label="Clear queued pool" title="Clear queue">×</button>
    </div>

    <p id="readout" class="readout" aria-live="polite">Right-click dice to queue a pool</p>

    <div class="clear-row">
      <button id="clear-color" type="button" class="clear-btn" disabled>Clear white</button>
      <button id="clear-all" type="button" class="clear-all-btn" title="Clear all your dice on this token" disabled>All</button>
    </div>
  </main>
`;var ce=document.querySelector(`#status`),T=document.querySelector(`#attach`),E=document.querySelector(`#token-label`),D=document.querySelector(`#sound-toggle`),O=[...document.querySelectorAll(`.scale-btn`)],k=[...document.querySelectorAll(`.swatch`)],A=[...document.querySelectorAll(`.die`)],j=document.querySelector(`#pool-bar`),M=document.querySelector(`#roll-pool`),le=document.querySelector(`#clear-pool`),N=document.querySelector(`#readout`),P=document.querySelector(`#clear-color`),F=document.querySelector(`#clear-all`),I=a,L=`md`,R=null,z=!1,B=null,V=!1,H=null,U=[],W=[];function G(){let e=x();D.innerHTML=e?oe:se,D.setAttribute(`aria-pressed`,e?`true`:`false`),D.title=e?`Roll sound: On`:`Roll sound: Muted`}function K(){for(let e of O)e.setAttribute(`aria-pressed`,e.dataset.scale===L?`true`:`false`)}function q(){let e=new Map;for(let t of W)e.set(t.die,(e.get(t.die)??0)+1);for(let t of A){let n=t.querySelector(`.pool-badge`),r=e.get(t.dataset.die)??0;r>0?(n.textContent=`×${r}`,n.hidden=!1):n.hidden=!0}W.length>0&&V?(j.hidden=!1,M.textContent=`Roll Pool (${W.length})`):j.hidden=!0}function J(){if(!V||!R){P.disabled=!0,F.disabled=!0,P.textContent=`Clear ${I}`,N.textContent=`Attach a token to roll`;return}let t=U.filter(e=>e.layer===`PROP`).filter(e=>{let t=e.metadata?.[f];return!(!t||t.ownerTokenId!==R||B&&e.createdUserId&&e.createdUserId!==B)}).map(e=>e.metadata[f]),n=t.filter(e=>e.color===I).length,r=t.length;if(P.disabled=n===0,P.textContent=n>0?`Clear ${I} (${n})`:`Clear ${I}`,F.disabled=r===0,F.textContent=r>0?`All (${r})`:`All`,r===0){N.textContent=`Right-click dice to queue a pool`;return}let i=e(t);if(i.activeCount===0){N.textContent=i.spentCount>0?`${i.spentCount} spent on table`:`Rolling…`;return}let a=[`High ${i.highest}`];i.gambits>0&&a.push(`4+: ${i.gambits}`),i.strongGambits>0&&a.push(`8+: ${i.strongGambits}`),i.spentCount>0&&a.push(`${i.spentCount} spent`),N.textContent=a.join(` · `)}function Y(){for(let e of k)e.setAttribute(`aria-pressed`,e.dataset.color===I?`true`:`false`);for(let e of A){let t=e.querySelector(`img`),n=s(r(e.dataset.die,I));t.src!==n&&(t.src=n),t.alt=`${I} ${e.dataset.die}`,e.disabled=!V}K(),q(),J()}function ue(){let e=()=>{for(let e of h)if(e.id!==I)for(let t of o){let n=new Image;n.decoding=`async`,n.src=s(r(t,e.id))}};typeof requestIdleCallback==`function`?requestIdleCallback(e,{timeout:1500}):setTimeout(e,400)}function X(e){let t=document.documentElement;t.dataset.mode=e.mode,t.style.setProperty(`--bg`,e.background.paper),t.style.setProperty(`--surface`,e.background.default),t.style.setProperty(`--text`,e.text.primary),t.style.setProperty(`--muted`,e.text.secondary),t.style.setProperty(`--disabled`,e.text.disabled),t.style.setProperty(`--accent`,e.primary.main),t.style.setProperty(`--accent-contrast`,e.primary.contrastText),t.style.setProperty(`--line`,e.mode===`DARK`?`rgba(255, 255, 255, 0.16)`:`rgba(0, 0, 0, 0.16)`)}var Z=0;async function Q(e){let r=++Z;z=!!e.metadata?.[n],R=e.metadata?.[te]??null;let i=e.metadata?.[l];ee(i)&&(I=i);let a=e.metadata?.[p];if(a&&t(a).id===a&&(L=a),T.disabled=!1,T.classList.toggle(`is-pending`,z),!R){V=!1,T.classList.remove(`is-attached`),E.textContent=z?`Click a token… (Cancel)`:`Attach to Token`,Y();return}let o=U.find(e=>e.id===R&&e.layer===`CHARACTER`);if(!o&&await c.scene.isReady()){let e=await c.scene.items.getItems([R]);if(r!==Z)return;o=e[0]?.layer===`CHARACTER`?e[0]:null}if(!o){V=!1,T.classList.remove(`is-attached`),E.textContent=z?`Click a token… (Cancel)`:`Token not on scene — Re-attach`,Y();return}V=!0,T.classList.add(`is-attached`);let s=o.name||`Token`;E.textContent=z?`Click a token… (${s})`:s,Y()}async function $(e){V&&c.isAvailable&&e.length!==0&&(C(e.length),await c.broadcast.sendMessage(u,{dice:e},{destination:`LOCAL`}))}D.addEventListener(`click`,()=>{let e=!x();ne(e),G(),e&&w()});for(let e of O)e.addEventListener(`click`,async()=>{L=e.dataset.scale,K(),c.isAvailable&&c.isReady&&await c.player.setMetadata({[p]:L})});for(let e of k)e.addEventListener(`click`,async()=>{I=e.dataset.color,Y(),c.isAvailable&&c.isReady&&await c.player.setMetadata({[l]:I})});for(let e of A)e.addEventListener(`click`,async()=>{V&&c.isAvailable&&(H=e.dataset.die,e.classList.remove(`is-pop`),e.offsetWidth,e.classList.add(`is-pop`),await $([{die:e.dataset.die,color:I}]))}),e.addEventListener(`contextmenu`,t=>{t.preventDefault(),V&&(W.push({die:e.dataset.die,color:I}),q())});M.addEventListener(`click`,async()=>{if(!V||W.length===0)return;let e=W;W=[],q(),await $(e)}),le.addEventListener(`click`,()=>{W=[],q()}),T.addEventListener(`click`,async()=>{if(z){await c.player.setMetadata({[n]:!1,[i]:[]});return}let e=await c.player.getSelection()??[];await c.player.setMetadata({[n]:!0,[i]:e}),await c.player.deselect()}),P.addEventListener(`click`,async()=>{V&&c.isAvailable&&await c.broadcast.sendMessage(m,{color:I},{destination:`LOCAL`})}),F.addEventListener(`click`,async()=>{V&&c.isAvailable&&await c.broadcast.sendMessage(m,{all:!0},{destination:`LOCAL`})}),window.addEventListener(`keydown`,async e=>{if(!(e.metaKey||e.ctrlKey||e.altKey)){if(e.key>=`1`&&e.key<=String(h.length)){let t=h[Number(e.key)-1];t&&(I=t.id,Y(),c.isAvailable&&c.isReady&&await c.player.setMetadata({[l]:I}));return}if(e.key===`Escape`){W.length>0?(W=[],q()):z&&c.isAvailable&&await c.player.setMetadata({[n]:!1,[i]:[]});return}if(e.key===` `&&V&&document.activeElement===document.body){if(e.preventDefault(),W.length>0){let e=W;W=[],q(),await $(e)}else H&&await $([{die:H,color:I}])}}}),G(),c.onReady(async()=>{ce.hidden=!0,X(await c.theme.getTheme()),c.theme.onChange(X);let[e,t,n,r]=await Promise.all([c.player.getId(),c.player.getMetadata(),c.player.getSelection(),c.scene.isReady()]);B=e,r&&(U=await c.scene.items.getItems());let i=null,a=async()=>{i||(i=c.scene.items.onChange(e=>{U=e,J()}),U=await c.scene.items.getItems(),J())};r&&a(),c.scene.onReadyChange(e=>{e?a():(U=[],i&&=(i(),null),J())}),await Q({metadata:t,selection:n??[]}),c.player.onChange(Q),ue()});