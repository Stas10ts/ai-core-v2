// Графики на <canvas> без библиотек
function drawChart() {
  const canvas = $('chart');
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width) return;

  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  const prices = currentCoin().history;
  const padding = (Math.max(...prices) - Math.min(...prices)) * 0.1 || 1;
  const min = Math.min(...prices) - padding;
  const max = Math.max(...prices) + padding;
  // переводит цену в координату по вертикали
  const toY = (price) => height - 14 - ((price - min) / (max - min)) * (height - 28);

  drawGrid(ctx, width, min, max, toY);
  if (state.chartMode === 'line') drawLine(ctx, width, height, prices, toY);
  else drawCandles(ctx, width, toY);
  drawSelectedPoint(ctx, width, height, toY);
}

function drawGrid(ctx, width, min, max, toY) {
  ctx.strokeStyle = '#222';
  ctx.fillStyle = '#8d8d8d';
  ctx.font = '11px system-ui';
  for (let i = 0; i < 5; i++) {
    const price = min + ((max - min) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(0, toY(price));
    ctx.lineTo(width - 60, toY(price));
    ctx.stroke();
    ctx.fillText(formatNumber(price), width - 56, toY(price) + 4);
  }
}

function drawLine(ctx, width, height, prices, toY) {
  const toX = (i) => 8 + (i * (width - 70)) / (prices.length - 1);
  ctx.beginPath();
  prices.forEach((price, i) => ctx.lineTo(toX(i), toY(price)));
  ctx.strokeStyle = '#ff8a00';
  ctx.lineWidth = 2;
  ctx.stroke();
  // заливка под линией
  ctx.lineTo(toX(prices.length - 1), height);
  ctx.lineTo(toX(0), height);
  ctx.fillStyle = 'rgba(255, 138, 0, 0.15)';
  ctx.fill();
}

// Свеча: цена открытия, закрытия, максимум и минимум за промежуток
function buildCandles(coin) {
  const candles = [];
  const firstTick = coin.ticks - coin.history.length;
  coin.history.forEach((price, i) => {
    const id = Math.floor((firstTick + i) / CANDLE_SIZE);
    const last = candles.at(-1);
    if (!last || last.id !== id) {
      candles.push({ id, open: price, high: price, low: price, close: price });
    } else {
      last.high = Math.max(last.high, price);
      last.low = Math.min(last.low, price);
      last.close = price;
    }
  });
  return candles;
}

function drawCandles(ctx, width, toY) {
  const candles = buildCandles(currentCoin());
  const step = (width - 70) / candles.length;
  candles.forEach((candle, i) => {
    const x = 8 + i * step + step / 2;
    const bodyWidth = Math.max(step * 0.6, 2);
    const top = toY(Math.max(candle.open, candle.close));
    const bottom = toY(Math.min(candle.open, candle.close));
    ctx.fillStyle = ctx.strokeStyle = candle.close >= candle.open ? '#2ecc71' : '#ff4d4f';
    ctx.beginPath();
    ctx.moveTo(x, toY(candle.high));
    ctx.lineTo(x, toY(candle.low));
    ctx.stroke();
    ctx.fillRect(x - bodyWidth / 2, top, bodyWidth, Math.max(bottom - top, 1.5));
  });
}

// ===== Цена по клику на график =====
let selectedTick = null; // номер выбранного момента времени

function selectPoint(event) {
  const canvas = $('chart');
  const coin = currentCoin();
  const x = event.clientX - canvas.getBoundingClientRect().left;
  // доля ширины, на которую нажали: 0 — левый край, 1 — правый
  const part = Math.min(Math.max((x - 8) / (canvas.clientWidth - 70), 0), 1);
  const index =
    state.chartMode === 'line' ? Math.round(part * (coin.history.length - 1)) : candleIndexToTick(coin, part);
  selectedTick = coin.ticks - coin.history.length + index;
  drawChart();
}

// В режиме свечей находим свечу под курсором и берём её последнюю цену
function candleIndexToTick(coin, part) {
  const candles = buildCandles(coin);
  const candle = candles[Math.min(Math.floor(part * candles.length), candles.length - 1)];
  const firstTick = coin.ticks - coin.history.length;
  return Math.min((candle.id + 1) * CANDLE_SIZE - firstTick, coin.history.length) - 1;
}

function clearPoint() {
  selectedTick = null;
  $('point').textContent = 'Нажмите на график, чтобы узнать цену';
}

// Рисует перекрестие и пишет цену в выбранной точке
function drawSelectedPoint(ctx, width, height, toY) {
  if (selectedTick === null) return;
  const coin = currentCoin();
  const index = selectedTick - (coin.ticks - coin.history.length);
  if (index < 0) return clearPoint(); // точка ушла за левый край

  const price = coin.history[index];
  let x = 8 + (index * (width - 70)) / (coin.history.length - 1);
  let text = `${coin.symbol}: $${formatNumber(price)}`;
  if (state.chartMode === 'candle') {
    const candles = buildCandles(coin);
    const number = candles.findIndex((c) => c.id === Math.floor(selectedTick / CANDLE_SIZE));
    const candle = candles[number];
    x = 8 + ((number + 0.5) * (width - 70)) / candles.length;
    text = `${coin.symbol} · открытие $${formatNumber(candle.open)} · закрытие $${formatNumber(candle.close)} · макс $${formatNumber(candle.high)} · мин $${formatNumber(candle.low)}`;
  }
  const secondsAgo = Math.round((coin.history.length - 1 - index) * 1.5);
  $('point').textContent = `${text} (${secondsAgo} сек назад)`;

  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, height);
  ctx.moveTo(0, toY(price));
  ctx.lineTo(width - 60, toY(price));
  ctx.stroke();
  ctx.setLineDash([]);
}
