// Настройки, список монет и общие помощники
const FEE = 0.001; // комиссия биржи 0,1%
const CANDLE_SIZE = 5; // сколько обновлений цены в одной свече
const COINS = [
  { symbol: 'BTC', name: 'Bitcoin', price: 67000, volatility: 0.004 },
  { symbol: 'ETH', name: 'Ethereum', price: 3500, volatility: 0.005 },
  { symbol: 'SOL', name: 'Solana', price: 170, volatility: 0.008 },
  { symbol: 'BNB', name: 'BNB', price: 600, volatility: 0.005 },
  { symbol: 'XRP', name: 'XRP', price: 0.62, volatility: 0.007 },
  { symbol: 'ADA', name: 'Cardano', price: 0.45, volatility: 0.008 },
  { symbol: 'DOGE', name: 'Dogecoin', price: 0.16, volatility: 0.01 },
  { symbol: 'TON', name: 'Toncoin', price: 5.4, volatility: 0.008 },
  { symbol: 'AVAX', name: 'Avalanche', price: 28, volatility: 0.008 },
  { symbol: 'LINK', name: 'Chainlink', price: 15, volatility: 0.007 },
  { symbol: 'DOT', name: 'Polkadot', price: 6.2, volatility: 0.007 },
  { symbol: 'LTC', name: 'Litecoin', price: 85, volatility: 0.005 },
  { symbol: 'TRX', name: 'TRON', price: 0.13, volatility: 0.005 },
];

// Текущее состояние страницы
const state = { user: null, coinIndex: 0, chartMode: 'line', search: '', onlyFavorites: false };

const $ = (id) => document.getElementById(id);
const currentCoin = () => COINS[state.coinIndex];
const findCoin = (symbol) => COINS.find((coin) => coin.symbol === symbol);
const changePercent = (coin) => (coin.price / coin.openPrice - 1) * 100;

function formatNumber(value, digits = value < 1 ? 4 : 2) {
  return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
const formatUsd = (value) => '$' + formatNumber(value, 2);
const formatSigned = (value) => (value >= 0 ? '+' : '−') + formatUsd(Math.abs(value));

function showMessage(id, text, isSuccess) {
  $(id).textContent = text;
  $(id).style.color = isSuccess ? 'var(--up)' : 'var(--down)';
}

// Симуляция рынка: цена случайно растёт или падает
const nextPrice = (price, volatility) => price * (1 + (Math.random() - 0.5) * volatility * 2);

COINS.forEach((coin) => {
  coin.history = [];
  for (let i = 0; i < 120; i++) {
    coin.price = nextPrice(coin.price, coin.volatility);
    coin.history.push(coin.price);
  }
  coin.openPrice = coin.history[0];
  coin.ticks = 120;
});
