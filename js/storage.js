// Хранение данных в браузере (localStorage)
const memory = {}; // запасной вариант, если браузер запретил localStorage

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return memory[key] ?? null;
  }
}
function save(key, value) {
  memory[key] = value;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Не удалось сохранить данные', error);
  }
}

const loadUsers = () => load('cx_users') || {};

// Добавляет поля, которых нет у старых аккаунтов
function prepareUser(user) {
  user.hold ||= {}; // сколько каких монет
  user.cost ||= {}; // сколько за них заплачено
  user.hist ||= []; // история операций
  user.favorites ||= [];
  user.alerts ||= [];
  return user;
}

function saveCurrentUser() {
  const users = loadUsers();
  users[state.user.email] = state.user;
  save('cx_users', users);
}

function addToHistory(type, symbol, quantity, price, sum, pnl = null) {
  const time = new Date().toLocaleTimeString('ru-RU');
  state.user.hist.unshift({ t: time, type, s: symbol, q: quantity, p: price, sum, pnl });
}
