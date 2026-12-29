const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');
if (toggle) toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
function spokeToggle(btn){
  var p=document.getElementById('sp-'+btn.getAttribute('data-t')), willOpen=!p.classList.contains('open');
  document.querySelectorAll('.spoke-panel').forEach(function(x){x.classList.remove('open');});
  document.querySelectorAll('.spoke-tab').forEach(function(x){x.classList.remove('active');x.setAttribute('aria-expanded','false');});
  if(willOpen){p.classList.add('open');btn.classList.add('active');btn.setAttribute('aria-expanded','true');}
}
function wkToggle(btn){
  var p=document.getElementById('wp-'+btn.getAttribute('data-w')), willOpen=!p.classList.contains('open');
  document.querySelectorAll('.wk-panel').forEach(function(x){x.classList.remove('open');});
  document.querySelectorAll('.wk-tab').forEach(function(x){x.classList.remove('active');x.setAttribute('aria-expanded','false');});
  if(willOpen){p.classList.add('open');btn.classList.add('active');btn.setAttribute('aria-expanded','true');}
}
function renderList(l){
  var n=+l.dataset.shown, rows=[].slice.call(l.children), b=l.nextElementSibling;
  rows.forEach(function(r,i){ r.style.display = i<n ? '' : 'none'; });
  if(b && b.classList.contains('more-btn')) b.textContent = n>=rows.length ? 'Show fewer' : 'Show more';
}
function toggleList(btn){
  var l=btn.previousElementSibling, n=+l.dataset.shown, total=l.children.length;
  l.dataset.shown = n>=total ? 3 : Math.min(n+3,total);
  renderList(l);
}
document.querySelectorAll('.list.collapsible').forEach(function(l){
  l.classList.remove('collapsed'); l.dataset.shown=3; renderList(l);
});
(function(){
  var sel=document.getElementById('f-type'); if(!sel) return;
  var t=new URLSearchParams(location.search).get('type'); if(!t) return;
  for (var i=0;i<sel.options.length;i++){ if(sel.options[i].text.toLowerCase().indexOf(t.toLowerCase())===0){ sel.selectedIndex=i; break; } }
})();

/* Booking form: send in the background, show progress, offer email fallback */
(function(){
  var f=document.querySelector('form.booking-form'); if(!f||!window.fetch) return;
  var btn=f.querySelector('.submit-btn'), st=f.querySelector('.form-status');
  var mail='aj.rose.mccormick'+'@'+'gmail.com';
  function show(html){st.hidden=false; st.innerHTML=html;}
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(f.querySelector('[name=_honey]').value) return;
    btn.disabled=true; btn.textContent='Sending…';
    show('Sending your inquiry. This can take up to a minute, please keep this page open.');
    var slow=setTimeout(function(){show('Still sending… Thanks for your patience. You can also email me directly at <a href="mailto:'+mail+'">'+mail+'</a>.');},20000);
    var ctrl=window.AbortController?new AbortController():null;
    var stop=setTimeout(function(){ if(ctrl) ctrl.abort(); },120000);
    fetch(f.action.replace('formsubmit.co/','formsubmit.co/ajax/'),{method:'POST',body:new FormData(f),headers:{'Accept':'application/json'},signal:ctrl?ctrl.signal:undefined})
      .then(function(r){return r.json();})
      .then(function(d){ if(String(d.success)==='true'){ location.href='/book/thanks/'; } else { throw new Error(d.message||'failed'); } })
      .catch(function(){
        btn.disabled=false; btn.textContent='Send Inquiry';
        var body=encodeURIComponent(['Name: '+f.Name.value,'Organization: '+f.Organization.value,'Looking for: '+f['Inquiry type'].value,'Event date: '+f['Event date'].value,'',f.Message.value].join('\n'));
        show('Sorry, the form didn\u2019t go through. <a href="mailto:'+mail+'?subject='+encodeURIComponent('Booking inquiry')+'&body='+body+'">Send it by email instead</a>. Your message is already filled in.');
      })
      .finally(function(){clearTimeout(slow);clearTimeout(stop);});
  });
})();
