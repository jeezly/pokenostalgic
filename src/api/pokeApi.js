import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  cleanFlavorText,
  getPokemonIdFromUrl,
  chunkRows,
} from '../utils/pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';
const TCG_URL = 'https://api.pokemontcg.io/v2/cards';
const CACHE_PREFIX = 'jpokedex_cache_';

const memoryCache = new Map();
const pendingRequests = new Map();

const TYPE_NAMES = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
];

const GENERATION_RANGES = [
  {id: 1, title: 'GENERATION I · KANTO', start: 1, end: 151},
  {id: 2, title: 'GENERATION II · JOHTO', start: 152, end: 251},
  {id: 3, title: 'GENERATION III · HOENN', start: 252, end: 386},
  {id: 4, title: 'GENERATION IV · SINNOH', start: 387, end: 493},
  {id: 5, title: 'GENERATION V · UNOVA', start: 494, end: 649},
  {id: 6, title: 'GENERATION VI · KALOS', start: 650, end: 721},
  {id: 7, title: 'GENERATION VII · ALOLA', start: 722, end: 809},
  {id: 8, title: 'GENERATION VIII · GALAR', start: 810, end: 905},
  {id: 9, title: 'GENERATION IX · PALDEA', start: 906, end: 1025},
];

let typeIndexMemory = null;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url, timeout = 22000) {
  return Promise.race([
    fetch(url),
    new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Request timeout')), timeout);
    }),
  ]);
}

async function fetchJsonWithRetry(url, timeout = 22000, retries = 3) {
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, timeout);

      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      lastError = error;

      if (attempt < retries) {
        await delay(350 * (attempt + 1));
      }
    }
  }

  throw lastError;
}

async function cachedFetch(key, url, options = {}) {
  const {timeout = 22000, retries = 3} = options;
  const cacheKey = `${CACHE_PREFIX}${key}`;

  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey);
  }

  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  const request = (async () => {
    try {
      const cached = await AsyncStorage.getItem(cacheKey);

      if (cached) {
        const parsed = JSON.parse(cached);
        memoryCache.set(cacheKey, parsed);
        return parsed;
      }
    } catch {
      await AsyncStorage.removeItem(cacheKey);
    }

    const data = await fetchJsonWithRetry(url, timeout, retries);
    memoryCache.set(cacheKey, data);

    try {
      await AsyncStorage.setItem(cacheKey, JSON.stringify(data));
    } catch {
      // La app sigue funcionando aunque AsyncStorage falle.
    }

    return data;
  })();

  pendingRequests.set(cacheKey, request);

  try {
    return await request;
  } finally {
    pendingRequests.delete(cacheKey);
  }
}

function normalizeIdOrName(value) {
  return String(value || '').trim().toLowerCase();
}

function mapPokemonList(results = []) {
  return results
    .map(item => ({
      name: item.name,
      url: item.url,
      id: Number(getPokemonIdFromUrl(item.url)),
    }))
    .filter(item => item.id)
    .sort((a, b) => a.id - b.id);
}

function flattenEvolutionChain(chain) {
  if (!chain?.chain) {
    return [];
  }

  const result = [];
  const used = new Set();

  function walk(node, depth = 0) {
    if (!node?.species) {
      return;
    }

    const id = Number(getPokemonIdFromUrl(node.species.url));

    if (id && !used.has(node.species.name)) {
      used.add(node.species.name);

      result.push({
        id,
        name: node.species.name,
        depth,
      });
    }

    if (Array.isArray(node.evolves_to)) {
      node.evolves_to.forEach(child => walk(child, depth + 1));
    }
  }

  walk(chain.chain);

  return result;
}

function getEnglishEffect(entries = []) {
  const entry = entries.find(item => item.language?.name === 'en');
  return entry?.short_effect || entry?.effect || 'No effect description found.';
}

function getEnglishFlavor(entries = []) {
  const entry = entries.find(item => item.language?.name === 'en');
  return entry?.flavor_text || entry?.effect || 'No description found.';
}

