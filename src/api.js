export const API_URL = 'https://rickandmortyapi.com/api';

const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000;
const CACHE_LIMIT = 30;
const REQUEST_TIMEOUT = 8000;
const MAX_ATTEMPTS = 3;

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', abort, { once: true });
  });
}

function remember(url, data) {
  cache.delete(url);
  cache.set(url, { data, expires: Date.now() + CACHE_DURATION });
  if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
  return data;
}

// Limiter les appels et reprendre après une panne passagère du réseau ou du serveur.
async function request(url, { signal, emptyOn404 = false } = {}) {
  signal?.throwIfAborted();
  const saved = cache.get(url);
  if (saved?.expires > Date.now()) return saved.data;
  cache.delete(url);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    signal?.throwIfAborted();
    const controller = new AbortController();
    const abort = () => controller.abort(signal.reason);
    signal?.addEventListener('abort', abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT);
    let delay = 600 * 2 ** attempt;

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (response.status === 404) {
        if (emptyOn404) {
          return remember(url, {
            info: { count: 0, pages: 0, next: null, prev: null },
            results: [],
          });
        }
        const error = new Error('Ce personnage est introuvable.');
        error.status = 404;
        throw error;
      }
      if (!response.ok) {
        const error = new Error(response.status === 429
          ? 'Le serveur reçoit trop de demandes. Patientez un instant puis réessayez.'
          : `Le serveur est indisponible (erreur ${response.status}). Réessayez dans un instant.`);
        error.status = response.status;
        // Respecter Retry-After ; ne pas relancer trop tôt si le serveur impose une longue attente.
        const retryAfter = response.headers.get('Retry-After');
        if (retryAfter !== null) {
          const seconds = Number(retryAfter);
          const duration = Number.isFinite(seconds)
            ? seconds * 1000 : Date.parse(retryAfter) - Date.now();
          if (Number.isFinite(duration)) delay = Math.max(delay, duration);
        }
        throw error;
      }
      const data = await response.json();
      const valid = emptyOn404
        ? Array.isArray(data?.results) && Number.isInteger(data?.info?.pages)
        : Number.isSafeInteger(data?.id) && typeof data?.name === 'string';
      if (!valid) throw new Error('La réponse du serveur est invalide. Veuillez réessayer.');
      signal?.throwIfAborted();
      return remember(url, data);
    } catch (error) {
      if (signal?.aborted) throw signal.reason;
      const transient = error instanceof TypeError || timedOut
        || [429, 500, 502, 503, 504].includes(error.status);
      if (!transient || attempt === MAX_ATTEMPTS - 1 || delay > 10000) {
        if (error instanceof SyntaxError) throw new Error('La réponse du serveur est illisible. Veuillez réessayer.', { cause: error });
        if (timedOut) throw new Error('Le serveur met trop de temps à répondre. Réessayez.', { cause: error });
        if (error instanceof TypeError) {
          throw new Error('Connexion au serveur impossible. Vérifiez votre connexion puis réessayez.', { cause: error });
        }
        throw error;
      }
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
    await wait(delay, signal);
  }
}

export async function getCharacter(id, options = {}) {
  if (!/^\d+$/.test(String(id)) || !Number.isSafeInteger(Number(id)) || Number(id) < 1) {
    throw new Error('Cet identifiant de personnage est invalide.');
  }
  return request(`${API_URL}/character/${Number(id)}`, options);
}

export async function getCharacters(page = 1, name = '', status = '', options = {}) {
  if (!Number.isSafeInteger(page) || page < 1) throw new Error('Numéro de page invalide.');
  if (!['', 'alive', 'dead', 'unknown'].includes(status)) throw new Error('Statut invalide.');
  const params = new URLSearchParams({ page: String(page), name: name.trim(), status });
  return request(`${API_URL}/character?${params}`, { ...options, emptyOn404: true });
}
