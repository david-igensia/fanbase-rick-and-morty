import test from 'node:test';
import assert from 'node:assert/strict';

let moduleId = 0;
const freshApi = () => import(`../src/api.js?test=${moduleId++}`);
const list = (id = 1) => ({
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [{ id, name: 'Rick' }],
});
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', ...headers },
});

// Pas d'appels réels : on peut reproduire les pannes de façon déterministe.
test('la page 9 et les filtres sont correctement encodés', async (t) => {
  const { getCharacters } = await freshApi();
  t.mock.method(globalThis, 'fetch', async (url) => {
    const parsed = new URL(url);
    assert.equal(parsed.searchParams.get('page'), '9');
    assert.equal(parsed.searchParams.get('name'), 'Rick & Morty');
    assert.equal(parsed.searchParams.get('status'), 'alive');
    assert.equal([...parsed.searchParams.keys()].length, 3);
    return json(list());
  });
  assert.equal((await getCharacters(9, ' Rick & Morty ', 'alive')).results.length, 1);
});

test('une panne réseau temporaire est suivie d’une nouvelle tentative', async (t) => {
  const { getCharacters } = await freshApi();
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    if (++calls < 2) throw new TypeError('Failed to fetch');
    return json(list());
  });
  assert.equal((await getCharacters(7)).results.length, 1);
  assert.equal(calls, 2);
});

test('une panne persistante est bornée à trois tentatives et expliquée en français', async (t) => {
  const { getCharacters } = await freshApi();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(getCharacters(), /Connexion au serveur impossible/);
  assert.equal(fetchMock.mock.callCount(), 3);
});

test('une réponse 503 temporaire peut être récupérée', async (t) => {
  const { getCharacters } = await freshApi();
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => ++calls === 1 ? json({}, 503) : json(list()));
  assert.equal((await getCharacters()).info.count, 1);
  assert.equal(calls, 2);
});

test('Retry-After long empêche une relance prématurée après une 429', async (t) => {
  const { getCharacters } = await freshApi();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => json({}, 429, { 'Retry-After': '60' }));
  await assert.rejects(getCharacters(), /trop de demandes/);
  assert.equal(fetchMock.mock.callCount(), 1);
});

test('une recherche sans résultat renvoie une liste vide sans relance', async (t) => {
  const { getCharacters } = await freshApi();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => json({ error: 'There is nothing here' }, 404));
  assert.deepEqual((await getCharacters(1, 'zzzz')).results, []);
  assert.equal(fetchMock.mock.callCount(), 1);
});

test('un personnage absent reste une erreur 404', async (t) => {
  const { getCharacter } = await freshApi();
  t.mock.method(globalThis, 'fetch', async () => json({}, 404));
  await assert.rejects(getCharacter('99999'), (err) => err.status === 404);
});

test('les identifiants et paramètres invalides ne déclenchent pas de réseau', async (t) => {
  const { getCharacter, getCharacters } = await freshApi();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => { throw new Error('appel inattendu'); });
  for (const id of ['1e2', '1?test=1', '-1', '0', 'Infinity', '9007199254740992']) {
    await assert.rejects(getCharacter(id), /identifiant/);
  }
  await assert.rejects(getCharacters(-1), /page/);
  await assert.rejects(getCharacters(1, '', 'other'), /Statut/);
  assert.equal(fetchMock.mock.callCount(), 0);
});

test('le cache évite de recharger une page déjà visitée et sépare les filtres', async (t) => {
  const { getCharacters } = await freshApi();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => json(list()));
  await getCharacters(9);
  await getCharacters(9);
  await getCharacters(9, 'rick');
  assert.equal(fetchMock.mock.callCount(), 2);
});

test('une erreur réseau n’est pas mise en cache et peut être réessayée', async (t) => {
  const { getCharacters } = await freshApi();
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => ++calls === 1 ? json({}, 400) : json(list()));
  await assert.rejects(getCharacters(), /400/);
  assert.equal((await getCharacters()).info.count, 1);
});

test('une requête annulée ne continue pas ses tentatives', async (t) => {
  const { getCharacters } = await freshApi();
  const controller = new AbortController();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  const result = getCharacters(1, '', '', { signal: controller.signal });
  controller.abort();
  await assert.rejects(result, (err) => err.name === 'AbortError');
  assert.equal(fetchMock.mock.callCount(), 1);
});

test('une réponse mal formée est refusée', async (t) => {
  const { getCharacters } = await freshApi();
  t.mock.method(globalThis, 'fetch', async () => json({ results: null }));
  await assert.rejects(getCharacters(), /réponse du serveur est invalide/);
});

test('le cache reste limité à trente entrées', async (t) => {
  const { getCharacters } = await freshApi();
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => json(list()));
  for (let page = 1; page <= 31; page++) await getCharacters(page);
  await getCharacters(1);
  assert.equal(fetchMock.mock.callCount(), 32);
});

test('une requête en cours est annulée lorsque son consommateur disparaît', async (t) => {
  const { getCharacters } = await freshApi();
  const controller = new AbortController();
  let aborted = false;
  t.mock.method(globalThis, 'fetch', (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => { aborted = true; reject(signal.reason); }, { once: true });
  }));
  const result = getCharacters(1, '', '', { signal: controller.signal });
  controller.abort();
  await assert.rejects(result, (err) => err.name === 'AbortError');
  assert.equal(aborted, true);
});

test('le cache expire après cinq minutes', async (t) => {
  const { getCharacters } = await freshApi();
  t.mock.timers.enable({ apis: ['Date'] });
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => json(list()));
  await getCharacters();
  t.mock.timers.tick(5 * 60 * 1000 + 1);
  await getCharacters();
  assert.equal(fetchMock.mock.callCount(), 2);
});

test('une requête bloquée se termine après les délais et trois essais', async (t) => {
  const { getCharacters } = await freshApi();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const fetchMock = t.mock.method(globalThis, 'fetch', (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  }));
  const done = assert.rejects(getCharacters(), /met trop de temps/);
  const flush = async () => { for (let i = 0; i < 10; i++) await Promise.resolve(); };
  for (const delay of [8000, 600, 8000, 1200, 8000]) {
    t.mock.timers.tick(delay);
    await flush();
  }
  await done;
  assert.equal(fetchMock.mock.callCount(), 3);
});

test('du HTML à la place du JSON produit un message compréhensible', async (t) => {
  const { getCharacters } = await freshApi();
  t.mock.method(globalThis, 'fetch', async () => new Response('<html>Erreur</html>'));
  await assert.rejects(getCharacters(), /réponse du serveur est illisible/);
});
