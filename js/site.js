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

/* Booking form: opens the visitor's email app with the inquiry filled in (no outside service) */
(function(){
  var f=document.querySelector('form.booking-form'); if(!f) return;
  var st=f.querySelector('.form-status');
  var mail='aj.rose.mccormick'+'@'+'gmail.com';
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var v=function(n){var el=f.elements[n];return el?el.value.trim():'';};
    var name=v('Name'), org=v('Organization');
    var subject='Booking inquiry from '+name+(org?' ('+org+')':'');
    var body=['Name: '+name,'Email: '+v('Email'),'Organization: '+org,'Looking for: '+v('Inquiry type'),'Event date: '+v('Event date'),'',v('Message')].join('\n');
    var href='mailto:'+mail+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    if(st){st.hidden=false; st.innerHTML='Your email app should open with your message filled in. Press send there to reach me. If nothing opened, <a href="'+href+'">try again</a> or email me at <a href="mailto:'+mail+'">'+mail+'</a>.';}
    window.location.href=href;
  });
})();

/* Testimonial slider: quotes live in /data/testimonials.json */
(function(){
  var els=document.querySelectorAll('.t-slider'); if(!els.length||!window.fetch) return;
  fetch('/data/testimonials.json').then(function(r){return r.json();}).then(function(all){
    els.forEach(function(el){
      var page=el.getAttribute('data-page');
      var qs=all.filter(function(q){return q.pages.indexOf(page)>-1;}).map(function(q){return q.quote;});
      if(!qs.length){el.closest('section').remove();return;}
      var box=el.querySelector('.t-quote'), count=el.querySelector('.t-count'), vp=el.querySelector('.t-viewport'), i=0, timer;
      var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      function fit(){ /* keep height steady: size to the longest quote */
        var h=0, keep=box.textContent; qs.forEach(function(q){box.textContent='\u201C'+q+'\u201D'; h=Math.max(h,box.offsetHeight);}); box.textContent=keep; vp.style.minHeight=h+'px'; }
      function show(n,anim){ i=(n+qs.length)%qs.length;
        var put=function(){box.textContent='\u201C'+qs[i]+'\u201D'; count.textContent=(i+1)+' / '+qs.length; box.classList.remove('out');};
        if(anim&&!reduce){box.classList.add('out'); setTimeout(put,250);} else put(); }
      function play(){ stop(); if(!reduce) timer=setInterval(function(){show(i+1,true);},8000); }
      function stop(){ clearInterval(timer); }
      el.querySelector('.t-prev').addEventListener('click',function(){show(i-1,true);play();});
      el.querySelector('.t-next').addEventListener('click',function(){show(i+1,true);play();});
      el.addEventListener('mouseenter',stop); el.addEventListener('mouseleave',play);
      el.addEventListener('focusin',stop); el.addEventListener('focusout',play);
      var x0=null; el.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
      el.addEventListener('touchend',function(e){ if(x0===null) return; var dx=e.changedTouches[0].clientX-x0; if(Math.abs(dx)>40){show(i+(dx<0?1:-1),true);play();} x0=null; });
      if(qs.length<2){el.querySelectorAll('.t-arrow').forEach(function(b){b.hidden=true;}); count.hidden=true;}
      show(0,false); fit(); window.addEventListener('resize',fit); play();
    });
  }).catch(function(){ document.querySelectorAll('.t-slider').forEach(function(el){el.closest('section').remove();}); });
})();
