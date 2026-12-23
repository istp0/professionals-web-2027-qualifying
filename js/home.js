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

const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', isOpen);
});

loadPopularSites();
showNextNewMoon();