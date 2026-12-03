/* =====================================================================
   DC Prime Isolo — site script
   ---------------------------------------------------------------------
   Everything the church team needs to update lives in CHURCH and SERMONS
   below. Fields marked TODO are placeholders: fill them in and the site
   updates everywhere. Empty strings are handled gracefully.
   ===================================================================== */

const CHURCH = {
    name: 'DC Prime Isolo',
    // Weekly service. day: 0 = Sunday. Time is Lagos time (WAT).
    service: { day: 0, hour: 9, minute: 0, durationMinutes: 150 }, // TODO: confirm service time
    address: '',                                   // TODO: street address, e.g. "12 Example Rd, Isolo, Lagos"
    mapsQuery: 'Dominion City Isolo, Lagos',       // used for the map + directions links
    email: '',                                     // TODO: where discipleship sign-ups go
    whatsapp: '',                                  // TODO: international format, digits only, e.g. "2348000000000"
    youtube: '',                                   // TODO: channel URL
    instagram: '',                                 // TODO: profile URL
    giving: {
        bank: '',          // TODO
        accountName: '',   // TODO
        accountNumber: '', // TODO
    },
};

/*
   Sermons, newest first.
   youtube: the video ID (the part after "v=" in a YouTube link).
   audio:   a direct link to an MP3 for people saving data.
   TODO: these are sample entries built from the series on the church's flyers.
   Replace titles, dates, speakers and links with real ones.
*/
const SERMONS = [
    {
        title: 'Faithful in little',
        series: 'Stewardship series',
        speaker: '',
        date: '2026-11-29',
        length: '42 min',
        image: 'assets/images/about/church-2.jpg',
        summary: 'Before God trusts you with much, He watches what you do with the little you already have: your time, your phone, your pocket money.',
        youtube: '',
        audio: '',
    },
    {
        title: 'Your gifts are not yours',
        series: 'Stewardship series',
        speaker: '',
        date: '2026-11-22',
        length: '38 min',
        image: 'assets/images/about/church 3.jpeg',
        summary: 'Every talent you have was given for a reason. What it looks like to use yours for God at school and at home.',
        youtube: '',
        audio: '',
    },
    {
        title: 'Stewarding your time',
        series: 'Stewardship series',
        speaker: '',
        date: '2026-11-15',
        length: '40 min',
        image: 'assets/images/about/church 4.jpeg',
        summary: 'Exams, chores, scrolling, sleep. Where your hours actually go, and how to give the best of them to what matters.',
        youtube: '',
        audio: '',
    },
    {
        title: 'Hands up: why we worship',
        series: 'Sunday messages',
        speaker: '',
        date: '2026-09-06',
        length: '35 min',
        image: 'assets/images/about/church 1.jpeg',
        summary: 'Worship is more than the songs before the sermon. A message on giving God your whole attention.',
        youtube: '',
        audio: '',
    },
    {
        title: 'Who owns your money?',
        series: 'God, money & you',
        speaker: '',
        date: '2026-07-26',
        length: '44 min',
        image: 'assets/images/index/hero.jpg',
        summary: 'The July edition of God, Money & You. Starting with one question: is it yours, or are you managing it for Someone else?',
        youtube: '',
        audio: '',
    },
    {
        title: 'Giving when you have little',
        series: 'God, money & you',
        speaker: '',
        date: '2026-07-19',
        length: '37 min',
        image: 'assets/images/index/hero.jpg',
        summary: 'You don\'t need a salary to be generous. What the widow\'s two coins teach about giving as a teenager.',
        youtube: '',
        audio: '',
    },
];

/* ---------------------------------------------------------------- */

const ROOT = document.body.dataset.root || '';
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const fmtDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'Africa/Lagos' }).format(new Date(iso + 'T12:00:00+01:00'));

const mapsUrl = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

/* ---------- mobile menu ---------- */
function initMenu() {
    const btn = $('.menu-btn');
    const panel = $('#mobile-nav');
    if (!btn || !panel) return;
    btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!open));
        panel.hidden = open;
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !panel.hidden) {
            panel.hidden = true;
            btn.setAttribute('aria-expanded', 'false');
            btn.focus();
        }
    });
}

