const cache = new Map();
const inFlight = new Map();

export const getCached = (key, fetcher, { ttlMs = 30_000, force = false } = {}) => {
  if (!force) {
    const entry = cache.get(key);
    if (entry && Date.now() - entry.timestamp < ttlMs) {
      return Promise.resolve(entry.data);
    }
    const existing = inFlight.get(key);
    if (existing) return existing;
  }

  const request = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      cache.set(key, { data, timestamp: Date.now() });
      return data;
    })
    .finally(() => {
      if (inFlight.get(key) === request) {
        inFlight.delete(key);
      }
    });

  inFlight.set(key, request);
  return request;
};

export const peekCache = (key) => cache.get(key)?.data;

export const invalidateCache = (prefix) => {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
  for (const key of inFlight.keys()) {
    if (key.startsWith(prefix)) inFlight.delete(key);
  }
};

export const clearCache = () => {
  cache.clear();
  inFlight.clear();
};
