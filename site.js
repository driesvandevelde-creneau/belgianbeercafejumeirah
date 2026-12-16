/* 'reopen' shows the reopening announcement on the home banner; 'open' shows the live Tonight banner (open status and tonight's offers). */
var SITE_MODE = 'reopen';
document.querySelectorAll('[data-mode]').forEach(function (el) { el.hidden = el.getAttribute('data-mode') !== SITE_MODE; });
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* burger closes after a tap on a same-page link */
  var burger = $('details.burger');
  $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { if (burger) burger.open = false; }); });

  /* ---------- Dubai clock: open status, today ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var CLOSE = [2, 2, 2, 2, 2, 3, 3]; // closing hour after midnight, by opening day
  var TONIGHT = {
    0: 'Happy Hour 3pm - 7pm',
    1: 'Happy Hour 3pm - 7pm',
    2: 'Happy Hour 3pm - 7pm',
    3: "Ladies' Night 6pm - 11pm · Happy Hour 3pm - 7pm",
    4: 'Steak Night 6pm - 11pm, AED 399 for two · Happy Hour 3pm - 7pm',
    5: 'Friday Night Brunch 7pm - 10pm · Happy Hour 3pm - 7pm',
    6: 'Saturday Brunch 2pm - 5pm · Happy Hour 3pm - 7pm'
  };
  function dubaiNow() {
    try {
      var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      var dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      return { dow: dow, h: parseInt(o.hour, 10), m: parseInt(o.minute, 10) };
    } catch (e) { var d = new Date(); return { dow: d.getDay(), h: d.getHours(), m: d.getMinutes() }; }
  }
  function fmt(h) { return h === 0 ? 'midnight' : h === 12 ? '12pm' : h > 12 ? (h - 12) + 'pm' : h + 'am'; }
  function clock() {
    var n = dubaiNow(), today = n.dow, yday = (today + 6) % 7, open, text;
    if (n.h < CLOSE[yday]) { open = true; text = 'Open now · until ' + fmt(CLOSE[yday]); }
    else if (n.h >= 12) { open = true; text = 'Open now · until ' + fmt(CLOSE[today]); }
    else { open = false; text = 'Closed · opens today at 12pm'; }
    // the business day runs past midnight: before closing time it is still yesterday's night
    var bday = n.h < CLOSE[yday] ? yday : today;
    $$('[data-status]').forEach(function (s) { s.classList.toggle('is-closed', !open); });
    $$('[data-status-text]').forEach(function (s) { s.textContent = text; });
    var t = $('[data-tonight]'); if (t) t.textContent = DAYS[bday] + ': ' + TONIGHT[bday];
    $$('.wk__row').forEach(function (r) { r.classList.toggle('is-today', (r.getAttribute('data-days') || '').indexOf(String(bday)) >= 0 && r.getAttribute('data-days') !== '0123456'); });
    $$('[data-dday]').forEach(function (d) { d.classList.toggle('day--today', d.getAttribute('data-dday') === String(bday)); });
    $$('[data-hday]').forEach(function (d) { d.classList.toggle('is-today', d.getAttribute('data-hday') === String(bday)); });
  }

  /* ---------- toast + copy ---------- */
  var toast = $('[data-toast]'), tt;
  function say(msg) { toast.textContent = msg; toast.hidden = false; clearTimeout(tt); tt = setTimeout(function () { toast.hidden = true; }, 2200); }
  function copyText(text, fallbackEl) {
    function fallback() {
      if (fallbackEl) { var r = document.createRange(); r.selectNodeContents(fallbackEl); var s = getSelection(); s.removeAllRanges(); s.addRange(r); say('Selected. Press copy on your keyboard'); }
      else say('Copy is not available here');
    }
    try { navigator.clipboard.writeText(text).then(function () { say('Copied'); }, fallback); } catch (e) { fallback(); }
  }
  $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () { copyText(b.getAttribute('data-copy'), b.previousElementSibling); }); });

  /* ---------- menu reader ---------- */
  var M = function (n, c) { var a = []; for (var i = 1; i <= c; i++) a.push('img/menus/' + n + '-' + i + '.jpg'); return a; };
  var R8 = M('restaurant', 8);
  var PAGES = {
    food: R8.slice(0, 4), drinks: R8.slice(4, 8), hh: [R8[7]],
    brunch: M('brunch', 2), ladies: M('ladies', 2), steak: M('steak', 2), kids: M('kids', 2),
    table: M('festive-table', 2), group: M('festive-group', 1), xmas: M('xmas-brunch', 2), nye: M('nye', 3), events: M('events', 7)
  };
  var CATS = { food: 'Food', drinks: 'Drinks', hh: 'Happy Hour', brunch: 'Brunch', ladies: "Ladies' Night", steak: 'Steak Night', kids: 'Kids menu', table: 'The Festive Table', group: 'Festive group menu', xmas: 'Double Christmas Brunch', nye: "New Year's Eve", events: 'Events & group packages' };
  var reader = $('#reader');
  if (reader) {
  var sel = $('[data-sel]'), cat = 'food', page = 0, opener = null;
  function draw() {
    var n = PAGES[cat].length; page = (page + n) % n;
    var img = $('[data-reader-page]'); img.src = PAGES[cat][page]; img.alt = CATS[cat] + ' menu, page ' + (page + 1);
    $('[data-reader-title]').textContent = CATS[cat] + ' · Page ' + (page + 1) + ' of ' + n;
    sel.value = cat;
    $('[data-prev]').hidden = $('[data-next]').hidden = n < 2;
  }
  function openReader(c, from) { cat = c; page = 0; opener = from; draw(); reader.hidden = false; document.body.style.overflow = 'hidden'; $('[data-close]').focus(); }
  function closeReader() { reader.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); }
  $$('[data-open]').forEach(function (b) { b.addEventListener('click', function () { openReader(b.getAttribute('data-open'), b); }); });
  sel.addEventListener('change', function () { cat = sel.value; page = 0; draw(); });
  $('[data-prev]').addEventListener('click', function () { page--; draw(); });
  $('[data-next]').addEventListener('click', function () { page++; draw(); });
  $('[data-close]').addEventListener('click', closeReader);
  reader.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeReader();
    else if (e.key === 'ArrowRight') { page++; draw(); }
    else if (e.key === 'ArrowLeft') { page--; draw(); }
  });

  }

  /* ---------- group enquiry (Groups & events page only) ---------- */
  var form = $('#enq'), sent = $('[data-sent]'), err = $('[data-err]');
  if (form) {
  try { var t0 = new Date(); $('#f-date').min = t0.toISOString().slice(0, 10); } catch (e) {}
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, miss = [];
    if (!f.name.value.trim()) miss.push('your name');
    if (!f.email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) miss.push('a valid email');
    if (!f.date.value) miss.push('a date');
    if (!f.guests.value || +f.guests.value < 1) miss.push('the number of guests');
    if (miss.length) { err.textContent = 'Please add ' + miss.join(', ') + '.'; return; }
    err.textContent = '';
    var d = f.date.value ? new Date(f.date.value + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    var lines = [
      'Group enquiry: ' + f.occasion.value,
      '',
      'Name: ' + f.name.value.trim(),
      f.company.value.trim() ? 'Company: ' + f.company.value.trim() : null,
      'Email: ' + f.email.value.trim(),
      f.phone.value.trim() ? 'Phone: ' + f.phone.value.trim() : null,
      'Date: ' + d,
      'Guests: ' + f.guests.value,
      f.message.value.trim() ? '\n' + f.message.value.trim() : null
    ].filter(function (x) { return x !== null; });
    var body = lines.join('\n');
    $('[data-sent-text]').textContent = body;
    $('[data-mailto]').href = 'mailto:info@belgianbeercafejumeirah.com?subject=' + encodeURIComponent('Group enquiry: ' + f.occasion.value + ' · ' + d) + '&body=' + encodeURIComponent(body);
    form.hidden = true; sent.hidden = false;
  });
  $('[data-copy-sent]').addEventListener('click', function () { copyText($('[data-sent-text]').textContent, $('[data-sent-text]')); });
  $('[data-edit]').addEventListener('click', function () { sent.hidden = true; form.hidden = false; });
  }

  clock(); setInterval(clock, 60000);
})();
