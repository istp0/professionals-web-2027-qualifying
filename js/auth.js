(() => {
    const message = document.querySelector('#message');

    async function loadUsers() {
        let users = read('users', []);
        if (!Array.isArray(users)) users = [];
        if (users.length) return users;

        try {
            const res = await fetch('data/users.json');
            if (!res.ok) return [];
            const data = await res.json();
            if (Array.isArray(data)) return data;
            if (data && Array.isArray(data.users)) return data.users;
            return [];
        } catch {
            return [];
        }
    }

    const register = document.querySelector('#register-form');
    if (register) {
        register.onsubmit = async e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(register));
            const email = String(data.email || '').trim().toLowerCase();
            const users = await loadUsers();

            if (users.some(u => String(u.email || '').toLowerCase() === email)) {
                if (message) {
                    message.className = 'notice error';
                    message.textContent = 'Пользователь с такой почтой уже зарегистрирован.';
                }
                return;
            }

            const user = Object.assign({ id: Date.now() }, data, { email: email });
            users.push(user);
            save('users', users);
            save('currentUser', {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone
            });

            if (message) {
                message.className = 'notice';
                message.textContent = 'Регистрация прошла успешно.';
            }
            setTimeout(() => {
                location.href = 'catalog.html';
            }, 700);
        };
    }

    const login = document.querySelector('#login-form');
    if (login) {
        login.onsubmit = async e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(login));
            const email = String(data.email || '').trim().toLowerCase();
            const users = await loadUsers();

            const user = users.find(
                u => String(u.email || '').toLowerCase() === email && u.password === data.password
            );

            if (!user) {
                if (message) {
                    message.className = 'notice error';
                    message.textContent = 'Неверная почта или пароль.';
                }
                return;
            }

            save('currentUser', {
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone
            });
            location.href = 'my-bookings.html';
        };
    }
})();