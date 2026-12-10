// In-memory cache with TTL (Time To Live)
const TTL = Number(process.env.CACHE_TTL_MS) || 60 * 1000;

const store = {};

const getCache = (key) => {
  const item = store[key];

  if (!item) return null;

  if (Date.now() > item.expiresAt) {
    delete store[key];
    return null;
  }

  return item.value;
};

const setCache = (key, value) => {
  store[key] = {
    value,
    expiresAt: Date.now() + TTL,
  };
};

const clearCache = () => {
  Object.keys(store).forEach((key) => delete store[key]);
};

module.exports = {
  getCache,
  setCache,
  clearCache,
};
