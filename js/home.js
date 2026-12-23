const sitesContainer = document.querySelector('#popular-sites');

async function loadPopularSites() {
    try {
        const response = await fetch('data/sites.json');
        const data = await response.json();
        const popularSites = data.sites.filter(site => site.popular).slice(0, 3);

        sitesContainer.innerHTML = popularSites.map(site => `
            <article class="site-card">
                <img src="${site.image}" alt="${site.title}" width="600" height="400" loading="lazy">
                <div class="site-card-body">
                    <h3>${site.title}</h3>
                    <p class="site-region">${site.region}</p>
                    <div class="site-card-bottom">
                        <span class="site-price">от ${site.price.toLocaleString('ru-RU')} ₽ / ночь</span>
                        <a href="site.html?id=${site.id}">Подробнее</a>
                    </div>
                </div>
            </article>
        `).join('');
    } catch (error) {
        sitesContainer.innerHTML = '<p class="loading-text">Не удалось загрузить площадки. Попробуйте открыть страницу позже.</p>';
    }
}

function getMoonIllumination(date) {
    const timestamp = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    const jd = timestamp / 86400000 + 2440587.5;
    const age = ((jd - 2451550.1) % 29.530588853 + 29.530588853) % 29.530588853;
    return (1 - Math.cos(2 * Math.PI * age / 29.530588853)) / 2 * 100;
}

function showNextNewMoon() {
    const dateElement = document.querySelector('#moon-date');
    const lightElement = document.querySelector('#moon-light');
    const date = new Date();
    date.setUTCHours(0, 0, 0, 0);

    let bestDate = new Date(date);
    let bestLight = 100;

    for (let i = 1; i <= 35; i++) {
        const nextDate = new Date(date);
        nextDate.setUTCDate(date.getUTCDate() + i);
        const light = getMoonIllumination(nextDate);

        if (light < bestLight) {
            bestLight = light;
            bestDate = nextDate;
        }
    }

    dateElement.textContent = bestDate.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    });
    lightElement.textContent = Math.round(bestLight) + '%';
}

const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', isOpen);
});

loadPopularSites();
showNextNewMoon();