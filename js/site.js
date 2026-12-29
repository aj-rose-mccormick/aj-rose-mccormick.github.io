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
