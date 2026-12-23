// Отрисовка интерфейса
function render() {
  renderMarket();
  renderPrice();
  renderWallet();
  renderHistory();
  renderAlerts();
  drawChart();
}

function renderMarket() {
  const query = state.search.toLowerCase();
  const rows = COINS.map((coin, index) => {
    const isFavorite = state.user.favorites.includes(coin.symbol);
    const matches = (coin.symbol + ' ' + coin.name).toLowerCase().includes(query);
    if (!matches || (state.onlyFavorites && !isFavorite)) return '';
    const change = changePercent(coin);
    return `<div class="coin ${index === state.coinIndex ? 'on' : ''}" data-i="${index}">
      <button class="star" type="button" data-star="${coin.symbol}" aria-label="Избранное">${isFavorite ? '★' : '☆'}</button>
      <div class="grow"><b>${coin.symbol}</b><small>${coin.name}</small></div>
      <div>$${formatNumber(coin.price)}<small class="${change >= 0 ? 'up' : 'down'}">${change.toFixed(2)}%</small></div>
    </div>`;
  });
  $('list').innerHTML = rows.join('') || '<small>Ничего не найдено</small>';
}

function renderPrice() {
  const coin = currentCoin();
  const change = changePercent(coin);
  $('cName').textContent = coin.name + ' / USD';
  $('cPrice').textContent = '$' + formatNumber(coin.price);
  $('cChg').textContent = (change >= 0 ? '▲ +' : '▼ ') + change.toFixed(2) + '%';
  $('cChg').className = change >= 0 ? 'up' : 'down';
  $('range').textContent =
    `Минимум $${formatNumber(Math.min(...coin.history))} · максимум $${formatNumber(Math.max(...coin.history))}`;
}

function renderWallet() {
  const { user } = state;
  const coin = currentCoin();
  const values = COINS.map((c) => ({ symbol: c.symbol, value: (user.hold[c.symbol] || 0) * c.price }));
  const coinsValue = values.reduce((sum, item) => sum + item.value, 0);
  const profit = user.hist.reduce((sum, item) => sum + (item.pnl || 0), 0);

  $('bal').textContent = formatUsd(user.bal);
  $('hold').textContent = formatUsd(coinsValue);
  $('tot').textContent = formatUsd(user.bal + coinsValue);
  $('myLbl').textContent = 'У вас ' + coin.symbol;
  $('myQty').textContent = formatNumber(user.hold[coin.symbol] || 0, 6);
  $('rpl').textContent = formatSigned(profit);
  $('rpl').className = profit >= 0 ? 'up' : 'down';

  // Портфель: доля каждой монеты
  $('portfolio').innerHTML = values
    .filter((item) => item.value > 0.01)
    .map((item) => {
      const share = (item.value / coinsValue) * 100;
      return `<div class="stat"><span>${item.symbol} · ${share.toFixed(0)}%</span><b>${formatUsd(item.value)}</b></div>
        <div class="bar"><i style="width:${share}%"></i></div>`;
    })
    .join('');
}

function renderHistory() {
  const rows = state.user.hist.slice(0, 15).map((item) => {
    const result =
      item.pnl == null ? '—' : `<b class="${item.pnl >= 0 ? 'up' : 'down'}">${formatSigned(item.pnl)}</b>`;
    return `<tr><td>${item.t}</td><td>${item.type}</td><td>${item.s}</td>
      <td>${item.q == null ? '—' : formatNumber(item.q, 6)}</td>
      <td>${item.p == null ? '—' : '$' + formatNumber(item.p)}</td>
      <td>${formatUsd(item.sum)}</td><td>${result}</td></tr>`;
  });
  $('hist').innerHTML = rows.join('') || '<tr><td colspan="7">Операций пока нет</td></tr>';
}