/* ---------- next Sunday ---------- */
const LAGOS_OFFSET = 60 * 60 * 1000; // WAT = UTC+1, no daylight saving

function nextService(now = new Date()) {
    const { day, hour, minute, durationMinutes } = CHURCH.service;
    const lagos = new Date(now.getTime() + LAGOS_OFFSET);
    const ahead = (day - lagos.getUTCDay() + 7) % 7;
    let start = Date.UTC(lagos.getUTCFullYear(), lagos.getUTCMonth(), lagos.getUTCDate() + ahead, hour, minute) - LAGOS_OFFSET;
    const end = start + durationMinutes * 60000;
    if (now.getTime() >= end) start += 7 * 86400000;
    const live = now.getTime() >= start && now.getTime() < start + durationMinutes * 60000;
    return { start: new Date(start), live };
}

function countdownText(ms) {
    const mins = Math.max(0, Math.round(ms / 60000));
    const d = Math.floor(mins / 1440);
    const h = Math.floor((mins % 1440) / 60);
    const m = mins % 60;
    const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
    if (d > 0) return `Starts in ${plural(d, 'day')}, ${plural(h, 'hour')}`;
    if (h > 0) return `Starts in ${plural(h, 'hour')}, ${plural(m, 'minute')}`;
    return `Starts in ${plural(m, 'minute')}`;
}

function initSunday() {
    const el = $('[data-sunday]');
    if (!el) return;
    const when = $('[data-sunday-when]', el);
    const count = $('[data-sunday-count]', el);
    const place = $('[data-sunday-place]', el);
    const dir = $('[data-directions]', el);

    if (place) place.textContent = CHURCH.address || 'Isolo, Lagos';
    if (dir) dir.href = mapsUrl(CHURCH.address || CHURCH.mapsQuery);

    const render = () => {
        const { start, live } = nextService();
        const time = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Lagos' })
            .format(start).replace(':00', '').toUpperCase();
        if (live) {
            when.textContent = 'We\'re in service right now';
            count.innerHTML = '<span class="live-dot" aria-hidden="true"></span>Started at ' + esc(time) + '. Come in, there\'s a seat for you.';
        } else {
            const date = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lagos' }).format(start);
            when.textContent = `${date}, ${time}`;
            count.textContent = countdownText(start - new Date());
        }
    };
    render();
    setInterval(render, 30000);
}

/* ---------- sermons ---------- */
const imgSrc = (p) => ROOT + p.split(' ').join('%20');

function watchButton(s, i, cls = 'btn btn-ink') {
    if (s.youtube) {
        return `<button class="${cls}" type="button" data-play="${i}">Watch<span class="visually-hidden"> ${esc(s.title)}</span></button>`;
    }
    return `<span class="soon">Video goes up soon</span>`;
}
function audioLink(s, cls = 'btn btn-ghost') {
    if (!s.audio) return '';
    return `<a class="${cls}" href="${esc(s.audio)}" download>Download audio<span class="visually-hidden"> for ${esc(s.title)}</span></a>`;
}

function rowHTML(s) {
    const i = SERMONS.indexOf(s);
    return `<li class="row">
        <time class="row__date" datetime="${s.date}">${fmtDate(s.date)}</time>
        <p class="row__series">${esc(s.series)}${s.speaker ? ', ' + esc(s.speaker) : ''}</p>
        <h3 class="row__title">${esc(s.title)}</h3>
        <div class="row__actions">${watchButton(s, i)}${audioLink(s)}</div>
    </li>`;
}

