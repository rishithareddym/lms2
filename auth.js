/* Landing page, sign-in / sign-up, Google OAuth, and HTTP-only session sync. */
(()=>{
const LOGO=`<span class="plogo"><i>${ico('codexml',18)}</i><span>BMSCE LMS</span></span>`;
const GOOG='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>';
const GH='<svg width="16" height="16" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
const SECT=[['approach','Our approach','AI that assists. People who decide.',[['AI does the routine','Drafting, grading support and reminders are automated.'],['Faculty keep judgement','Every grade, flag and decision stays with a person.'],['One source of truth','Courses, assessments and evidence live together.']]],
['what','What it does','Everything a department needs, in one platform.',[['Teaching','Courses, lessons, quizzes and live sessions.'],['Assessment','Proctored contests, CIEs and coding problems.'],['Placement readiness','Skill analytics, aptitude and AI interviews.']]],
['who','Who it’s for','Built for the whole department.',[['Students','Practice, compete and track your readiness.'],['Faculty','Create, run and review assessments faster.'],['HoDs & admins','See outcomes across batches and sections.']]],
['accr','Accreditation','Evidence collected as you teach.',[['CO–PO attainment','Mapped automatically from assessments.'],['Reports','NBA / NAAC-ready exports.'],['Audit trail','Every change is recorded and traceable.']]],
['trust','Trust & security','Integrity by design.',[['Proctoring','Fullscreen, tab and paste monitoring.'],['Access control','Role-based permissions for every user.'],['Privacy','Student data stays within the institution.']]]];
const escA=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const hashParams=()=>{const h=location.hash||'',i=h.indexOf('?');return new URLSearchParams(i>=0?h.slice(i+1):'')};
const toast=m=>window.CT&&CT.toast(m);
window.api=async(method,url,body)=>{
  const t=TOK.get();
  const authHdr=t&&/^[a-f0-9]{64}$/.test(t)?{Authorization:'Bearer '+t}:{};
  try{
    const r=await fetch('/api'+url,{method,credentials:'same-origin',headers:{'Content-Type':'application/json',...authHdr},body:body===undefined?undefined:JSON.stringify(body)});
    let d={};try{d=await r.json()}catch(e){}
    if(r.status===401&&t&&!url.startsWith('/auth/')){try{sessionStorage.setItem('lmsNext',(location.hash.slice(1).split('?')[0])||'')}catch(e){}TOK.clear();window.CT&&CT.clear();location.hash='login';render()}
    return{ok:r.ok,status:r.status,data:d};
  }catch(e){return{ok:false,status:0,data:{error:'Cannot reach the server. Start it (see README) and open http://localhost:3000'}}}
};
let _syncPromise=null;
window.AUTH={mode:'in',busy:false,gBusy:false,googleEnabled:null,
 go(id){const e=document.getElementById('s-'+id);e&&e.scrollIntoView({behavior:'smooth'})},
 demo(){toast('Thanks! The BMSCE LMS team will reach out to schedule your walkthrough.')},
 eye(){const i=document.getElementById('pw'),b=document.getElementById('eye');if(!i)return;i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈'},
 swap(){AUTH.mode=AUTH.mode==='in'?'up':'in';AUTH.gBusy=false;render()},
 async syncSession(targetHash){
  if(_syncPromise)return _syncPromise;
  _syncPromise=(async()=>{
    const r=await api('GET','/auth/session');
    window._sessChecked=true;_syncPromise=null;
    if(!r.ok)return render();
    AUTH.googleEnabled=!!r.data.googleEnabled;
    if(r.data.authenticated&&r.data.user){
      const curTok=TOK.get();
      if(!curTok||curTok==='cookie')TOK.set('cookie');
      try{localStorage.setItem('lmsUser',JSON.stringify(r.data.user))}catch(x){}
      let nx='';try{nx=sessionStorage.getItem('lmsNext')||'';sessionStorage.removeItem('lmsNext')}catch(x){}
      const want=targetHash||location.hash.slice(1)||'';
      const wantPath=want.split('?')[0];
      if(!wantPath||/^(landing|login)$/.test(wantPath)){
        location.hash=nx&&!/^(landing|login)/.test(nx)?nx:'dashboard';
      }else{
        render();
      }
    }else{
      if(TOK.get()){TOK.clear();window.CT&&CT.clear()}
      render();
    }
  })();
  return _syncPromise;
 },
 google(){
  if(AUTH.busy||AUTH.gBusy)return;
  const er=document.getElementById('lerr');if(er)er.textContent='';
  AUTH.gBusy=true;
  const btn=document.getElementById('gbtn');
  if(btn){btn.disabled=true;btn.innerHTML='<span class="gb-spin"></span><span>Connecting to Google…</span>'}
  let nx='';try{nx=sessionStorage.getItem('lmsNext')||''}catch(x){}
  if(!nx){const cur=location.hash.slice(1).split('?')[0];if(cur&&!/^(landing|login)/.test(cur))nx=cur}
  TOK.clear();window._sessChecked=false;
  location.assign('/api/auth/google/start'+(nx?'?next='+encodeURIComponent(nx):''));
 },
 async linkGoogle(e){
  e.preventDefault();
  if(AUTH.busy)return;
  const pwEl=document.getElementById('lpw'),er=document.getElementById('lerr'),bt=document.getElementById('lsb');
  const pw=pwEl?pwEl.value:'';
  if(!pw){er.textContent='Enter your existing account password.';return}
  er.textContent='';AUTH.busy=true;if(bt)bt.textContent='Verifying & linking…';
  const r=await api('POST','/auth/google/link',{password:pw});AUTH.busy=false;
  if(!r.ok){if(er)er.textContent=r.data.error||'Could not verify password.';if(bt)bt.textContent='Verify & Link Google';return}
  TOK.set(r.data.token||'cookie');try{localStorage.setItem('lmsUser',JSON.stringify(r.data.user))}catch(x){}
  window.CT&&CT.clear();AUTH.mode='in';
  let nx=r.data.nextHash||'dashboard';try{const sn=sessionStorage.getItem('lmsNext');if(sn&&!/^(landing|login)/.test(sn))nx=sn;sessionStorage.removeItem('lmsNext')}catch(x){}
  location.hash=nx;render();
 },
 async cancelLink(){
  await api('POST','/auth/google/link/cancel',{});
  location.hash='login';render();
 },
 async login(e){e.preventDefault();if(AUTH.busy)return;const up=AUTH.mode==='up',em=document.getElementById('em').value.trim(),pw=document.getElementById('pw').value,nm=up?document.getElementById('nm').value.trim():'',er=document.getElementById('lerr'),bt=document.getElementById('sb');
  if(up&&!nm){er.textContent='Enter your name.';return}
  if(!/^\S+@\S+\.\S+$/.test(em)){er.textContent='Enter a valid email address.';return}
  if(!pw){er.textContent='Enter your password.';return}
  er.textContent='';AUTH.busy=true;bt.textContent=up?'Creating account…':'Signing in…';
  const r=await api('POST',up?'/auth/register':'/auth/login',up?{name:nm,email:em,password:pw}:{email:em,password:pw});AUTH.busy=false;
  if(!r.ok){const e2=document.getElementById('lerr'),b2=document.getElementById('sb');if(e2)e2.textContent=r.data.error||'Something went wrong. Please try again.';if(b2)b2.textContent=up?'Create account':'Sign in';return}
  TOK.set(r.data.token||'cookie');try{localStorage.setItem('lmsUser',JSON.stringify(r.data.user))}catch(x){}window.CT&&CT.clear();AUTH.mode='in';let nx='';try{nx=sessionStorage.getItem('lmsNext')||'';sessionStorage.removeItem('lmsNext')}catch(x){}location.hash=nx&&!/^(landing|login)/.test(nx)?nx:'dashboard';render()},
 async out(){await api('POST','/auth/logout',{});TOK.clear();window.CT&&CT.clear();AUTH.gBusy=false;location.hash='landing';render()}
};
addEventListener('pageshow',()=>{AUTH.gBusy=false;AUTH.busy=false;const btn=document.getElementById('gbtn');if(btn&&btn.disabled){btn.disabled=false;btn.innerHTML=`${GOOG}<span>Continue with Google</span>`}});
addEventListener('hashchange',()=>{AUTH.gBusy=false});
if(TOK.get()){setTimeout(()=>AUTH.syncSession(),0)}else{setTimeout(()=>{if(!_syncPromise&&!window._sessChecked)fetch('/api/auth/session',{credentials:'same-origin'}).then(r=>r.json()).then(d=>{AUTH.googleEnabled=!!(d&&d.googleEnabled);if(d&&d.authenticated&&d.user){window._sessChecked=true;TOK.set('cookie');try{localStorage.setItem('lmsUser',JSON.stringify(d.user))}catch(x){}const cur=location.hash.slice(1).split('?')[0];if(cur&&/^(landing|login)$/.test(cur)&&!hashParams().get('oauth_error')&&!hashParams().get('link')){location.hash='dashboard'}}else{window._sessChecked=true}}).catch(()=>{})},0)}
P.landing=()=>{const au=TOK.get();return`<div class="land"><nav class="lnav">${LOGO}<div class="lmid">${SECT.map(s=>`<a onclick="AUTH.go('${s[0]}')">${s[1]}</a>`).join('')}</div>${au?'<a class="lsi" href="#contests">Contests</a>':'<a class="lsi" href="#login">Sign in</a>'}<button class="gbtn sm" onclick="${au?"location.hash='dashboard'":'AUTH.demo()'}">${au?'Go to Dashboard &nbsp;→':'Request a walkthrough &nbsp;→'}</button></nav>
<section class="hero2"><span class="aip">✨ AI that assists. People who decide.</span><h1>Teaching, assessment and accreditation in <span class="blu">one place</span></h1><p>A single platform for engineering departments — built so that AI carries the routine work, and your faculty keep every judgement that matters.</p><div class="hbt">${au?'<a class="gbtn" href="#dashboard" style="text-decoration:none">Open Dashboard &nbsp;→</a><a class="obtn" href="#contests">View Contests</a>':'<button class="gbtn" onclick="AUTH.demo()">Request a walkthrough &nbsp;→</button><a class="obtn" href="#login">Sign in</a>'}</div></section>
${SECT.map(s=>`<section class="lsec" id="s-${s[0]}"><h2>${s[1]}</h2><p class="mut">${s[2]}</p><div class="g3">${s[3].map(c=>`<div class="card"><b>${c[0]}</b><p class="mut" style="margin-top:8px">${c[1]}</p></div>`).join('')}</div></section>`).join('')}
<footer class="lfoot">© 2026 B.M.S. College of Engineering</footer></div>`};
P.login=()=>{const qs=hashParams(),oauthErr=qs.get('oauth_error')||'',isLink=qs.get('link')==='1',linkEmail=qs.get('email')||'',up=AUTH.mode==='up';
  const card=isLink
    ?`<form class="lcard" onsubmit="AUTH.linkGoogle(event)"><h2>Verify account ownership</h2><p class="mut" style="line-height:1.5;margin-top:6px">An unverified account already exists for <b style="color:var(--tx)">${escA(linkEmail)}</b>. Enter its password once to securely link Google Sign-In without creating a duplicate account.</p>
<label>Account password</label><div class="pwb"><input id="lpw" class="li" type="password" placeholder="Enter your existing password" autocomplete="current-password"></div>
<div id="lerr" class="lerr">${escA(oauthErr)}</div><button id="lsb" class="sbtn" type="submit">Verify &amp; Link Google</button>
<button type="button" class="ob" style="width:100%;margin-top:10px" onclick="AUTH.cancelLink()">Cancel &amp; return to Sign in</button></form>`
    :`<form class="lcard" onsubmit="AUTH.login(event)"><h2>${up?'Create your account':'Sign in'}</h2><p class="mut">${up?'Join BMSCE LMS to start practicing':'Enter your email and password to access your workspace.'}</p>
${up?'<label>Full name</label><input id="nm" class="li" type="text" placeholder="Your name" autocomplete="name">':''}<label>Email address</label><input id="em" class="li" type="text" placeholder="name@bmsce.ac.in" autocomplete="username">
<div class="row"><label>Password</label>${up?'':`<a class="fp" onclick="CT.toast('Contact your department admin to reset your password')">Forgot password?</a>`}</div><div class="pwb"><input id="pw" class="li" type="password" placeholder="••••••••" autocomplete="${up?'new-password':'current-password'}"><span id="eye" onclick="AUTH.eye()">👁</span></div>
<div id="lerr" class="lerr">${escA(oauthErr)}</div><button id="sb" class="sbtn" type="submit">${up?'Create account':'Sign in'}</button>
<div class="orc"><span>OR CONTINUE WITH</span></div>
<button id="gbtn" type="button" class="gb-google" onclick="AUTH.google()">${GOOG}<span>Continue with Google</span></button>
<button type="button" class="ob" style="width:100%;margin-top:10px" onclick="CT.toast('GitHub sign-in is not connected in this demo')">${GH} GitHub</button>
<p class="mut" style="text-align:center;margin-top:22px">${up?'Already have an account?':"Don't have an account?"} <a class="fp" style="color:var(--acc)" onclick="AUTH.swap()">${up?'Sign in':'Sign up'}</a></p></form>`;
  return`<div class="lg"><div class="lgl">${card}</div>
<div class="lgr"><a href="#landing" style="text-decoration:none">${LOGO}</a><h1>Academic learning and coding practice, unified.</h1><p class="mut">Manage coursework, run programming assessments, and track academic outcomes for students and faculty in one workspace.</p>
${[[ico('book',20),'Structured coursework','Modules, lectures, assignments, and live sessions organized per cohort.'],[ico('code',20),'Verified coding assessments','Automated evaluation across algorithms, SQL, and lab exercises.'],[ico('target',20),'Outcome and readiness tracking','Gradebooks, CO attainment, and placement readiness analytics.']].map(f=>`<div class="fc"><span style="background:var(--card2);border:1px solid var(--bd);color:var(--acc)">${f[0]}</span><div><b>${f[1]}</b><div class="mut">${f[2]}</div></div></div>`).join('')}
<div class="row lft"><span>© 2026 B.M.S. College of Engineering</span><span>Terms &nbsp;&nbsp; Privacy</span></div></div></div>`};
const old=P.profile;P.profile=()=>old()+`<button class="btn2" style="width:auto;padding:11px 22px" onclick="AUTH.out()">⎋ Sign out</button>`;
})();
