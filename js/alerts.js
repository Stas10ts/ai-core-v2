// Уведомления о цене: сообщаем, когда монета дошла до нужного уровня
function addAlert() {
  const coin = currentCoin();
  const target = Number($('alPrice').value);
  if (!(target > 0)) return showMessage('alMsg', 'Введите цену');

  state.user.alerts.push({ symbol: coin.symbol, target, above: target > coin.price });
  saveCurrentUser();
  $('alPrice').value = '';
  showMessage('alMsg', 'Уведомление создано', true);
  renderAlerts();
}

function removeAlert(index) {
  state.user.alerts.splice(index, 1);
  saveCurrentUser();
  renderAlerts();
}

function renderAlerts() {
  $('alerts').innerHTML = state.user.alerts
    .map(
      (
        alert,
        i,
      ) => `<div class="stat"><span>${alert.symbol} ${alert.above ? '≥' : '≤'} $${formatNumber(alert.target)}</span>
      <button class="star" type="button" data-remove="${i}" aria-label="Удалить">✕</button></div>`,
    )
    .join('');
}

function checkAlerts() {
  const isReached = (alert) => {
    const { price } = findCoin(alert.symbol);
    return alert.above ? price >= alert.target : price <= alert.target;
  };
  const reached = state.user.alerts.filter(isReached);
  if (!reached.length) return;

  state.user.alerts = state.user.alerts.filter((alert) => !reached.includes(alert));
  saveCurrentUser();
  showMessage(
    'alMsg',
    '🔔 ' + reached.map((a) => `${a.symbol} дошёл до $${formatNumber(a.target)}`).join(', '),
    true,
  );
}
