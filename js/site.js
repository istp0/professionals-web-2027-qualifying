const params = new URLSearchParams(location.search);
const id = Number(params.get('id'));
let currentSite;
let monthOffset = 0;
let startDate = null;
let endDate = null;

const iso = d =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function illumination(date) {
    const jd = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000 + 2440587.5;
    const age = ((jd - 2451550.1) % 29.530588853 + 29.530588853) % 29.530588853;
    return (1 - Math.cos(2 * Math.PI * age / 29.530588853)) / 2 * 100;
}

function price() {
    if (!startDate || !endDate) return 0;
    let total = 0;
    const nights = (endDate - startDate) / 86400000;
    for (let i = 0; i < nights; i++) {
        const d = new Date(startDate);
        d.setDate(d.getDate() + i);
        total += (currentSite.price || 0) * (illumination(d) <= 10 ? 1.15 : 1);
    }
    if (nights >= 4) total *= 0.9;
    return Math.round(total);
}

function renderCalendar() {
    const base = new Date();
    base.setDate(1);
    base.setMonth(base.getMonth() + monthOffset);
    const year = base.getFullYear();
    const month = base.getMonth();
    const first = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();

    let html = `<div class="actions">
        <button type="button" class="button-outline" id="prev-month" ${monthOffset === 0 ? 'disabled' : ''}><</button>
        <strong>${base.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</strong>
        <button type="button" class="button-outline" id="next-month" ${monthOffset === 12 ? 'disabled' : ''}>></button>
    </div><div class="calendar">`;

    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach(x => {
        html += `<b style="text-align:center">${x}</b>`;
    });
    for (let i = 0; i < first; i++) html += '<span></span>';

    const today = iso(new Date());
    const booked = Array.isArray(currentSite.booked) ? currentSite.booked : [];

    for (let day = 1; day <= days; day++) {
        const d = new Date(year, month, day);
        const key = iso(d);
        const busy = booked.includes(key);
        const past = key <= today;
        const selected = (startDate && key === iso(startDate)) || (endDate && key === iso(endDate));
        const between = startDate && endDate && d > startDate && d < endDate;
        html += `<button type="button" data-date="${key}" class="${selected || between ? 'selected' : ''} ${illumination(d) <= 10 ? 'newmoon' : ''}" ${past || busy ? 'disabled' : ''} title="Освещённость ${Math.round(illumination(d))}%">${day}</button>`;
    }
    html += '</div>';

    document.querySelector('#calendar-box').innerHTML = html;
    document.querySelector('#prev-month').onclick = () => {
        monthOffset--;
        renderCalendar();
    };
    document.querySelector('#next-month').onclick = () => {
        monthOffset++;
        renderCalendar();
    };

    document.querySelectorAll('[data-date]').forEach(b => {
        b.onclick = () => {
            const d = new Date(b.dataset.date + 'T00:00:00');
            if (!startDate || endDate || d <= startDate) {
                startDate = d;
                endDate = null;
            } else {
                const nights = (d - startDate) / 86400000;
                let free = true;
                for (let i = 0; i < nights; i++) {
                    const check = new Date(startDate);
                    check.setDate(check.getDate() + i);
                    if (booked.includes(iso(check))) free = false;
                }
                if (nights < 1 || nights > 7 || !free) {
                    toast('Выберите от 1 до 7 свободных ночей');
                    return;
                }
                endDate = d;
            }
            updatePrice();
            renderCalendar();
        };
    });
}

function updatePrice() {
    const nights = startDate && endDate ? (endDate - startDate) / 86400000 : 0;
    document.querySelector('#dates-output').textContent = nights ?
        `${iso(startDate)} - ${iso(endDate)} (${nights} ноч.)` :
        'Выберите даты в календаре';
    document.querySelector('#price-output').textContent = nights ? money(price()) : '-';
}