function mapVarieties(species, fallbackId) {
  return (species.varieties || []).map(item => {
    const id = Number(getPokemonIdFromUrl(item.pokemon.url)) || fallbackId;

    return {
      id,
      name: item.pokemon.name,
      default: item.is_default,
      types: [],
      sprite: null,
    };
  });
}

function addTypeToIndex(index, pokemon, type) {
  const id = Number(getPokemonIdFromUrl(pokemon.url));

  if (!id || !pokemon.name) {
    return;
  }

  if (!index.byId[id]) {
    index.byId[id] = [];
  }

  if (!index.byName[pokemon.name]) {
    index.byName[pokemon.name] = [];
  }

  if (!index.idsByType[type]) {
    index.idsByType[type] = [];
  }

  if (!index.byId[id].includes(type)) {
    index.byId[id].push(type);
  }

  if (!index.byName[pokemon.name].includes(type)) {
    index.byName[pokemon.name].push(type);
  }

  if (!index.idsByType[type].includes(id)) {
    index.idsByType[type].push(id);
  }
}

export async function getPokemonTypeIndex() {
  const cacheKey = `${CACHE_PREFIX}pokemon_type_index_v3`;

  if (typeIndexMemory) {
    return typeIndexMemory;
  }

  try {
    const cached = await AsyncStorage.getItem(cacheKey);

    if (cached) {
      const parsed = JSON.parse(cached);
      typeIndexMemory = parsed;
      return parsed;
    }
  } catch {
    await AsyncStorage.removeItem(cacheKey);
  }

  const results = await Promise.allSettled(
    TYPE_NAMES.map(async type => {
      const data = await cachedFetch(
        `pokemon_type_${type}`,
        `${BASE_URL}/type/${type}`,
        {timeout: 24000, retries: 3},
      );

      return {
        type,
        pokemon: data.pokemon || [],
      };
    }),
  );

  const index = {
    byId: {},
    byName: {},
    idsByType: {},
  };

  let successCount = 0;

  results.forEach(result => {
    if (result.status !== 'fulfilled') {
      return;
    }

    successCount += 1;

    const {type, pokemon} = result.value;

    pokemon.forEach(item => {
      if (item?.pokemon) {
        addTypeToIndex(index, item.pokemon, type);
      }
    });
  });

  Object.keys(index.idsByType).forEach(type => {
    index.idsByType[type].sort((a, b) => a - b);
  });

  typeIndexMemory = index;

  if (successCount === TYPE_NAMES.length) {
    try {
      await AsyncStorage.setItem(cacheKey, JSON.stringify(index));
    } catch {
      // No bloqueamos la app por errores de cache.
    }
  }

  return index;
}

export function attachTypesToList(list = [], typeIndex) {
  if (!typeIndex) {
    return list;
  }

  return list.map(item => ({
    ...item,
    types:
      typeIndex.byName?.[item.name]?.slice(0, 3) ||
      typeIndex.byId?.[item.id]?.slice(0, 3) ||
      item.types ||
      [],
  }));
}

export async function getPokemonPage(limit = 30, offset = 0) {
  return cachedFetch(
    `pokemon_page_${limit}_${offset}`,
    `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`,
  );
}

export async function getAllPokemon() {
  const data = await cachedFetch(
    'pokemon_all_2000',
    `${BASE_URL}/pokemon?limit=2000&offset=0`,
    {timeout: 26000, retries: 3},
  );

  return mapPokemonList(data.results);
}

export async function getPokemonByType(type) {
  try {
    const data = await cachedFetch(
      `pokemon_type_${type}`,
      `${BASE_URL}/type/${type}`,
      {timeout: 24000, retries: 3},
    );

    return data.pokemon
      .map(item => ({
        name: item.pokemon.name,
        url: item.pokemon.url,
        id: Number(getPokemonIdFromUrl(item.pokemon.url)),
      }))
      .filter(item => item.id);
  } catch {
    const index = await getPokemonTypeIndex();

    return (index.idsByType?.[type] || []).map(id => ({
      id,
      name: String(id),
    }));
  }
}

