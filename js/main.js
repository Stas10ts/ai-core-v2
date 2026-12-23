// Точка входа: подключаем кнопки и запускаем обновление цен
$('tLogin').onclick = () => switchTab(false);
$('tReg').onclick = () => switchTab(true);
$('bLogin').onclick = login;
$('bReg').onclick = register;
$('bOut').onclick = logout;
document.querySelectorAll('.eye').forEach((button) => (button.onclick = () => togglePassword(button)));
$('rFirst').oninput = () => cleanName($('rFirst'), 'eFirst');
$('rLast').oninput = () => cleanName($('rLast'), 'eLast');
['lEmail', 'lPass'].forEach((id) => ($(id).onkeydown = (event) => event.key === 'Enter' && login()));

function setChartMode(mode) {
  state.chartMode = mode;
  $('mLine').classList.toggle('on', mode === 'line');
  $('mCandle').classList.toggle('on', mode === 'candle');
  drawChart();
}
$('mLine').onclick = () => setChartMode('line');
$('mCandle').onclick = () => setChartMode('candle');
$('chart').onclick = selectPoint;
window.onresize = () => state.user && drawChart();

// Поиск и избранное
$('search').oninput = () => {
  state.search = $('search').value;
  renderMarket();
};
$('favOnly').onchange = () => {
  state.onlyFavorites = $('favOnly').checked;
  renderMarket();
};
// Один обработчик на весь список: он не теряется при перерисовке
$('list').onclick = (event) => {
  const star = event.target.closest('[data-star]');
  if (star) {
    const symbol = star.dataset.star;
    const { favorites } = state.user;
    state.user.favorites = favorites.includes(symbol)
      ? favorites.filter((s) => s !== symbol)
      : [...favorites, symbol];
    saveCurrentUser();
    return renderMarket();
  }
  const row = event.target.closest('[data-i]');
  if (row) {
    state.coinIndex = Number(row.dataset.i);
    clearPoint();
    render();
  }
};

$('bBuy').onclick = buy;
$('bSell').onclick = sell;
document.querySelectorAll('[data-percent]').forEach((button) => {
  button.onclick = () => fillPercent(Number(button.dataset.percent), button.dataset.side);
});

$('cvFrom').innerHTML = $('cvTo').innerHTML = COINS.map((coin) => `<option>${coin.symbol}</option>`).join('');
$('cvTo').value = 'ETH';
$('bConvert').onclick = convert;

$('bAlert').onclick = addAlert;
$('alerts').onclick = (event) => {
  const button = event.target.closest('[data-remove]');
  if (button) removeAlert(Number(button.dataset.remove));
};

$('bDep').onclick = () => openMoneyWindow('deposit');
$('bWd').onclick = () => openMoneyWindow('withdraw');
$('mOk').onclick = confirmMoney;
$('mCancel').onclick = closeMoneyWindow;
$('bCard').onclick = () => ($('mErr').textContent = 'Привязка карты недоступна в демо-версии');
document
  .querySelectorAll('.chip')
  .forEach((chip) => (chip.onclick = () => ($('mAmt').value = chip.dataset.v)));

// Каждые 1,5 секунды цены меняются
setInterval(() => {
  COINS.forEach((coin) => {
    coin.price = nextPrice(coin.price, coin.volatility);
    coin.history.push(coin.price);
    coin.history.shift();
    coin.ticks++;
  });
  if (!state.user) return;
  checkAlerts();
  renderMarket();
  renderPrice();
  renderWallet();
  drawChart();
}, 1500);

openApp();
