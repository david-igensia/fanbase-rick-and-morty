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