export async function getPokemonByGeneration(generationId) {
  const all = await getAllPokemon();
  const range = GENERATION_RANGES.find(item => item.id === Number(generationId));

  if (!range) {
    return all.filter(item => item.id <= 1025);
  }

  return all.filter(item => item.id >= range.start && item.id <= range.end);
}

export async function getGenerationSections() {
  const all = await getAllPokemon();
  const mainPokemon = all.filter(item => item.id <= 1025);

  return GENERATION_RANGES.map(gen => {
    const pokemon = mainPokemon.filter(
      item => item.id >= gen.start && item.id <= gen.end,
    );

    return {
      id: gen.id,
      title: gen.title,
      rawData: pokemon,
      data: chunkRows(pokemon, 3),
    };
  });
}

export async function getMegaPokemon() {
  const all = await getAllPokemon();

  return all
    .filter(item => item.name.includes('-mega'))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getPokemonDetail(idOrName) {
  const value = normalizeIdOrName(idOrName);

  return cachedFetch(
    `pokemon_detail_${value}`,
    `${BASE_URL}/pokemon/${encodeURIComponent(value)}`,
    {timeout: 26000, retries: 4},
  );
}

export async function getPokemonSpecies(idOrName) {
  const value = normalizeIdOrName(idOrName);

  return cachedFetch(
    `pokemon_species_${value}`,
    `${BASE_URL}/pokemon-species/${encodeURIComponent(value)}`,
    {timeout: 26000, retries: 4},
  );
}

export async function getEvolutionChainByUrl(url) {
  const chainId = getPokemonIdFromUrl(url);

  return cachedFetch(`evolution_chain_${chainId}`, url, {
    timeout: 26000,
    retries: 3,
  });
}

export async function getEvolutionChainBySpeciesName(speciesName) {
  try {
    const species = await getPokemonSpecies(speciesName);

    if (!species.evolution_chain?.url) {
      return [];
    }

    const chain = await getEvolutionChainByUrl(species.evolution_chain.url);
    return flattenEvolutionChain(chain);
  } catch {
    return [];
  }
}

export async function getMoveDetail(name) {
  const safeName = normalizeIdOrName(name);

  const data = await cachedFetch(
    `move_${safeName}`,
    `${BASE_URL}/move/${safeName}`,
    {timeout: 22000, retries: 2},
  );

  return {
    id: data.id,
    name: data.name,
    accuracy: data.accuracy,
    power: data.power,
    pp: data.pp,
    priority: data.priority,
    type: data.type?.name || 'unknown',
    damageClass: data.damage_class?.name || 'unknown',
    effect: getEnglishEffect(data.effect_entries),
    flavor: getEnglishFlavor(data.flavor_text_entries),
  };
}

export async function getAbilityDetail(name) {
  const safeName = normalizeIdOrName(name);

  const data = await cachedFetch(
    `ability_${safeName}`,
    `${BASE_URL}/ability/${safeName}`,
    {timeout: 22000, retries: 2},
  );

  return {
    id: data.id,
    name: data.name,
    generation: data.generation?.name || 'unknown',
    effect: getEnglishEffect(data.effect_entries),
    flavor: getEnglishFlavor(data.flavor_text_entries),
  };
}

export async function getPokemonTcgCards(name) {
  const cleanName = String(name || '').split('-')[0];
  const query = encodeURIComponent(`name:${cleanName}`);
  const url = `${TCG_URL}?q=${query}&pageSize=6`;

  const data = await cachedFetch(`tcg_${cleanName}_small_v2`, url, {
    timeout: 26000,
    retries: 2,
  });

  return (data.data || []).map(card => ({
    id: card.id,
    name: card.name,
    image: card.images?.small || card.images?.large,
    rarity: card.rarity || 'Unknown',
    set: card.set?.name || 'Unknown set',
    hp: card.hp || 'N/A',
    types: card.types || [],
  }));
}

export async function getPokemonSpriteLab(idOrName) {
  const detail = await getPokemonDetail(idOrName);
  const sprites = detail.sprites || {};
  const versions = sprites.versions || {};

  return [
    {
      key: 'official',
      label: 'OFFICIAL',
      uri: sprites.other?.['official-artwork']?.front_default,
    },
    {
      key: 'home',
      label: 'HOME',
      uri: sprites.other?.home?.front_default,
    },
    {
      key: 'default',
      label: 'DEFAULT',
      uri: sprites.front_default,
    },
    {
      key: 'shiny',
      label: 'SHINY',
      uri: sprites.front_shiny,
    },
    {
      key: 'back',
      label: 'BACK',
      uri: sprites.back_default,
    },
    {
      key: 'back-shiny',
      label: 'BACK SHINY',
      uri: sprites.back_shiny,
    },
    {
      key: 'female',
      label: 'FEMALE',
      uri: sprites.front_female,
    },
    {
      key: 'gen-v',
      label: 'GEN V',
      uri: versions?.['generation-v']?.['black-white']?.animated?.front_default,
    },
    {
      key: 'gen-iv',
      label: 'GEN IV',
      uri: versions?.['generation-iv']?.['diamond-pearl']?.front_default,
    },
    {
      key: 'gen-iii',
      label: 'GEN III',
      uri: versions?.['generation-iii']?.emerald?.front_default,
    },
  ].filter(item => item.uri);
}

export async function hydratePokemonListWithTypes(list = []) {
  const typeIndex = await getPokemonTypeIndex();
  return attachTypesToList(list, typeIndex);
}

export async function getFullPokemon(idOrName) {
  const detail = await getPokemonDetail(idOrName);

  let species = null;

  try {
    species = await getPokemonSpecies(detail.species.name);
  } catch {
    species = null;
  }

  const redBlueText = species
    ? species.flavor_text_entries.find(
        item =>
          item.language.name === 'en' &&
          ['red', 'blue'].includes(item.version.name),
      ) || species.flavor_text_entries.find(item => item.language.name === 'en')
    : null;

  const englishGenera = species
    ? species.genera.find(item => item.language.name === 'en')
    : null;

  const varieties = species
    ? mapVarieties(species, detail.id)
    : [
        {
          id: detail.id,
          name: detail.name,
          default: true,
          types: detail.types.map(item => item.type.name),
          sprite:
            detail.sprites?.other?.home?.front_default ||
            detail.sprites?.other?.['official-artwork']?.front_default ||
            detail.sprites?.front_default ||
            null,
        },
      ];

  const megas = varieties.filter(item => item.name.includes('-mega'));

  return {
    id: detail.id,
    name: detail.name,
    speciesName: detail.species.name,
    height: detail.height,
    weight: detail.weight,
    baseExperience: detail.base_experience,
    order: detail.order,

    sprites: detail.sprites,

    types: detail.types.map(item => item.type.name),

    stats: detail.stats.map(item => ({
      name: item.stat.name,
      value: item.base_stat,
    })),

    abilities: detail.abilities.map(item => ({
      name: item.ability.name,
      hidden: item.is_hidden,
    })),

    moves: detail.moves
      .map(item => ({
        name: item.move.name,
        learnedBy:
          item.version_group_details?.[0]?.move_learn_method?.name || 'unknown',
        level: item.version_group_details?.[0]?.level_learned_at || 0,
      }))
      .slice(0, 120),

    forms: detail.forms.map(item => item.name),

    cry: detail.cries?.legacy || detail.cries?.latest || null,

    description: redBlueText
      ? cleanFlavorText(redBlueText.flavor_text)
      : 'No historical data found.',

    genus: englishGenera?.genus || 'Unknown Pokémon',
    generation: species?.generation?.name || 'unknown',
    habitat: species?.habitat?.name || 'unknown',
    color: species?.color?.name || 'unknown',
    shape: species?.shape?.name || 'unknown',
    growthRate: species?.growth_rate?.name || 'unknown',
    captureRate: species?.capture_rate || 'N/A',
    baseHappiness: species?.base_happiness || 'N/A',

    eggGroups: species?.egg_groups?.map(item => item.name) || [],

    evolutionChain: [],
    varieties,
    hasMegas: megas.length > 0,
    megas,
  };
}