import './style.css';

(function () {
  if (!document.getElementById('lead')) {
    var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (x) {}
    var inr = /^Asia\/(Calcutta|Kolkata)$/.test(z);
    document.querySelectorAll('[data-inr]').forEach(function (n) { n.textContent = inr ? n.dataset.inr : n.dataset.usd; });
    return;
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Currency: rupees for visitors in India, dollars for everyone else */
  var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var cur = /^Asia\/(Calcutta|Kolkata)$/.test(tz) ? 'INR' : 'USD';
  var curBtns = [].slice.call(document.querySelectorAll('.cur button'));
  function applyCur() {
    [].slice.call(document.querySelectorAll('[data-inr]')).forEach(function (n) { n.textContent = cur === 'INR' ? n.dataset.inr : n.dataset.usd; });
    curBtns.forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.c) === cur)); });
  }
  var BUD = {
    INR: ['Under ₹10,000', '₹10,000 to ₹25,000', '₹25,000 to ₹50,000', '₹50,000 and above'],
    USD: ['Under $300', '$300 to $700', '$700 to $1,500', '$1,500 and above']
  };

  /* Lantern */
  var scene = document.getElementById('scene'), hint = document.getElementById('hint');
  var idle = true, idleTimer = null;
  function setLamp(x, y) { scene.style.setProperty('--mx', x + '%'); scene.style.setProperty('--my', y + '%'); }
  function setR() { scene.style.setProperty('--r', Math.round(scene.offsetWidth * 0.27) + 'px'); }
  setR(); window.addEventListener('resize', setR);
  setLamp(50, 45);
  function move(e) {
    var r = scene.getBoundingClientRect();
    setLamp(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)), Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)));
    idle = false; hint.style.opacity = 0;
    clearTimeout(idleTimer); idleTimer = setTimeout(function () { idle = true; }, 3500);
  }
  scene.addEventListener('pointermove', move);
  scene.addEventListener('pointerdown', move);
  if (!reduce) {
    (function wander(t) {
      if (idle) setLamp(50 + 30 * Math.sin(t / 2600), 46 + 24 * Math.sin(t / 1900 + 1));
      requestAnimationFrame(wander);
    })(0);
  }

  /* Tap to open a building card on touch screens */
  var hss = [].slice.call(document.querySelectorAll('.hs'));
  hss.forEach(function (h) {
    h.querySelector('button').addEventListener('click', function () {
      var link = h.querySelector('.card a');
      if (window.matchMedia('(hover: hover)').matches && link) {
        if (link.target === '_blank') window.open(link.href, '_blank', 'noopener'); else location.hash = link.getAttribute('href');
        return;
      }
      var was = h.classList.contains('open');
      hss.forEach(function (x) { x.classList.remove('open'); });
      if (!was) h.classList.add('open');
    });
  });

  /* Plan your plot */
  var QS = [
    { k: 'type', q: 'What kind of business do you run?', o: ['Clinic', 'Salon', 'Café or restaurant', 'Shop or product brand', 'Real estate', 'Coaching or education', 'Something else'] },
    { k: 'find', q: 'How do customers find you today?', o: ['Only word of mouth', 'Instagram or WhatsApp', 'Google listing', 'Amazon or Flipkart'] },
    { k: 'need', q: 'What should your website do?', multi: true, o: ['Show my work and details', 'Take bookings or enquiries', 'Sell products online', 'WhatsApp automation', 'Amazon and Flipkart listings'] },
    { k: 'budget', q: 'What budget feels right?', o: [] },
    { k: 'when', q: 'When do you want to start?', o: ['This week', 'This month', 'Just exploring'] }
  ];
  var PK = [
    { n: 'Launch', inr: '₹9,999', usd: '$299' }, { n: 'Growth', inr: '₹19,999', usd: '$599' }, { n: 'Premium', inr: '₹39,999', usd: '$1,199' }, { n: 'Custom', inr: 'Custom quote', usd: 'Custom quote' }
  ];
  var step = 0, ans = {}, multi = [];
  var panel = document.getElementById('panel'), stack = document.getElementById('stack'), lotname = document.getElementById('lotname');

  function floors(n, done) {
    stack.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var f = document.createElement('div');
      f.className = 'fl' + (i === n - 1 && done ? ' last' : '');
      f.style.bottom = (i * 36) + 'px';
      f.style.animationDelay = (done ? i * 0.12 : 0) + 's';
      f.innerHTML = '<i class="f1"></i><i class="f2"></i><i class="f3"></i><i class="f4"></i><i class="top"></i>';
      stack.appendChild(f);
    }
    lotname.textContent = ans.type ? 'Your ' + ans.type.toLowerCase() + ' building' : 'Empty plot';
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }

  function render() {
    panel.innerHTML = '';
    if (step >= QS.length) return result();
    QS[3].o = BUD[cur];
    var q = QS[step];
    panel.appendChild(el('div', 'prog', 'Question ' + (step + 1) + ' of ' + QS.length));
    panel.appendChild(el('h3', '', q.q));
    var wrap = el('div', 'opts');
    q.o.forEach(function (o) {
      var b = el('button', 'opt', o); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        if (q.multi) {
          var i = multi.indexOf(o);
          if (i > -1) multi.splice(i, 1); else multi.push(o);
          b.setAttribute('aria-pressed', String(i === -1));
        } else { ans[q.k] = o; if (q.k === 'budget') ans.bi = q.o.indexOf(o); step++; floors(step, false); render(); }
      });
      wrap.appendChild(b);
    });
    panel.appendChild(wrap);
    if (q.multi) {
      var nx = el('button', 'btn btn-copper next', 'Next'); nx.type = 'button';
      nx.addEventListener('click', function () {
        ans[q.k] = multi.length ? multi.slice() : ['Show my work and details'];
        step++; floors(step, false); render();
      });
      panel.appendChild(nx);
    }
  }

  function result() {
    var needs = ans.need || [];
    var bi = ans.bi;
    var big = needs.some(function (n) { return n === 'Sell products online' || n === 'WhatsApp automation' || n === 'Amazon and Flipkart listings'; }) || bi === 3;
    var idx = big ? 3 : (bi >= 2 ? 2 : (bi === 1 ? 1 : 0));
    var pk = PK[idx]; pk = { n: pk.n, p: cur === 'INR' ? pk.inr : pk.usd };
    floors(5, true);
    panel.className = 'panel result';
    panel.appendChild(el('div', 'prog', 'Your building is up'));
    panel.appendChild(el('h3', '', 'Best fit: ' + pk.n));
    panel.appendChild(el('div', 'price', pk.p));
    var dl = el('dl');
    [['Business', ans.type], ['Found today via', ans.find], ['Needs', needs.join(', ')], ['Budget', ans.budget], ['Start', ans.when]].forEach(function (r) {
      var d = el('div'); d.appendChild(el('dt', '', r[0])); d.appendChild(el('dd', '', r[1])); dl.appendChild(d);
    });
    panel.appendChild(dl);
    var msg = 'Hi Aish, I planned my plot on Web District.\nBusiness: ' + ans.type + '\nFound today via: ' + ans.find + '\nNeeds: ' + needs.join(', ') + '\nBudget: ' + ans.budget + '\nStart: ' + ans.when + '\nBest fit: ' + pk.n + (pk.n === 'Custom' ? '' : ' (' + pk.p + ')');
    var act = el('div', 'actions');
    var wa = el('a', 'btn btn-copper', 'Send to Aish on WhatsApp');
    wa.href = 'https://wa.me/919321390863?text=' + encodeURIComponent(msg); wa.target = '_blank'; wa.rel = 'noopener';
    var re = el('button', 'btn btn-line', 'Start again'); re.type = 'button';
    re.addEventListener('click', function () { step = 0; ans = {}; multi = []; panel.className = 'panel'; floors(0, false); render(); });
    act.appendChild(wa); act.appendChild(re); panel.appendChild(act);
    panel.appendChild(el('p', 'note', 'This is a starting point. I confirm the exact scope and price with you on WhatsApp.'));
  }
  panel.className = 'panel';
  floors(0, false); applyCur(); render();
  curBtns.forEach(function (b) { b.addEventListener('click', function () { cur = b.dataset.c; applyCur(); render(); }); });

  /* Contact form: sends to email through Web3Forms, falls back to WhatsApp */
  var KEY = import.meta.env.VITE_WEB3FORMS_KEY;
  var form = document.getElementById('lead'), out = document.getElementById('lead-out'), ferr = document.getElementById('f-err');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), name = (d.get('name') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('msg') || '').trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || !msg) { ferr.hidden = false; return; }
    ferr.hidden = true;
    var text = 'Hi Aish, I filled in your contact form.\nName: ' + name + '\nEmail: ' + email + '\nBusiness: ' + d.get('biz') + (d.get('budget') ? '\nBudget: ' + d.get('budget') : '') + '\nNeed: ' + msg;
    function fallback(note) {
      out.innerHTML = '';
      out.appendChild(el('p', '', note));
      var wa = el('a', 'btn btn-copper', 'Send on WhatsApp'); wa.href = 'https://wa.me/919321390863?text=' + encodeURIComponent(text); wa.target = '_blank'; wa.rel = 'noopener';
      out.appendChild(wa);
      form.hidden = true; out.hidden = false;
    }
    if (!KEY) { fallback('The form is not connected yet. Please send your details on WhatsApp instead.'); return; }
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending...';
    d.append('access_key', KEY); d.append('subject', 'New enquiry from ' + name + ' (BusinessWebsites.co)'); d.append('from_name', 'BusinessWebsites.co');
    fetch('https://api.web3forms.com/submit', { method: 'POST', body: d }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.success) throw new Error('fail');
      out.innerHTML = ''; out.appendChild(el('p', '', 'Thanks ' + name + ', I got your details and will reply within a day.'));
      form.hidden = true; out.hidden = false;
    }).catch(function () { btn.disabled = false; btn.textContent = 'Send my details'; fallback('Something went wrong sending the form. Please send your details on WhatsApp instead.'); });
  });
})();