function featureHTML(s) {
    const i = SERMONS.indexOf(s);
    const thumbInner = `<img src="${imgSrc(s.image)}" alt="" loading="lazy">
        ${s.youtube ? '<span class="thumb__play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg></span>' : ''}`;
    const thumb = s.youtube
        ? `<button type="button" class="thumb" data-play="${i}" aria-label="Watch ${esc(s.title)}">${thumbInner}</button>`
        : `<div class="thumb">${thumbInner}</div>`;
    return `<div class="feature">
        ${thumb}
        <div>
            <p class="feature__series">${esc(s.series)}</p>
            <h3 class="display feature__title">${esc(s.title)}</h3>
            <p class="feature__meta"><time datetime="${s.date}">${fmtDate(s.date, { weekday: 'long', day: 'numeric', month: 'long' })}</time>${s.speaker ? ', ' + esc(s.speaker) : ''}, ${esc(s.length)}</p>
            <p class="feature__summary">${esc(s.summary)}</p>
            <div class="feature__actions">${watchButton(s, i, 'btn btn-blue')}${audioLink(s, 'btn btn-ghost')}</div>
        </div>
    </div>`;
}

function initLatest() {
    const feat = $('[data-latest]');
    const list = $('[data-recent]');
    if (feat) feat.innerHTML = featureHTML(SERMONS[0]);
    if (list) list.innerHTML = SERMONS.slice(1, 4).map(rowHTML).join('');
}

function initArchive() {
    const list = $('[data-archive]');
    if (!list) return;
    const filters = $('[data-filters]');
    const search = $('[data-search]');
    const feat = $('[data-latest-archive]');
    if (feat) feat.innerHTML = featureHTML(SERMONS[0]);

    const series = ['All series', ...new Set(SERMONS.map((s) => s.series))];
    let active = 'All series';
    filters.innerHTML = series.map((s) =>
        `<button type="button" class="chip" aria-pressed="${s === active}" data-series="${esc(s)}">${esc(s)}</button>`).join('');

    const render = () => {
        const q = search.value.trim().toLowerCase();
        const items = SERMONS.filter((s) =>
            (active === 'All series' || s.series === active) &&
            (!q || (s.title + ' ' + s.series + ' ' + s.speaker + ' ' + s.summary).toLowerCase().includes(q)));
        list.innerHTML = items.length
            ? items.map(rowHTML).join('')
            : `<li class="empty">No sermons match "${esc(search.value)}". Try a different word, or <button type="button" class="link" data-clear>show all sermons</button>.</li>`;
        $('[data-count]').textContent = `${items.length} ${items.length === 1 ? 'sermon' : 'sermons'}`;
    };

    filters.addEventListener('click', (e) => {
        const b = e.target.closest('[data-series]');
        if (!b) return;
        active = b.dataset.series;
        $$('[data-series]', filters).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        render();
    });
    search.addEventListener('input', render);
    list.addEventListener('click', (e) => {
        if (!e.target.closest('[data-clear]')) return;
        search.value = '';
        active = 'All series';
        $$('[data-series]', filters).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.series === active)));
        render();
        search.focus();
    });
    render();
}

/* ---------- video player ---------- */
function initPlayer() {
    const dlg = $('#player');
    if (!dlg) return;
    const frame = $('iframe', dlg);
    document.addEventListener('click', (e) => {
        const b = e.target.closest('[data-play]');
        if (!b) return;
        const s = SERMONS[+b.dataset.play];
        frame.title = s.title;
        frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(s.youtube)}?autoplay=1&rel=0`;
        dlg.showModal();
    });
    const close = () => { frame.src = 'about:blank'; };
    dlg.addEventListener('close', close);
    $('.player__close', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

/* ---------- find a church near me ---------- */
function initNearby() {
    const btn = $('[data-nearby]');
    if (!btn) return;
    const status = $('[data-nearby-status]');
    const map = $('[data-map]');
    if (map) map.src = 'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(CHURCH.address || CHURCH.mapsQuery);

    btn.addEventListener('click', () => {
        const fallback = () => window.open(mapsUrl('Dominion City church near me'), '_blank', 'noopener');
        if (!('geolocation' in navigator)) {
            status.textContent = 'Your browser can\'t share your location, so we\'ve opened a map search instead.';
            return fallback();
        }
        status.textContent = 'Finding where you are…';
        btn.disabled = true;
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                btn.disabled = false;
                const { latitude: la, longitude: lo } = coords;
                const url = `https://www.google.com/maps/search/Dominion+City+church/@${la},${lo},13z`;
                if (map) map.src = `https://www.google.com/maps?output=embed&q=Dominion+City+church&ll=${la},${lo}&z=12`;
                status.innerHTML = `Showing Dominion City churches near you. <a class="link" href="${url}" target="_blank" rel="noopener">Open in Google Maps</a>`;
            },
            () => {
                btn.disabled = false;
                status.textContent = 'Location is turned off, so we\'ve opened a map search instead. Allow location access to see churches nearest you.';
                fallback();
            },
            { timeout: 10000, maximumAge: 600000 },
        );
    });
}

