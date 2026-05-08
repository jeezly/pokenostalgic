export function getPokemonIdFromUrl(url) {
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

export function padId(id) {
  return String(id).padStart(3, '0');
}

export function getAnimatedSprite(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`;
}

export function getDreamWorldSprite(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/${id}.svg`;
}

export function getOfficialArtwork(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function getHomeSprite(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`;
}

export function getSpriteByMode(id, mode = 'hd2d') {
  if (mode === 'classic') {
    return getAnimatedSprite(id);
  }

  if (mode === 'color') {
    return getHomeSprite(id);
  }

  return getOfficialArtwork(id);
}

export function cleanFlavorText(text = '') {
  return text
    .replace(/\f/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function capitalize(value = '') {
  if (!value) {
    return '';
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatName(value = '') {
  return value
    .split('-')
    .map(capitalize)
    .join(' ');
}

export function formatStatName(value = '') {
  const names = {
    hp: 'HP',
    attack: 'ATK',
    defense: 'DEF',
    'special-attack': 'SP.ATK',
    'special-defense': 'SP.DEF',
    speed: 'SPD',
  };

  return names[value] || value.toUpperCase();
}

export function hectogramsToKg(value) {
  return (value / 10).toFixed(1);
}

export function decimetersToMeters(value) {
  return (value / 10).toFixed(1);
}

export function isMegaPokemon(name = '') {
  return name.includes('-mega');
}

export function sortPokemon(list = [], order = 'id-asc') {
  const clone = [...list];

  if (order === 'id-desc') {
    return clone.sort((a, b) => b.id - a.id);
  }

  if (order === 'name-asc') {
    return clone.sort((a, b) => a.name.localeCompare(b.name));
  }

  if (order === 'name-desc') {
    return clone.sort((a, b) => b.name.localeCompare(a.name));
  }

  return clone.sort((a, b) => a.id - b.id);
}

export function chunkRows(list, size = 3) {
  const rows = [];

  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }

  return rows;
}