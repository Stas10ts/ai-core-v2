// Покупка, продажа, обмен, пополнение и вывод
function addCoins(symbol, quantity, cost) {
  const { user } = state;
  user.hold[symbol] = (user.hold[symbol] || 0) + quantity;
  user.cost[symbol] = (user.cost[symbol] || 0) + cost;
}

// Забирает монеты и возвращает, сколько было заплачено за эту часть
function removeCoins(symbol, quantity) {
  const { user } = state;
  const share = Math.min(quantity / user.hold[symbol], 1);
  const cost = (user.cost[symbol] || 0) * share;
  user.hold[symbol] = Math.max(user.hold[symbol] - quantity, 0);
  user.cost[symbol] -= cost;
  return cost;
}

function buy() {
  const coin = currentCoin();
  const amount = Number($('amt').value);
  if (!(amount > 0)) return showMessage('tMsg', 'Введите сумму больше нуля');
  if (amount > state.user.bal) return showMessage('tMsg', 'Недостаточно USD на балансе');

  const quantity = (amount * (1 - FEE)) / coin.price;
  state.user.bal -= amount;
  addCoins(coin.symbol, quantity, amount);
  addToHistory('Покупка', coin.symbol, quantity, coin.price, amount);
  finishTrade(`Куплено ${formatNumber(quantity, 6)} ${coin.symbol}`);
}

function sell() {
  const coin = currentCoin();
  const amount = Number($('amt').value);
  const quantity = amount / coin.price;
  if (!(amount > 0)) return showMessage('tMsg', 'Введите сумму больше нуля');
  if (quantity > (state.user.hold[coin.symbol] || 0) + 1e-12)
    return showMessage('tMsg', 'Недостаточно ' + coin.symbol);

  const income = amount * (1 - FEE);
  const profit = income - removeCoins(coin.symbol, quantity);
  state.user.bal += income;
  addToHistory('Продажа', coin.symbol, quantity, coin.price, amount, profit);
  finishTrade(`Продано ${formatNumber(quantity, 6)} ${coin.symbol}: ${formatSigned(profit)}`);
}

function finishTrade(message) {
  saveCurrentUser();
  showMessage('tMsg', message, true);
  $('amt').value = '';
  render();
}

// Кнопки 25/50/75/100%: часть баланса (для покупки) или часть монет (для продажи)
function fillPercent(percent, side) {
  const coin = currentCoin();
  const max = side === 'buy' ? state.user.bal : (state.user.hold[coin.symbol] || 0) * coin.price;
  // округляем вниз, чтобы не выйти за пределы баланса
  $('amt').value = Math.floor(max * percent) / 100;
}

// Конвертер: обмен одной монеты на другую (как Binance Convert)
function convert() {
  const from = findCoin($('cvFrom').value);
  const to = findCoin($('cvTo').value);
  const quantity = Number($('cvQty').value);
  if (from === to) return showMessage('cvMsg', 'Выберите разные монеты');
  if (!(quantity > 0) || quantity > (state.user.hold[from.symbol] || 0)) {
    return showMessage('cvMsg', 'Проверьте количество: столько монет нет');
  }
  const value = quantity * from.price;
  const received = (value * (1 - FEE)) / to.price;
  const cost = removeCoins(from.symbol, quantity);
  addCoins(to.symbol, received, cost);
  addToHistory('Обмен', `${from.symbol}→${to.symbol}`, received, to.price, value);
  saveCurrentUser();
  showMessage('cvMsg', `Получено ${formatNumber(received, 6)} ${to.symbol}`, true);
  $('cvQty').value = '';
  render();
}

let moneyMode = 'deposit';

function openMoneyWindow(mode) {
  moneyMode = mode;
  $('mTitle').textContent = mode === 'deposit' ? 'Пополнить баланс' : 'Вывести деньги';
  $('mAmt').value = '';
  $('mErr').textContent = '';
  $('modal').classList.remove('hidden');
}
const closeMoneyWindow = () => $('modal').classList.add('hidden');

function confirmMoney() {
  const amount = Number($('mAmt').value);
  const isDeposit = moneyMode === 'deposit';
  if (!(amount >= 1 && amount <= 100000)) return ($('mErr').textContent = 'Сумма от $1 до $100 000');
  if (!isDeposit && amount > state.user.bal) return ($('mErr').textContent = 'Недостаточно средств');

  state.user.bal += isDeposit ? amount : -amount;
  addToHistory(isDeposit ? 'Пополнение' : 'Вывод', '—', null, null, amount);
  saveCurrentUser();
  closeMoneyWindow();
  render();
}
