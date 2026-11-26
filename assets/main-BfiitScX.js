import{O as e,T as t,a as n,b as r,c as i,d as a,f as o,g as s,h as c,k as l,l as u,n as d,o as f,p,r as m,s as h,t as g,u as _}from"./ids-C6UVIsyz.js";var v=`mythic-dice:sound`,y=null;function b(){try{return localStorage.getItem(v)!==`off`}catch{return!0}}function ee(e){try{localStorage.setItem(v,e?`on`:`off`)}catch{}}async function x(){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return null;if(y||=new e,y.state===`suspended`)try{await y.resume()}catch{return null}return y}function S(e,t,n){let r=.048,i=Math.floor(e.sampleRate*r),a=e.createBuffer(1,i,e.sampleRate),o=a.getChannelData(0);for(let e=0;e<i;e++){let t=(1-e/i)**2.2;o[e]=(Math.random()*2-1)*t}let s=e.createBufferSource();s.buffer=a;let c=e.createBiquadFilter();c.type=`bandpass`,c.frequency.value=1350+Math.random()*1450,c.Q.value=1.1;let l=e.createGain();l.gain.setValueAtTime(.55*n,t),l.gain.exponentialRampToValueAtTime(.001,t+r),s.connect(c),c.connect(l),l.connect(e.destination),s.start(t),s.stop(t+r);let u=.055,d=e.createOscillator();d.type=`triangle`;let f=260+Math.random()*180;d.frequency.setValueAtTime(f,t),d.frequency.exponentialRampToValueAtTime(f*.52,t+u);let p=e.createGain();p.gain.setValueAtTime(.32*n,t),p.gain.exponentialRampToValueAtTime(.001,t+u),d.connect(p),p.connect(e.destination),d.start(t),d.stop(t+u)}async function C(e=1){if(!b())return;let t=await x();if(!t)return;let n=Math.min(10,4+e*2),r=0,i=t.currentTime+.005;for(let e=0;e<n;e++){let a=e/Math.max(1,n-1),o=Math.max(.28,1-a*.62);S(t,i+r,o),r+=.036+a*.055+Math.random()*.018}}async function w(){if(!b())return;let e=await x();e&&S(e,e.currentTime+.005,.7)}var te=document.querySelector(`#app`),ne=`
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
`,re=`
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
`;te.innerHTML=`
  <main>
    <header class="topbar">
      <h1>Mythic Dice</h1>
      <div class="topbar-controls">
        <div class="scale-group" role="group" aria-label="Die size">${p.map(e=>`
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

    <div class="color-bar" role="group" aria-label="Die color">${_.map((e,t)=>`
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
`;var ie=document.querySelector(`#status`),T=document.querySelector(`#attach`),E=document.querySelector(`#token-label`),D=document.querySelector(`#sound-toggle`),O=[...document.querySelectorAll(`.scale-btn`)],k=[...document.querySelectorAll(`.swatch`)],A=[...document.querySelectorAll(`.die`)],j=document.querySelector(`#pool-bar`),M=document.querySelector(`#roll-pool`),ae=document.querySelector(`#clear-pool`),N=document.querySelector(`#readout`),P=document.querySelector(`#clear-color`),F=document.querySelector(`#clear-all`),I=a,L=`md`,R=null,z=!1,B=null,V=!1,H=null,U=[],W=[];function G(){let e=b();D.innerHTML=e?ne:re,D.setAttribute(`aria-pressed`,e?`true`:`false`),D.title=e?`Roll sound: On`:`Roll sound: Muted`}function K(){for(let e of O)e.setAttribute(`aria-pressed`,e.dataset.scale===L?`true`:`false`)}function q(){let e=new Map;for(let t of W)e.set(t.die,(e.get(t.die)??0)+1);for(let t of A){let n=t.querySelector(`.pool-badge`),r=e.get(t.dataset.die)??0;r>0?(n.textContent=`×${r}`,n.hidden=!1):n.hidden=!0}W.length>0&&V?(j.hidden=!1,M.textContent=`Roll Pool (${W.length})`):j.hidden=!0}function J(){if(!V||!R){P.disabled=!0,F.disabled=!0,P.textContent=`Clear ${I}`,N.textContent=`Attach a token to roll`;return}let t=U.filter(e=>e.layer===`PROP`).filter(e=>{let t=e.metadata?.[m];return!(!t||t.ownerTokenId!==R||B&&e.createdUserId&&e.createdUserId!==B)}).map(e=>e.metadata[m]),n=t.filter(e=>e.color===I).length,r=t.length;if(P.disabled=n===0,P.textContent=n>0?`Clear ${I} (${n})`:`Clear ${I}`,F.disabled=r===0,F.textContent=r>0?`All (${r})`:`All`,r===0){N.textContent=`Right-click dice to queue a pool`;return}let i=e(t);if(i.activeCount===0){N.textContent=i.spentCount>0?`${i.spentCount} spent on table`:`Rolling…`;return}let a=[`High ${i.highest}`];i.gambits>0&&a.push(`4+: ${i.gambits}`),i.strongGambits>0&&a.push(`8+: ${i.strongGambits}`),i.spentCount>0&&a.push(`${i.spentCount} spent`),N.textContent=a.join(` · `)}function Y(){for(let e of k)e.setAttribute(`aria-pressed`,e.dataset.color===I?`true`:`false`);for(let e of A){let t=e.querySelector(`img`),n=c(r(e.dataset.die,I));t.src!==n&&(t.src=n),t.alt=`${I} ${e.dataset.die}`,e.disabled=!V}K(),q(),J()}function oe(){let e=()=>{for(let e of _)if(e.id!==I)for(let t of o){let n=new Image;n.decoding=`async`,n.src=c(r(t,e.id))}};typeof requestIdleCallback==`function`?requestIdleCallback(e,{timeout:1500}):setTimeout(e,400)}function X(e){let t=document.documentElement;t.dataset.mode=e.mode,t.style.setProperty(`--bg`,e.background.paper),t.style.setProperty(`--surface`,e.background.default),t.style.setProperty(`--text`,e.text.primary),t.style.setProperty(`--muted`,e.text.secondary),t.style.setProperty(`--disabled`,e.text.disabled),t.style.setProperty(`--accent`,e.primary.main),t.style.setProperty(`--accent-contrast`,e.primary.contrastText),t.style.setProperty(`--line`,e.mode===`DARK`?`rgba(255, 255, 255, 0.16)`:`rgba(0, 0, 0, 0.16)`)}var Z=0;async function Q(e){let r=++Z;z=!!e.metadata?.[n],R=e.metadata?.[u]??null;let i=e.metadata?.[d];s(i)&&(I=i);let a=e.metadata?.[h];if(a&&t(a).id===a&&(L=a),T.disabled=!1,T.classList.toggle(`is-pending`,z),!R){V=!1,T.classList.remove(`is-attached`),E.textContent=z?`Click a token… (Cancel)`:`Attach to Token`,Y();return}let o=U.find(e=>e.id===R&&e.layer===`CHARACTER`);if(!o&&await l.scene.isReady()){let e=await l.scene.items.getItems([R]);if(r!==Z)return;o=e[0]?.layer===`CHARACTER`?e[0]:null}if(!o){V=!1,T.classList.remove(`is-attached`),E.textContent=z?`Click a token… (Cancel)`:`Token not on scene — Re-attach`,Y();return}V=!0,T.classList.add(`is-attached`);let c=o.name||`Token`;E.textContent=z?`Click a token… (${c})`:c,Y()}async function $(e){V&&l.isAvailable&&e.length!==0&&(C(e.length),await l.broadcast.sendMessage(f,{dice:e},{destination:`LOCAL`}))}D.addEventListener(`click`,()=>{let e=!b();ee(e),G(),e&&w()});for(let e of O)e.addEventListener(`click`,async()=>{L=e.dataset.scale,K(),l.isAvailable&&l.isReady&&await l.player.setMetadata({[h]:L})});for(let e of k)e.addEventListener(`click`,async()=>{I=e.dataset.color,Y(),l.isAvailable&&l.isReady&&await l.player.setMetadata({[d]:I})});for(let e of A)e.addEventListener(`click`,async()=>{V&&l.isAvailable&&(H=e.dataset.die,e.classList.remove(`is-pop`),e.offsetWidth,e.classList.add(`is-pop`),await $([{die:e.dataset.die,color:I}]))}),e.addEventListener(`contextmenu`,t=>{t.preventDefault(),V&&(W.push({die:e.dataset.die,color:I}),q())});M.addEventListener(`click`,async()=>{if(!V||W.length===0)return;let e=W;W=[],q(),await $(e)}),ae.addEventListener(`click`,()=>{W=[],q()}),T.addEventListener(`click`,async()=>{if(z){await l.player.setMetadata({[n]:!1,[i]:[]});return}let e=await l.player.getSelection()??[];await l.player.setMetadata({[n]:!0,[i]:e}),await l.player.deselect()}),P.addEventListener(`click`,async()=>{V&&l.isAvailable&&await l.broadcast.sendMessage(g,{color:I},{destination:`LOCAL`})}),F.addEventListener(`click`,async()=>{V&&l.isAvailable&&await l.broadcast.sendMessage(g,{all:!0},{destination:`LOCAL`})}),window.addEventListener(`keydown`,async e=>{if(!(e.metaKey||e.ctrlKey||e.altKey)){if(e.key>=`1`&&e.key<=String(_.length)){let t=_[Number(e.key)-1];t&&(I=t.id,Y(),l.isAvailable&&l.isReady&&await l.player.setMetadata({[d]:I}));return}if(e.key===`Escape`){W.length>0?(W=[],q()):z&&l.isAvailable&&await l.player.setMetadata({[n]:!1,[i]:[]});return}if(e.key===` `&&V&&document.activeElement===document.body){if(e.preventDefault(),W.length>0){let e=W;W=[],q(),await $(e)}else H&&await $([{die:H,color:I}])}}}),G(),l.onReady(async()=>{ie.hidden=!0,X(await l.theme.getTheme()),l.theme.onChange(X);let[e,t,n,r]=await Promise.all([l.player.getId(),l.player.getMetadata(),l.player.getSelection(),l.scene.isReady()]);B=e,r&&(U=await l.scene.items.getItems());let i=null,a=async()=>{i||(i=l.scene.items.onChange(e=>{U=e,J()}),U=await l.scene.items.getItems(),J())};r&&a(),l.scene.onReadyChange(e=>{e?a():(U=[],i&&=(i(),null),J())}),await Q({metadata:t,selection:n??[]}),l.player.onChange(Q),oe()});