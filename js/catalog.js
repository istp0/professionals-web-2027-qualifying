let allSites = [];
const form = document.querySelector('#filters');

function render() {
    const q = document.querySelector('#search').value.trim().toLowerCase();
    const types = [...form.querySelectorAll('input[type=checkbox][value]:checked')].map(x => x.value);
    const onlyTelescope = document.querySelector('#telescope').checked;

    let list = allSites.filter(s => {
        const matchTitle = !q || (s.title || '').toLowerCase().includes(q);
        const matchType = !types.length || types.includes(s.type);
        const matchScope = !onlyTelescope || (Array.isArray(s.telescopes) && s.telescopes.length > 0);
        return matchTitle && matchType && matchScope;
    });

    const sort = document.querySelector('#sort').value;
    if (sort === 'price') list.sort((a, b) => a.price - b.price);
    if (sort === 'title') list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'ru'));
    if (sort === 'bortle') list.sort((a, b) => a.bortle - b.bortle);

    document.querySelector('#count').textContent = `Найдено площадок: ${list.length}`;
    document.querySelector('#catalog-list').innerHTML = list.length ?
        list.map(card).join('') :
        '<p class="empty">По вашему запросу ничего не найдено.</p>';
}

const params = new URLSearchParams(location.search);
if (params.has('q')) document.querySelector('#search').value = params.get('q');
if (params.has('sort')) document.querySelector('#sort').value = params.get('sort');

Promise.all([getSites(), new Promise(resolve => setTimeout(resolve, 300))]).then(([s]) => {
    if (params.get('error') === '1') throw new Error('test');
    allSites = Array.isArray(s) ? s : [];
    render();
}).catch(() => {
    document.querySelector('#count').textContent = '';
    document.querySelector('#catalog-list').innerHTML = '<div class="notice error">Не удалось загрузить каталог. <button id="retry" class="button button-small" type="button">Повторить</button></div>';
    document.querySelector('#retry').onclick = () => location.href = 'catalog.html';
});

form.addEventListener('submit', e => {
    e.preventDefault();
    render();
    const nextParams = new URLSearchParams({
        q: document.querySelector('#search').value,
        sort: document.querySelector('#sort').value
    });
    history.replaceState(null, '', '?' + nextParams);
});

document.querySelector('#reset').onclick = () => setTimeout(() => {
    form.querySelectorAll('input[type=checkbox][value]').forEach(x => x.checked = true);
    render();
}, 0);