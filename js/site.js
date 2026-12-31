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

/* Booking form: Web3Forms. Until the access key is pasted into book/index.html, Send shows a friendly note instead of posting. */
(function(){
  var f=document.querySelector('form.booking-form'); if(!f) return;
  var key=f.querySelector('input[name="access_key"]');
  var btn=f.querySelector('.submit-btn');
  var status=f.querySelector('.form-status');
  f.addEventListener('submit',function(e){
    if(!key || !key.value || key.value.indexOf('PASTE_')===0){
      e.preventDefault();
      if(status){
        status.innerHTML='Thanks for reaching out! The booking form is being updated right now, so it can\'t send messages yet. Please reach me on <a href="https://www.instagram.com/thefeminist.who.riots/">Instagram</a> or <a href="https://www.linkedin.com/in/aj-mccormick">LinkedIn</a> in the meantime.';
        status.hidden=false;
      }
      return;
    }
    if(btn){ btn.textContent='Sending…'; }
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
