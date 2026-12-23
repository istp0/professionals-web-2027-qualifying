const message = document.querySelector('#message');
const register = document.querySelector('#register-form');
if (register) register.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(register));
    let users = read('users', []);
    if (!users.length) {
        try {
            users = await (await fetch('data/users.json')).json();
        } catch {
            users = [];

        }
    }
    if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) {
        message.className = 'notice error';
        message.textContent = 'Пользователь с такой почтой уже зарегистрирован.';
        return;
    }
    const user = { id: Date.now(), ...data };
    users.push(user);
    save('users', users);
    save('currentUser', {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone
    });
    message.className = 'notice';
    message.textContent = 'Регистрация прошла успешно.';
    setTimeout(() => location.href = 'catalog.html', 700);
};
const login = document.querySelector('#login-form');
if (login) login.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(login));
    let users = read('users', []);
    if (!users.length) {
        try {
            users = await (await fetch('data/users.json')).json();
        } catch {
            users = [];
        }
    }
    const user = users.find(u => u.email.toLowerCase() === data.email.toLowerCase() && u.password === data.password);
    if (!user) {
        message.className = 'notice error';
        message.textContent = 'Неверная почта или пароль.';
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