/* ---------- discipleship sign-up ---------- */
function initSignup() {
    const form = $('[data-signup]');
    if (!form) return;
    const section = form.closest('.signup');
    const age = $('#age', form);
    const parent = $('[data-parent]', form);
    const out = $('[data-signup-status]');
    const say = (msg, isError = false) => {
        out.textContent = msg;
        out.classList.toggle('is-error', isError);
        out.hidden = false;
    };
    const toggleParent = () => {
        const young = age.value !== '' && +age.value < 18;
        parent.hidden = !young;
        $('input', parent).required = young;
    };
    age.addEventListener('input', toggleParent);
    toggleParent();

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
            section.classList.add('tried');
            const bad = $$('.blank:invalid', form);
            const missing = bad.filter((el) => el.validity.valueMissing).map((el) => el.dataset.missing);
            const list = missing.length > 1 ? missing.slice(0, -1).join(', ') + ' and ' + missing.at(-1) : missing[0];
            say(missing.length
                ? `Add ${list} so a leader can call you.`
                : 'Check the underlined blank. Age should be between 10 and 25.', true);
            bad[0].focus();
            return;
        }
        section.classList.remove('tried');
        const d = Object.fromEntries(new FormData(form));
        const body = [
            `Name: ${d.name}`,
            `Age: ${d.age}`,
            `Phone: ${d.phone}`,
            d.parent_phone ? `Parent's phone: ${d.parent_phone}` : '',
            d.school ? `School: ${d.school}` : '',
            `Wants to join: ${d.cohort}`,
        ].filter(Boolean).join('\n');
        const subject = `Discipleship class sign-up: ${d.name}`;

        if (CHURCH.whatsapp) {
            window.open(`https://wa.me/${CHURCH.whatsapp}?text=${encodeURIComponent(subject + '\n\n' + body)}`, '_blank', 'noopener');
            say('WhatsApp is open with your details. Press send to finish signing up.');
        } else if (CHURCH.email) {
            location.href = `mailto:${CHURCH.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            say('Your email app is open with your details. Press send to finish signing up.');
        } else {
            say(`Thanks, ${d.name.trim().split(' ')[0]}. Online sign-up isn't switched on yet, so tell any usher at the welcome desk on Sunday and they'll add you to the next class.`);
        }
        out.focus();
    });
    form.addEventListener('input', () => {
        if (section.classList.contains('tried') && form.checkValidity()) {
            section.classList.remove('tried');
            out.hidden = true;
        }
    });
}

/* ---------- giving ---------- */
function initGiving() {
    const box = $('[data-account]');
    if (!box) return;
    const g = CHURCH.giving;
    if (!g.accountNumber) {
        box.innerHTML = `<p class="lede" style="color:inherit">Bank transfer details will be listed here soon. Until then, you can give during Sunday service, or ask an usher for the account details.</p>`;
        return;
    }
    $('[data-bank]', box).textContent = g.bank;
    $('[data-acct-name]', box).textContent = g.accountName;
    $('[data-acct-num]', box).textContent = g.accountNumber;
    const copy = $('[data-copy]', box);
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(g.accountNumber);
            copy.textContent = 'Copied';
        } catch {
            copy.textContent = 'Press and hold to copy';
        }
        setTimeout(() => { copy.textContent = 'Copy number'; }, 2500);
    });
}

/* ---------- footer links ---------- */
function initSocial() {
    $$('[data-social]').forEach((a) => {
        const url = CHURCH[a.dataset.social];
        if (url) a.href = url; else a.closest('li')?.remove();
    });
    $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
}

initMenu();
initSunday();
initLatest();
initArchive();
initPlayer();
initNearby();
initSignup();
initGiving();
initSocial();
