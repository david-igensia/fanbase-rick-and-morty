export const API_URL = 'https://rickandmortyapi.com/api';

// Un personnage par son id testé avec Hoppscotch
export async function getCharacter(id) {
  if (!Number.isInteger(Number(id)) || Number(id) < 1) {
    throw new Error(`« ${id} » n'est pas un identifiant valide.`);
  }

  const response = await fetch(`${API_URL}/character/${id}`);
  if (response.status === 404) {
    throw new Error(`Aucun personnage ne porte l'id ${id}.`);
  }
  if (!response.ok) {
    throw new Error(`Le serveur a répondu ${response.status}`);
  }
  return response.json();
}
export async function getCharacters(page = 1, name = '', status = '') {
  const params = new URLSearchParams({
    page: String(page),
    name,
    status,
  });

  const response = await fetch(`${API_URL}/character?${params}`);

  if (response.status === 404) {
    return {
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    };
  }

  if (!response.ok) {
    throw new Error(`Le serveur a répondu ${response.status}`);
  }

  return response.json();
}