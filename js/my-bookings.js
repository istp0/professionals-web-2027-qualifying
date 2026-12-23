let active = 'all';
const box = document.querySelector('#bookings-list');

function draw() {
    const user = read('currentUser', null);
    if (!user) {
        box.innerHTML = '<div class="empty"><h2>Войдите в аккаунт</h2><p>Чтобы увидеть свои брони, нужно авторизоваться.</p><a class="button button-large" href="login.html">Войти</a></div>';
        return;
    }
    const items = read('bookings', []).filter(b => b.userId === user.id).filter(b => active === 'all' || b.status === active);
    if (!items.length) {
        box.innerHTML = '<div class="empty"><h2>Броней пока нет</h2><a class="button button-large" href="catalog.html">Выбрать площадку</a></div>';
        return;
    }
    box.innerHTML = items.map(b =>
            `<div class="booking-row">
        <div>
        <strong>${b.title}</strong>
        <p>№ ${b.id}</p>
        <p>${b.start} - ${b.end} | ${b.guests} гост.</p>
        <span class="status">${b.status}</span>
        </div>
        <div>
        <strong>${money(b.total)}</strong>
        <p>
        <button class="button-outline" data-detail="${b.id}">Детали</button>
         ${b.status !== 'Отменена' ? `
            <button class="button-outline" data-cancel="${b.id}">Отменить</button>`
            : ''}</p>
            </div>
            </div>`
    ).join(''); box.querySelectorAll('[data-detail]').forEach(btn => btn.onclick = () => {
        const b = items.find(x => x.id === btn.dataset.detail);
        alert(`Бронь ${b.id}\n${b.title}\n${b.start} - ${b.end}\n
                Гостей: ${b.guests}\nСумма: ${money(b.total)}\n
            Статус: ${b.status}\n
            Комментарий: ${b.comment || 'нет'}`);
    });
    box.querySelectorAll('[data-cancel]').forEach(btn => btn.onclick = () => {
        const reason = prompt('Укажите причину отмены:');
        if (reason === null) return;
        const all = read('bookings', []);
        const b = all.find(x => x.id === btn.dataset.cancel);
        b.status = 'Отменена';
        b.cancelReason = reason;
        save('bookings', all);
        draw(); toast('Бронь отменена');
    });
}
document.querySelectorAll('[data-status]').forEach(btn => btn.onclick = () => { active = btn.dataset.status; draw(); }); draw();