// Регистрация, вход и выход
const NAME_RE = /^[A-Za-zА-Яа-яЁё]+(?:[-' ][A-Za-zА-Яа-яЁё]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Пароль не хранится открыто, только хеш (в настоящем сервисе это делает сервер)
function hashPassword(text) {
  let hash = 5381;
  for (const char of text) hash = (hash * 33 + char.charCodeAt(0)) | 0;
  return 'h' + hash + '_' + text.length;
}

const capitalize = (text) => text.replace(/(^|[-' ])(\S)/g, (m, gap, letter) => gap + letter.toUpperCase());

function switchTab(isRegister) {
  $('fLogin').classList.toggle('hidden', isRegister);
  $('fReg').classList.toggle('hidden', !isRegister);
  $('tLogin').classList.toggle('on', !isRegister);
  $('tReg').classList.toggle('on', isRegister);
  $('aMsg').textContent = '';
}

function togglePassword(button) {
  const input = $(button.dataset.for);
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  button.textContent = show ? '🙈' : '👁';
  button.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
}

// Прямо во время ввода стирает цифры и символы из имени и фамилии
function cleanName(input, errorId) {
  const clean = input.value.replace(/[^A-Za-zА-Яа-яЁё\-' ]/g, '');
  $(errorId).textContent = clean === input.value ? '' : 'Только буквы, без цифр и символов';
  input.value = clean;
}

function register() {
  const first = $('rFirst').value.trim();
  const last = $('rLast').value.trim();
  const email = $('rEmail').value.trim().toLowerCase();
  const password = $('rPass').value;
  const users = loadUsers();

  const isName = (name) => name.length >= 2 && NAME_RE.test(name);
  const isStrong = password.length >= 8 && /[A-Za-zА-Яа-я]/.test(password) && /\d/.test(password);
  const errors = {
    eFirst: isName(first) ? '' : 'Имя: только буквы, минимум 2',
    eLast: isName(last) ? '' : 'Фамилия: только буквы, минимум 2',
    eEmail: !EMAIL_RE.test(email)
      ? 'Введите корректный email'
      : users[email]
        ? 'Этот email уже зарегистрирован'
        : '',
    ePass: isStrong ? '' : 'Минимум 8 символов, буква и цифра',
    ePass2: password === $('rPass2').value ? '' : 'Пароли не совпадают',
  };
  for (const [id, text] of Object.entries(errors)) $(id).textContent = text;
  if (Object.values(errors).some(Boolean)) return;

  users[email] = {
    first: capitalize(first),
    last: capitalize(last),
    email,
    pass: hashPassword(password),
    bal: 10000,
  };
  save('cx_users', users);
  startSession(email);
}

function login() {
  const email = $('lEmail').value.trim().toLowerCase();
  const user = loadUsers()[email];
  const isCorrect = user && user.pass === hashPassword($('lPass').value);
  $('lErr').textContent = isCorrect ? '' : 'Неверный email или пароль';
  if (isCorrect) startSession(email);
}

function startSession(email) {
  save('cx_session', email);
  openApp();
}

function logout() {
  save('cx_session', null);
  state.user = null;
  $('app').classList.add('hidden');
  $('auth').classList.remove('hidden');
  $('lPass').value = '';
  switchTab(false);
  $('aMsg').textContent = 'Вы вышли из аккаунта';
}

// Показывает экран торговли, если кто-то уже вошёл
function openApp() {
  const user = loadUsers()[load('cx_session')];
  if (!user) return;
  state.user = prepareUser(user);
  $('auth').classList.add('hidden');
  $('app').classList.remove('hidden');
  $('uname').textContent = user.first + ' ' + user.last;
  $('ava').textContent = (user.first[0] + user.last[0]).toUpperCase();
  render();
}
