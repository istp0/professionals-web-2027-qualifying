const money = value => new Intl.NumberFormat('ru-RU').format(value) + ' руб.';

const read = (key, fallback = []) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
};

const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

async function getSites() {
    const response = await fetch('data/sites.json');
    if (!response.ok) throw new Error('Не удалось загрузить площадки');
    const data = await response.json();
    return data.sites;
}

function toast(message) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    document.body.append(el);
    setTimeout(() => el.remove(), 2600);
}

function card(site) {
    return `<article class="site-card">
        <img src="${site.image}" alt="${site.title}" loading="lazy">
        <div class="site-card-body">
            <span class="tag">Класс неба ${site.bortle}</span>
            <h3>${site.title}</h3>
            <p>${site.region} | ${site.altitude} м</p>
            <p>от ${money(site.price)} / ночь</p>
            <div class="actions">
                <a class="button-outline" href="site.html?id=${site.id}">Подробнее</a>
                <a class="button button-small" href="site.html?id=${site.id}">Выбрать</a>
            </div>
        </div>
    </article>`;
}

function header() {
    const el = document.querySelector('.header-actions');
    if (!el) return;
    const user = read('currentUser', null);
    if (user) {
        el.innerHTML = `<a href="my-bookings.html">Мои брони</a>
        <span>${user.name}</span>
        <button class="button button-small" id="logout">Выйти</button>`;
        document.querySelector('#logout').onclick = () => {
            localStorage.removeItem('currentUser');
            location.href = 'index.html';
        };
    }
}

document.addEventListener('DOMContentLoaded', header);