getSites().then(sites => {
            currentSite = Array.isArray(sites) ? sites.find(s => Number(s.id) === id) : null;
            if (!currentSite) {
                document.querySelector('#site-content').innerHTML = '<p class="notice error">Площадка не найдена.</p>';
                return;
            }

            const gallery = Array.isArray(currentSite.gallery) ?
                currentSite.gallery :
                (currentSite.image ? [currentSite.image] : []);
            const booked = Array.isArray(currentSite.booked) ? currentSite.booked : [];
            const telescopes = Array.isArray(currentSite.telescopes) ? currentSite.telescopes : [];
            const temp = currentSite.temperature_c || {};
            const coords = currentSite.coordinates || {};
            currentSite.booked = booked;

            document.querySelector('#site-content').innerHTML = `
        <h1 class="page-title">${currentSite.title}</h1>
        <p class="page-lead">${currentSite.region || ''} | класс неба ${currentSite.bortle || '-'}</p>
        <div class="detail-grid">
            <section>
                <div class="gallery">
                    ${gallery.map((img, i) => `<img src="${img}" alt="${currentSite.title}, фото ${i + 1}" loading="lazy">`).join('')}
                </div>
                <h2>О площадке</h2>
                <p>${currentSite.description || ''}</p>
                <h2>Характеристики</h2>
                <div class="specs">
                    <div class="spec"><small>Высота</small>${currentSite.altitude ?? '-'} м</div>
                    <div class="spec"><small>Ясных ночей в году</small>${currentSite.clear_nights ?? '-'}</div>
                    <div class="spec"><small>Температура</small>${temp.min ?? '-'}…${temp.max ?? '-'} °C</div>
                    <div class="spec"><small>Вместимость</small>${currentSite.capacity ?? '-'} гостей</div>
                    <div class="spec"><small>Координаты</small>${coords.lat ?? '-'}, ${coords.lon ?? '-'}</div>
                    <div class="spec"><small>Цена за ночь</small>${money(currentSite.price || 0)}</div>
                </div>
                <h2>Оборудование</h2>
                <p>${telescopes.length ? telescopes.map(t => `${t.title} - ${money(t.price)} / ночь`).join('<br>') : 'Телескопы не предоставляются.'}</p>
            </section>
            <aside class="panel">
                <h2>Выберите даты</h2>
                <div id="calendar-box"></div>
                <p id="dates-output">Выберите даты в календаре</p>
                <p>Стоимость: <strong id="price-output">-</strong></p>
                <label class="field">
                    Количество гостей
                    <input id="guests" type="number" min="1" max="${currentSite.capacity || 10}" value="1">
                </label>
                <label class="filter-check">
                    <input type="checkbox" id="telescope" ${currentSite.telescope_price ? '' : 'disabled'}>
                    Аренда телескопа ${currentSite.telescope_price ? '(' + money(currentSite.telescope_price) + ' / ночь)' : '(нет)'}
                </label>
                <button class="button button-large" id="add-draft" type="button">Добавить бронь</button>
            </aside>
        </div>`;

    renderCalendar();
    updatePrice();

    document.querySelector('#add-draft').onclick = () => {
        if (!startDate || !endDate) {
            toast('Сначала выберите даты');
            return;
        }
        const guests = +document.querySelector('#guests').value;
        if (guests < 1 || guests > (currentSite.capacity || 10)) {
            toast('Проверьте количество гостей');
            return;
        }
        const nights = (endDate - startDate) / 86400000;
        let total = price();
        const scopeChecked = document.querySelector('#telescope').checked;
        const guideChecked = document.querySelector('#guide')?.checked || false;
        if (scopeChecked) total += (currentSite.telescope_price || 0) * nights;

        const drafts = read('drafts', []);
        drafts.push({
            siteId: id,
            title: currentSite.title,
            start: iso(startDate),
            end: iso(endDate),
            nights,
            guests,
            telescope: scopeChecked,
            guide: guideChecked,
            total
        });
        save('drafts', drafts);
        location.href = 'booking.html';
    };
}).catch(err => {
    console.error(err);
    document.querySelector('#site-content').innerHTML = '<p class="notice error">Не удалось загрузить площадку.</p>';
});