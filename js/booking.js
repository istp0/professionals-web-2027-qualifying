const drafts = read('drafts', []);
const list = document.querySelector('#draft-list');

function draw() {
    const current = read('drafts', []);
    if (!current.length) {
        list.innerHTML = '<div class="empty"><h2>Пока нет выбранных броней</h2><p>Перейдите в каталог и выберите площадку.</p><a class="button button-large" href="catalog.html">Открыть каталог</a></div>';
        document.querySelector('#booking-form button').disabled = true;
        return;
    }
    list.innerHTML = current.map((d, i) => `<div class="booking-row"><div><strong>${d.title}</strong><p>${d.start} — ${d.end}, ${d.guests} гост.</p><small>${d.telescope ? 'Телескоп включён' : 'Без аренды телескопа'}</small></div><div><strong>${money(d.total)}</strong><p><button class="button-outline" data-remove="${i}">Удалить</button></p></div></div>`).join('') + `<h2>Итого: ${money(current.reduce((sum, d) => sum + d.total, 0))}</h2>`;
    list.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => {
        const a = read('drafts', []);
        a.splice(+b.dataset.remove, 1);
        save('drafts', a);
        draw();
    });
}
draw();
const user = read('currentUser', null);
if (user) document.querySelector('[name=phone]').value = user.phone || '';
document.querySelector('#booking-form').onsubmit = e => {
    e.preventDefault();
    const user = read('currentUser', null);
    if (!user) {
        location.href = 'login.html';
        return;
    }
    const items = read('drafts', []);
    if (!items.length)
        return;
    const data = Object.fromEntries(new FormData(e.target));
    let bookings = read('bookings', []);
    items.forEach(d => bookings.push({
        ...d,
        id: 'BR-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        userId: user.id,
        phone: data.phone,
        comment: data.comment,
        status: 'Ожидает подтверждения',
        created: new Date().toISOString()
    }));
    save('bookings', bookings);
    save('drafts', []);
    document.querySelector('#draft-list').innerHTML = '<div class="notice"><h2>Бронь оформлена!</h2><p>Она появилась в разделе «Мои брони».</p><a href="my-bookings.html">Перейти к броням →</a></div>';
    e.target.reset();
};