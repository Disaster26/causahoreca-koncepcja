(function(){
var top=document.getElementById('top'),home=document.body.classList.contains('home');
if(home){var sc=function(){top.classList.toggle('solid',scrollY>40)};sc();addEventListener('scroll',sc,{passive:true})}
var r=document.getElementById('rok');if(r)r.textContent=new Date().getFullYear();
var mm=document.querySelector('.mmenu'),bg=document.querySelector('.burger');
bg.onclick=function(){mm.classList.add('on');bg.setAttribute('aria-expanded','true');document.body.style.overflow='hidden'};
function cm(){mm.classList.remove('on');bg.setAttribute('aria-expanded','false');document.body.style.overflow=''}
mm.querySelector('.x').onclick=cm;mm.querySelectorAll('nav a').forEach(function(a){a.onclick=cm});

/* przeciaganie mysza (karuzele, galeria) */
var moved=false;
function drag(el,snap){var down=false,sx=0,sl=0;
  el.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=false;sx=e.clientX;sl=el.scrollLeft;el.classList.add('drag')});
  addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5)moved=true;el.scrollLeft=sl-dx});
  addEventListener('pointerup',function(){if(!down)return;down=false;el.classList.remove('drag');if(snap){var i=Math.round(el.scrollLeft/el.clientWidth);el.scrollTo({left:i*el.clientWidth,behavior:'smooth'})}});
}
document.querySelectorAll('.slides').forEach(function(s){
  var dots=s.parentNode.querySelectorAll('.dots i');
  s.addEventListener('scroll',function(){var i=Math.round(s.scrollLeft/s.clientWidth);dots.forEach(function(d,k){d.classList.toggle('on',k===i)})},{passive:true});
  drag(s,true);
});
var gl=document.querySelector('.gal'),gc=document.querySelector('.gcnt');
if(gl){drag(gl,false);var gb=[].slice.call(gl.querySelectorAll('button'));
  gl.addEventListener('scroll',function(){var l=gl.getBoundingClientRect().left,k=0;gb.forEach(function(b,i){if(b.getBoundingClientRect().left-l<gl.clientWidth*0.25)k=i});if(gc)gc.textContent=(k+1)+' / '+gb.length},{passive:true});}
var ar=document.querySelector('.areas'),cn=document.querySelector('.swipe .cnt');
if(ar&&cn)ar.addEventListener('scroll',function(){var c=ar.querySelector('.area');var i=Math.round(ar.scrollLeft/(c.offsetWidth+16));cn.textContent=(i+1)+' / '+ar.children.length},{passive:true});

/* lightbox */
var lb=document.querySelector('.lb'),li=lb.querySelector('img'),cap=lb.querySelector('.cap'),set=[],ix=0;
function show(){li.src=set[ix].src;li.alt=set[ix].alt;cap.textContent=set[ix].g+(set.length>1?'  '+(ix+1)+' / '+set.length:'');lb.querySelector('.pv').style.display=lb.querySelector('.nx').style.display=set.length>1?'':'none'}
function open(btns,i,g){set=btns.map(function(b){var im=b.querySelector('img');return{src:b.getAttribute('data-full'),alt:im?im.alt:'',g:g||''}});ix=i;show();lb.classList.add('on');lb.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';lb.querySelector('.x').focus()}
function close(){lb.classList.remove('on');lb.setAttribute('aria-hidden','true');document.body.style.overflow=''}
function bind(box,g){var b=[].slice.call(box.querySelectorAll('button[data-full]'));b.forEach(function(x,i){x.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false;return}open(b,i,g)})})}
document.querySelectorAll('.area').forEach(function(a){bind(a,a.getAttribute('data-g'))});
document.querySelectorAll('[data-lb]').forEach(function(a){bind(a,a.getAttribute('data-lb'))});
lb.querySelector('.x').onclick=close;
lb.querySelector('.pv').onclick=function(){ix=(ix-1+set.length)%set.length;show()};
lb.querySelector('.nx').onclick=function(){ix=(ix+1)%set.length;show()};
lb.addEventListener('click',function(e){if(e.target===lb)close()});
addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')lb.querySelector('.pv').click();if(e.key==='ArrowRight')lb.querySelector('.nx').click()});
var tx0=0;lb.addEventListener('touchstart',function(e){tx0=e.touches[0].clientX},{passive:true});
lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx0;if(Math.abs(d)>50&&set.length>1){(d<0?lb.querySelector('.nx'):lb.querySelector('.pv')).click()}});

/* mapa dopiero po kliknieciu */
var mp=document.getElementById('mapa');
if(mp)mp.querySelector('button').onclick=function(){mp.innerHTML='<iframe title="Mapa dojazdu: ul. Marszałkowska 58, Warszawa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Marsza%C5%82kowska+58,+00-545+Warszawa&output=embed"></iframe>'};

/* formularz */
var f=document.getElementById('form');
if(f){
  var q=new URLSearchParams(location.search).get('temat');
  if(q){var m=f.querySelector('[name=m]');if(!m.value)m.value='Proszę o ofertę: '+q+'\n';}
  var ok=f.querySelector('.ok');
  f.addEventListener('submit',function(e){e.preventDefault();
    var bad=null;f.querySelectorAll('[required]').forEach(function(x){var v=x.type==='checkbox'?x.checked:x.value.trim();x.classList.toggle('err',!v);if(!v&&!bad)bad=x});
    var em=f.querySelector('[name=e]');if(!bad&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em.value.trim())){em.classList.add('err');bad=em}
    if(bad){ok.textContent='Proszę uzupełnić zaznaczone pola.';ok.classList.add('on');bad.focus();return}
    if(/wylinka-podglad\.pl|github\.io|localhost|127\.0\.0\.1/.test(location.hostname)){ok.textContent='To adres testowy strony. Na causahoreca.com formularz wyśle zapytanie na adres firmy.';ok.classList.add('on');return}
    var b=f.querySelector('button[type=submit]');b.disabled=true;ok.textContent='Wysyłam...';ok.classList.add('on');
    fetch(f.action,{method:'POST',body:new FormData(f),headers:{'X-Requested-With':'fetch'}}).then(function(r){return r.json()}).then(function(j){
      if(j.ok){ok.textContent='Dziękujemy, zapytanie zostało wysłane. Odpowiemy możliwie szybko. Potwierdzenie wysłaliśmy na podany adres e-mail (jeśli go nie widać, proszę zajrzeć do folderu Spam).';f.reset()}
      else{ok.textContent=j.msg||'Nie udało się wysłać. Prosimy o kontakt: office@causahoreca.com.'}b.disabled=false})
    .catch(function(){ok.textContent='Nie udało się wysłać. Prosimy o kontakt: office@causahoreca.com lub tel. 22 252 31 75.';b.disabled=false});
  });
}
})();

(function(){var b=document.getElementById('fbpokaz'),f=document.getElementById('fbfeed');if(!b||!f)return;b.addEventListener('click',function(){f.hidden=false;if(!f.firstChild){var w=Math.max(180,Math.min(500,f.clientWidth||500)),i=document.createElement('iframe');i.style.maxWidth=w+'px';i.title='Posty CAUSA HORECA na Facebooku';i.loading='lazy';i.src='https://www.facebook.com/plugins/page.php?href='+encodeURIComponent('https://www.facebook.com/CAUSAHORECA')+'&tabs=timeline&width='+w+'&height=640&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false';f.appendChild(i)}f.hidden=false;b.hidden=true})})();
