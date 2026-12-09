/* Topane: book the UKH football pitch. CSE304 HCI coursework app (demo data, no server).
   Screens, words, colours and sizes follow the Figma file, page "07 Final". */
(() => {
  'use strict';

  const app = document.getElementById('app');
  const live = document.getElementById('live');
  const ICONS = window.TOPANE_ICONS;
  const LOGO = window.TOPANE_LOGO;

  /* ---------- Demo data: the same week as the Figma screens ---------- */
  const DAYS = [
    { id: 'mon', short: 'Mon', long: 'Monday', date: 2 },
    { id: 'tue', short: 'Tue', long: 'Tuesday', date: 3 },
    { id: 'wed', short: 'Wed', long: 'Wednesday', date: 4 },
    { id: 'thu', short: 'Thu', long: 'Thursday', date: 5 },
    { id: 'fri', short: 'Fri', long: 'Friday', date: 6 }
  ];
  const HOURS = [17, 18, 19, 20, 21, 22];
  const OTHERS = {
    mon: [17, 19, 20, 22],
    tue: [17, 22],
    wed: [17, 18, 22],
    thu: [17, 18, 19, 20, 21, 22],
    fri: [22]
  };
  const STORE_KEY = 'topane.v1';
  const fresh = () => ({
    bookings: [{ ref: 'PT-0611-007', day: 'fri', hour: 16 }],
    next: 18,
    reminders: { dayBefore: true, updates: false }
  });

  const dayById = (id) => DAYS.find((d) => d.id === id);

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && Array.isArray(s.bookings) && s.reminders && Number.isInteger(s.next)) {
        s.bookings = s.bookings.filter((b) => b && dayById(b.day) && Number.isInteger(b.hour) && /^PT-\d{4}-\d{3}$/.test(b.ref));
        s.reminders = { dayBefore: !!s.reminders.dayBefore, updates: !!s.reminders.updates };
        return s;
      }
    } catch (e) { /* storage blocked or broken: start fresh */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* the app still works without storage */ }
  }

  let state = load();
  const ui = { day: null, sel: null, error: null, errorFresh: false, flash: null, notice: null };

  /* ---------- Helpers ---------- */
  const pad = (n, len) => String(n).padStart(len, '0');
  const h12 = (h) => ((h + 11) % 12) + 1;
  const ampm = (h) => (h % 24 < 12 ? 'AM' : 'PM');
  const fmt = (h) => `${h12(h)}:00 ${ampm(h)}`;
  const range = (h) => `${h12(h)}:00–${h12(h + 1)}:00 ${ampm(h + 1)}`;
  const mine = (day, hour) => state.bookings.some((b) => b.day === day && b.hour === hour);
  const isTaken = (day, hour) => OTHERS[day].includes(hour) || mine(day, hour);
  const freeHours = (day) => HOURS.filter((h) => !isTaken(day, h));
  const booking = (ref) => state.bookings.find((b) => b.ref === ref);
  const sorted = () => state.bookings.slice().sort((a, b) =>
    DAYS.findIndex((d) => d.id === a.day) - DAYS.findIndex((d) => d.id === b.day) || a.hour - b.hour);
  function nextFree() {
    for (const day of DAYS) {
      const free = freeHours(day.id);
      if (free.length) return { day, hour: free[0] };
    }
    return null;
  }
  const takenMessage = (day, hour) => (mine(day, hour)
    ? `You already booked ${fmt(hour)}. Choose another free time.`
    : 'Choose a free time to continue. Grey times are already booked.');
  const announce = (msg) => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); };

  const icon = (name, size = 24) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name].map((d) => `<path d="${d}"/>`).join('')}</svg>`;
  const logo = (size = 40) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">${LOGO}</svg>`;
  const pitch = ({ opacity = 1, ball = 0 } = {}) =>
    `<svg viewBox="0 0 256 160" fill="none" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="1.6" opacity="${opacity}"><rect x="1" y="1" width="254" height="158"/><line x1="128" y1="1" x2="128" y2="159"/><circle cx="128" cy="80" r="29"/><rect x="1" y="40" width="38" height="80"/><rect x="217" y="40" width="38" height="80"/><rect x="1" y="62" width="14" height="35"/><rect x="241" y="62" width="14" height="35"/></g>${ball ? `<circle cx="128" cy="80" r="${ball}" fill="#C8F03C"/>` : ''}</svg>`;

  /* ---------- Shared parts ---------- */
  const topbar = (title, parent) => `
    <header class="topbar">
      <a class="back" href="${parent}" data-action="back" data-key="back" aria-label="Back">${icon('back', 22)}</a>
      <h1 class="t-heading">${title}</h1>
      <span class="spacer"></span>
    </header>`;

  const tabbar = (active) => {
    const tabs = [['home', 'Home', 'home'], ['book', 'Book', 'calendar'], ['bookings', 'My bookings', 'list'], ['account', 'Account', 'user']];
    return `<nav class="tabbar" aria-label="Main">${tabs.map(([id, label, ic]) =>
      `<a class="tab" href="#/${id}" data-key="tab-${id}"${id === active ? ' aria-current="page"' : ''}>${icon(ic)}<span>${label}</span></a>`).join('')}</nav>`;
  };

  const bookingCard = (b, href) => {
    const d = dayById(b.day);
    const inner = `
      <span class="date"><span class="t-label">${d.short}</span><span class="t-number">${d.date}</span></span>
      <span class="text">
        <span class="t-strong">UKH Futsal Pitch</span>
        <span class="t-small muted">${range(b.hour)} · 60 min</span>
        <span class="status-chip">${icon('check', 14)}Confirmed</span>
      </span>
      <span class="chev">${icon('next', 20)}</span>`;
    return `<a class="booking" href="${href}" data-key="bk-${b.ref}" aria-label="${d.long} ${d.date} November, ${range(b.hour)}, UKH Futsal Pitch, confirmed">${inner}</a>`;
  };

  const ticket = (b, status) => {
    const d = dayById(b.day);
    return `
    <div class="ticket">
      <div class="ticket-pitch">${pitch({ opacity: 0.13 })}</div>
      <div class="ticket-top">
        <p class="ticket-status"><span class="check">${icon('check', 12)}</span><span class="t-label">${status}</span></p>
        <p class="t-mega">${fmt(b.hour)}</p>
        <p class="t-strong dim80">${d.long}, ${d.date} November 2026 · 60 min</p>
      </div>
      <div class="tear"></div>
      <dl class="ticket-bottom">
        <div><dt class="t-label">Pitch</dt><dd class="t-strong">UKH Futsal</dd></div>
        <div><dt class="t-label">Game</dt><dd class="t-strong">6 vs 6</dd></div>
        <div><dt class="t-label">Reference</dt><dd class="t-strong">${b.ref}</dd></div>
      </dl>
    </div>`;
  };

  const infoRow = (ic, label, value) => `
    <div class="row">${icon(ic, 20)}<div><p class="t-small muted">${label}</p><p class="t-strong">${value}</p></div></div>`;

  /* ---------- Screens ---------- */
  const SCREENS = {
    welcome: () => ({ title: 'Welcome', cls: 'welcome', html: `
      <div class="brand">${logo(40)}<span class="t-heading">Topane</span></div>
      <div class="pitch-wrap">${pitch({ opacity: 0.16, ball: 4.8 })}</div>
      <div class="bottom">
        <div class="headline">
          <p class="t-label lime">UKH Futsal Pitch · 6 vs 6</p>
          <h1 class="t-mega">Make time for football.</h1>
          <p class="t-body dim75">Book the UKH pitch for your team, between classes.</p>
        </div>
        <a class="btn btn-primary" href="#/home" data-key="start">Get started</a>
        <p class="t-small center dim60">For UKH students only</p>
      </div>` }),

    home: () => {
      const nf = nextFree();
      const up = sorted()[0];
      const hero = nf ? `
        <p class="t-label lime">Next free time</p>
        <p class="t-mega">${fmt(nf.hour)}</p>
        <p class="t-small dim80">${nf.day.short} ${nf.day.date} Nov · 60 min · UKH Futsal Pitch</p>
        <a class="pill" href="#/book" data-action="go-day" data-day="${nf.day.id}" data-key="pill">See free times${icon('next', 16)}</a>` : `
        <p class="t-label lime">This week</p>
        <p class="t-title">No free times left</p>
        <p class="t-small dim80">Every evening time this week is booked.</p>`;
      const week = DAYS.map((d) => {
        const n = freeHours(d.id).length;
        return `<a class="weekday${n ? '' : ' full'}" href="#/book${n ? '' : '/' + d.id}" data-action="go-day" data-day="${d.id}" data-key="wk-${d.id}" aria-label="${d.long} ${d.date} November, ${n ? n + (n === 1 ? ' free time' : ' free times') : 'full'}">
          <span class="t-small muted">${d.short}</span><span class="t-number">${d.date}</span><span class="t-label">${n ? n + ' free' : 'Full'}</span></a>`;
      }).join('');
      return { title: 'Home', html: `
        <div class="content top">
          <header class="home-head">
            <div class="greeting"><p class="t-label muted">Monday, 2 November</p><h1 class="t-title">Make time for football.</h1></div>
            ${logo(40)}
          </header>
          <section class="hero" aria-label="Next free time">
            <div class="hero-pitch">${pitch({ opacity: 0.16, ball: 6 })}</div>
            ${hero}
          </section>
          <h2 class="t-heading">Free this week</h2>
          <div class="week">${week}</div>
          <h2 class="t-heading">Your upcoming booking</h2>
          ${up ? bookingCard(up, '#/bookings') : `<div class="card"><p class="t-strong">No bookings yet</p><p class="t-small muted">Book a pitch and it will show here.</p></div>`}
          <a class="btn btn-primary" href="#/book" data-key="book">Book a pitch</a>
        </div>
        ${tabbar('home')}` };
    },

    date: () => {
      if (!ui.day || !freeHours(ui.day).length) { const nf = nextFree(); ui.day = nf ? nf.day.id : null; }
      const sel = ui.day ? dayById(ui.day) : null;
      const free = sel ? freeHours(sel.id) : [];
      const days = DAYS.map((d) => {
        const n = freeHours(d.id).length;
        const on = sel && sel.id === d.id;
        return `<button type="button" class="day${n ? '' : ' full'}" data-action="pick-day" data-day="${d.id}" data-key="day-${d.id}" aria-pressed="${on ? 'true' : 'false'}" aria-label="${d.long} ${d.date} November, ${n ? n + (n === 1 ? ' free time' : ' free times') : 'full'}">
          <span class="t-small">${d.short}</span><span class="t-number">${d.date}</span><span class="dot"></span></button>`;
      }).join('');
      const preview = sel ? `
        <p class="t-label muted">${sel.long}, ${sel.date} November</p>
        <div class="line"><span class="t-mega">${free.length}</span><div><p class="t-strong">${free.length === 1 ? 'free time' : 'free times'}</p><p class="t-small muted">First at ${fmt(free[0])} · UKH Futsal Pitch</p></div></div>` : `
        <p class="t-strong">No free times this week</p><p class="t-small muted">Every evening time is booked. Try again next week.</p>`;
      return { title: 'Choose a date', html: `
        ${topbar('Choose a date', '#/home')}
        <div class="content">
          <p class="t-label primary">Step 1 of 3</p>
          <h2 class="t-title">When would your team like to play?</h2>
          <h3 class="t-heading">November 2026</h3>
          <div class="days">${days}</div>
          <p class="t-small muted">Grey days are full.</p>
          <div class="card preview" aria-live="polite">${preview}</div>
        </div>
        <div class="bottombar">
          ${sel ? `<a class="btn btn-primary" href="#/book/${sel.id}" data-key="see">See available times</a>` : `<button type="button" class="btn" disabled>See available times</button>`}
        </div>` };
    },

    times: (r) => {
      const d = r.day;
      const free = freeHours(d.id);
      if (ui.sel && (ui.sel.day !== d.id || isTaken(d.id, ui.sel.hour))) ui.sel = null;
      const sel = ui.sel;
      const chips = HOURS.map((h) => {
        const taken = isTaken(d.id, h);
        const on = !!sel && sel.hour === h;
        const what = taken ? (mine(d.id, h) ? 'your booking' : 'taken') : on ? 'selected' : 'free';
        return `<button type="button" class="time${taken ? ' taken' : ''}" data-action="pick-time" data-hour="${h}" data-key="t-${h}" aria-pressed="${on ? 'true' : 'false'}"${taken ? ' aria-disabled="true"' : ''} aria-label="${fmt(h)}, ${what}">${on ? icon('check', 16) : ''}<span>${fmt(h)}</span></button>`;
      }).join('');
      const banner = ui.error ? `<div class="banner banner-error${ui.errorFresh ? ' pop' : ''}" role="alert">${icon('alert', 22)}<p class="t-small">${ui.error}</p></div>` : '';
      ui.errorFresh = false;
      return { title: 'Choose a time', html: `
        ${topbar('Choose a time', '#/book')}
        <div class="content">
          <p class="t-label primary">Step 2 of 3</p>
          <div class="date-row">
            <div class="text"><h2 class="t-title">${d.long}, ${d.date} November</h2><p class="t-small muted">All times are campus local time</p></div>
            <a class="change" href="#/book" data-action="back" data-key="change" aria-label="Change the day">Change</a>
          </div>
          <h3 class="t-heading">Evening · ${free.length} free</h3>
          <div class="times">${chips}</div>
          ${banner}
          <ul class="legend t-small muted" aria-label="What the colours mean">
            <li><span class="swatch"></span>Free</li><li><span class="swatch selected"></span>Selected</li><li><span class="swatch taken"></span>Taken</li>
          </ul>
          <div class="card selection">
            <span class="halo" style="width:40px;height:40px">${icon('clock', 20)}</span>
            <div>${sel
              ? `<p class="t-strong">${range(sel.hour)} · 60 minutes</p><p class="t-small muted">Reserved only after you confirm.</p>`
              : `<p class="t-strong">No time chosen yet</p><p class="t-small muted">Tap a free time to choose it.</p>`}</div>
          </div>
        </div>
        <div class="bottombar">
          <button type="button" class="btn btn-primary" data-action="continue" data-key="continue">${sel ? `Continue with ${fmt(sel.hour)}` : 'Continue'}</button>
        </div>` };
    },

    empty: (r) => ({ title: `No free times on ${r.day.long}`, html: `
      ${topbar('Choose a time', '#/book')}
      <div class="content state">
        <span class="halo">${pitch()}</span>
        <h2 class="t-title">No free times on ${r.day.long}</h2>
        <p class="t-body muted">Every slot on ${r.day.long}, ${r.day.date} November is booked. Pick another day and we will show the free times.</p>
      </div>
      <div class="bottombar"><a class="btn btn-primary" href="#/book" data-action="back" data-key="another">Choose another day</a></div>` }),

    review: (r) => ({ title: 'Review your booking', html: `
      ${topbar('Review your booking', '#/book/' + r.day.id)}
      <div class="content">
        <p class="t-label primary">Step 3 of 3</p>
        <div><h2 class="t-mega">${fmt(r.hour)}</h2><p class="t-strong">${r.day.long}, ${r.day.date} November 2026 · 60 min</p></div>
        <div class="card rows">
          ${infoRow('pin', 'Place', 'UKH Futsal Pitch · UKH campus')}<div class="divider"></div>
          ${infoRow('users', 'Game', '6 vs 6 · the whole pitch')}<div class="divider"></div>
          ${infoRow('shield', 'Price', 'Free for UKH students')}
        </div>
        <p class="t-small muted">You’re reserving the whole pitch for 60 minutes. If plans change, cancel so another team can play.</p>
      </div>
      <div class="bottombar">
        <button type="button" class="btn btn-primary" data-action="confirm" data-key="confirm">Confirm booking</button>
        <p class="t-small muted">No payment needed</p>
      </div>` }),

    loading: (r) => ({ title: 'Booking your pitch', html: `
      <div class="content state loading" role="status">
        <span class="halo"><span class="loader" aria-hidden="true"><i></i><i></i><i></i></span></span>
        <h1 class="t-title">Booking your pitch…</h1>
        <p class="t-body muted">Checking that ${r.day.long} ${fmt(r.hour)} is still free.</p>
      </div>` }),

    confirmed: (r) => ({ title: 'Booking confirmed', html: `
      <div class="content top gap16">
        <div class="header-block"><h1 class="t-display">You’re all set.</h1><p class="t-body muted">Your time on the pitch is reserved.</p></div>
        ${ticket(r.booking, 'Booking confirmed')}
        <p class="t-small muted">Arrive 5 minutes early and finish by ${fmt(r.booking.hour + 1)} for the next team.</p>
      </div>
      <div class="bottombar">
        <a class="btn btn-primary" href="#/bookings" data-key="view">View my bookings</a>
        <a class="btn btn-secondary" href="#/home" data-key="home">Back to home</a>
      </div>` }),

    bookings: () => {
      const list = sorted();
      const flash = ui.flash;
      const hint = flash ? flash.hint : (list.length ? 'Tap a booking to see its details or cancel it.' : '');
      return { title: 'My bookings', html: `
        <div class="content top gap16">
          <div class="header-block tight"><h1 class="t-display">My bookings</h1><p class="t-small muted">Your sessions, all in one place.</p></div>
          ${flash ? `<div class="banner banner-success pop" role="status">${icon('check', 22)}<p class="t-small">${flash.text}</p></div>` : ''}
          <h2 class="t-heading">Upcoming (${list.length})</h2>
          ${list.length ? list.map((b) => bookingCard(b, '#/bookings/' + b.ref)).join('') : `<div class="card"><p class="t-strong">No bookings yet</p><p class="t-small muted">Book a time and it will show here.</p></div>`}
          ${hint ? `<p class="t-small muted">${hint}</p>` : ''}
          <a class="btn btn-secondary" href="#/book" data-key="another">Book another time</a>
        </div>
        ${tabbar('bookings')}` };
    },

    details: (r) => {
      const b = r.booking;
      return { title: 'Your booking', html: `
        ${topbar('Your booking', '#/bookings')}
        <div class="content">
          ${ticket(b, 'Confirmed · Your pitch is reserved')}
          <div class="card" style="display:flex;flex-direction:column;gap:6px">
            <h2 class="t-heading">Before you play</h2>
            <p class="t-small muted">Arrive by ${h12(b.hour - 1)}:55 ${ampm(b.hour - 1)}. Bring your student ID and leave the pitch ready for the next team at ${fmt(b.hour + 1)}.</p>
          </div>
        </div>
        <div class="bottombar">
          <a class="btn btn-secondary" href="#/bookings" data-action="back" data-key="backlist">Back to my bookings</a>
          <a class="btn btn-danger" href="#/bookings/${b.ref}/cancel" data-key="cancel">Cancel booking</a>
        </div>` };
    },

    cancel: (r) => {
      const b = r.booking;
      const d = dayById(b.day);
      const others = state.bookings.filter((x) => x.ref !== b.ref);
      const keep = others.length === 1 ? ` Your ${dayById(others[0].day).long} booking stays confirmed.` : others.length > 1 ? ' Your other bookings stay confirmed.' : '';
      return { title: 'Cancel booking', html: `
        ${topbar('Cancel booking', '#/bookings/' + b.ref)}
        <div class="content">
          <h2 class="t-title">Cancel this booking?</h2>
          <p class="t-body muted">Check that this is the session you want to cancel.</p>
          <div class="card rows">
            ${infoRow('calendar', 'Date', `${d.long}, ${d.date} November 2026`)}<div class="divider"></div>
            ${infoRow('clock', 'Time', `${range(b.hour)} · 60 min`)}<div class="divider"></div>
            ${infoRow('shield', 'Reference', b.ref)}
          </div>
          <div class="warning">
            <p class="head">${icon('alert', 20)}<span class="t-strong">You will lose this time.</span></p>
            <p class="t-small">${d.long}, ${range(b.hour)} will become free for other UKH students.${keep}</p>
          </div>
        </div>
        <div class="bottombar">
          <a class="btn btn-primary" href="#/bookings/${b.ref}" data-action="back" data-key="keep">Keep booking</a>
          <button type="button" class="btn btn-danger" data-action="cancel-yes" data-ref="${b.ref}" data-key="yes">Yes, cancel booking</button>
          <p class="t-small muted">No cancellation fee</p>
        </div>` };
    },

    account: () => {
      const sw = (name, label, sub) => `
        <div class="switch-row">
          <div><p class="t-strong">${label}</p><p class="t-small muted">${sub}</p></div>
          <button type="button" class="switch" role="switch" aria-checked="${state.reminders[name] ? 'true' : 'false'}" aria-label="${label}" data-action="toggle" data-name="${name}" data-key="sw-${name}"></button>
        </div>`;
      return { title: 'Account', html: `
        <div class="content top gap16">
          <h1 class="t-display">Account</h1>
          <div class="card profile">
            <span class="halo">${icon('user', 28)}</span>
            <div class="text"><p class="t-heading">UKH student</p><p class="t-small muted">student@ukh.edu.krd</p></div>
          </div>
          <h2 class="t-heading">Reminders</h2>
          <div class="card rows">
            ${sw('dayBefore', 'Remind me the day before', 'A message at 6:00 PM')}<div class="divider"></div>
            ${sw('updates', 'Booking updates', 'When a time changes or frees up')}
          </div>
          <h2 class="t-heading">About</h2>
          <div class="card rows">
            ${infoRow('shield', 'Who can book', 'UKH students only')}<div class="divider"></div>
            ${infoRow('users', 'Game', '6 vs 6 only')}<div class="divider"></div>
            ${infoRow('info', 'Price', 'Free · No payment needed')}
          </div>
          ${ui.notice ? `<div class="banner banner-success pop" role="status">${icon('check', 22)}<p class="t-small">${ui.notice}</p></div>` : ''}
          <button type="button" class="reset" data-action="reset" data-key="reset">Reset demo data</button>
        </div>
        ${tabbar('account')}` };
    }
  };

  /* ---------- Router ---------- */
  function route() {
    const [a, b, c, extra] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (extra) return { redirect: '#/home' };
    if (!a) return { name: 'welcome', depth: 0 };
    if (a === 'home' && !b) return { name: 'home', depth: 1 };
    if (a === 'account' && !b) return { name: 'account', depth: 1 };
    if (a === 'book') {
      if (!b) return { name: 'date', depth: 2 };
      const day = dayById(b);
      if (!day) return { redirect: '#/book' };
      if (!c) return { name: freeHours(day.id).length ? 'times' : 'empty', depth: 3, day };
      const hour = Number(c);
      if (!HOURS.includes(hour)) return { redirect: '#/book/' + day.id };
      if (isTaken(day.id, hour)) { ui.error = takenMessage(day.id, hour); ui.errorFresh = true; return { redirect: '#/book/' + day.id }; }
      return { name: 'review', depth: 4, day, hour };
    }
    if (a === 'confirmed' && b && !c) {
      const bk = booking(b);
      return bk ? { name: 'confirmed', depth: 5, booking: bk } : { redirect: '#/bookings' };
    }
    if (a === 'bookings') {
      if (!b) return { name: 'bookings', depth: 1 };
      const bk = booking(b);
      if (!bk) return { redirect: '#/bookings' };
      if (!c) return { name: 'details', depth: 2, booking: bk };
      if (c === 'cancel') return { name: 'cancel', depth: 3, booking: bk };
    }
    return { redirect: '#/home' };
  }

  const norm = (h) => (h === '' || h === '#' ? '#/' : h);
  const stack = [];
  let replacing = false;
  let current = null;
  let timer = null;

  function replace(hash) {
    if (norm(hash) === norm(location.hash)) return;
    replacing = true;
    location.replace(hash);
  }

  function paint(r, dir) {
    const s = SCREENS[r.name](r);
    app.innerHTML = `<section class="screen ${s.cls || ''} ${dir}" data-screen="${r.name}">${s.html}</section>`;
    document.title = `${s.title} · Topane`;
  }

  function onRoute(first) {
    clearTimeout(timer);
    const r = route();
    if (r.redirect) { replace(r.redirect); return; }

    const h = norm(location.hash);
    if (replacing && stack.length) stack[stack.length - 1] = h;
    else if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop();
    else if (stack[stack.length - 1] !== h) stack.push(h);
    replacing = false;

    const from = current ? current.name : null;
    if (from === 'times' && r.name !== 'times') ui.error = null;
    if (r.name !== 'times' && r.name !== 'review') ui.sel = null;
    if (from === 'bookings' && r.name !== 'bookings') ui.flash = null;
    if (from === 'account' && r.name !== 'account') ui.notice = null;

    const dir = !current ? '' : r.depth > current.depth ? 'forward' : current.depth - r.depth === 1 ? 'back' : 'fade';
    paint(r, dir);
    current = r;
    if (first !== true) {
      const h1 = app.querySelector('h1');
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    }
  }

  function update() {
    const active = document.activeElement;
    const key = active && active.getAttribute ? active.getAttribute('data-key') : null;
    const before = app.querySelector('.content');
    const top = before ? before.scrollTop : 0;
    paint(current, '');
    const after = app.querySelector('.content');
    if (after) after.scrollTop = top;
    if (key) { const el = app.querySelector(`[data-key="${key}"]`); if (el) el.focus({ preventScroll: true }); }
  }

  /* ---------- Actions ---------- */
  const ACTIONS = {
    back(el, e) {
      e.preventDefault();
      const parent = el.getAttribute('href');
      if (stack.length > 1 && stack[stack.length - 2] === parent) history.back();
      else replace(parent);
    },
    'go-day'(el) {
      const day = el.dataset.day;
      if (freeHours(day).length) ui.day = day;
    },
    'pick-day'(el) {
      const day = el.dataset.day;
      if (!freeHours(day).length) { location.hash = '#/book/' + day; return; }
      ui.day = day;
      update();
    },
    'pick-time'(el) {
      const day = current.day.id;
      const hour = Number(el.dataset.hour);
      if (isTaken(day, hour)) {
        ui.error = takenMessage(day, hour);
        ui.errorFresh = true;
      } else {
        ui.sel = { day, hour };
        ui.error = null;
        announce(`${fmt(hour)} selected`);
      }
      update();
    },
    continue() {
      if (!ui.sel) {
        ui.error = 'Choose a free time to continue. Grey times are already booked.';
        ui.errorFresh = true;
        update();
        return;
      }
      location.hash = `#/book/${ui.sel.day}/${ui.sel.hour}`;
    },
    confirm() {
      const { day, hour } = current;
      current = { name: 'loading', depth: 5, day, hour };
      paint(current, 'fade');
      timer = setTimeout(() => {
        if (isTaken(day.id, hour)) { ui.error = takenMessage(day.id, hour); ui.errorFresh = true; replace('#/book/' + day.id); return; }
        const ref = `PT-${pad(day.date, 2)}11-${pad(state.next, 3)}`;
        state.next += 1;
        state.bookings.push({ ref, day: day.id, hour });
        save();
        ui.sel = null;
        replace('#/confirmed/' + ref);
      }, 1400);
    },
    'cancel-yes'(el) {
      const b = booking(el.dataset.ref);
      if (!b) { replace('#/bookings'); return; }
      const d = dayById(b.day);
      state.bookings = state.bookings.filter((x) => x.ref !== b.ref);
      save();
      const left = state.bookings;
      ui.flash = {
        text: `Booking cancelled. ${d.long} ${fmt(b.hour)} is free for other students.`,
        hint: left.length === 1 ? `Your ${dayById(left[0].day).long} booking is unchanged.` : left.length > 1 ? 'Your other bookings are unchanged.' : ''
      };
      replace('#/bookings');
    },
    toggle(el) {
      const name = el.dataset.name;
      state.reminders[name] = !state.reminders[name];
      save();
      el.setAttribute('aria-checked', state.reminders[name] ? 'true' : 'false');
    },
    reset() {
      state = fresh();
      save();
      ui.day = null;
      ui.notice = 'Demo data reset. The app is back to its starting bookings.';
      update();
    }
  };

  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el || !app.contains(el)) return;
    const act = ACTIONS[el.dataset.action];
    if (act) act(el, e);
  });
  window.addEventListener('hashchange', () => onRoute(false));
  onRoute(true);
})();
