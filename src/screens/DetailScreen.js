import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, ScrollView, TouchableOpacity, View} from 'react-native';
import styled from 'styled-components/native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
  SlideInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import {
  getAbilityDetail,
  getEvolutionChainBySpeciesName,
  getFullPokemon,
  getMoveDetail,
  getPokemonSpriteLab,
  getPokemonTcgCards,
} from '../api/pokeApi';
import {
  DATA_ICONS,
  MODE_STYLES,
  STAT_ICONS,
  TYPE_COLORS,
  TYPE_ICONS,
  TYPE_SOLID,
} from '../constants/theme';
import {
  decimetersToMeters,
  formatName,
  formatStatName,
  getSpriteByMode,
  hectogramsToKg,
  padId,
} from '../utils/pokemon';
import TypeBadge from '../components/TypeBadge';
import AnimatedTypeBackground from '../components/AnimatedTypeBackground';
import EvolutionChain from '../components/EvolutionChain';

const TABS = [
  'Info',
  'Stats',
  'Evo',
  'Moves',
  'Abilities',
  'Sprites',
  'TCG',
  'Forms',
  'Megas',
];

const Safe = styled.SafeAreaView`
  flex: 1;
  background-color: #090914;
`;

const Header = styled.View`
  padding: 12px 14px 8px;
`;

const HeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const BackButton = styled(TouchableOpacity)`
  min-width: 82px;
  height: 38px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '12px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.3);
  background-color: rgba(255, 255, 255, 0.08);
`;

const BackText = styled.Text`
  color: white;
  font-size: 7px;
  font-family: PressStart2P-Regular;
`;

const ModeRow = styled.View`
  flex-direction: row;
  gap: 6px;
`;

const ModeButton = styled(TouchableOpacity)`
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '12px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.24)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)'};
  opacity: ${({disabled}) => (disabled ? 0.34 : 1)};
`;

const ModeText = styled.Text`
  color: white;
  font-size: 12px;
`;

const Center = styled.View`
  align-items: center;
  padding-horizontal: 18px;
`;

const Number = styled.Text`
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.56);
  font-size: 9px;
  font-family: PressStart2P-Regular;
`;

const Name = styled.Text`
  margin-top: 10px;
  color: white;
  font-size: 18px;
  line-height: 31px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const Genus = styled.Text`
  margin-top: 8px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 8px;
  line-height: 16px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const Diorama = styled.View`
  width: 100%;
  min-height: ${({mode}) => (mode === 'classic' ? '250px' : '302px')};
  align-items: center;
  justify-content: center;
  margin-top: 10px;
`;

const Aura = styled(Animated.View)`
  position: absolute;
  top: ${({mode}) => (mode === 'classic' ? '34px' : '25px')};
  width: ${({mode}) => (mode === 'classic' ? '190px' : '270px')};
  height: ${({mode}) => (mode === 'classic' ? '190px' : '270px')};
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '135px')};
  border-width: ${({mode}) => (mode === 'classic' ? '2px' : '1px')};
  border-color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : 'rgba(255,255,255,0.22)'};
  background-color: ${({mode}) =>
    mode === 'classic' ? 'rgba(155,188,15,0.08)' : 'rgba(255,255,255,0.11)'};
`;

const PokemonArt = styled(Animated.Image)`
  width: ${({mode}) => (mode === 'classic' ? '166px' : '250px')};
  height: ${({mode}) => (mode === 'classic' ? '166px' : '250px')};
  margin-top: 8px;
`;

const Pedestal = styled(Animated.View)`
  width: ${({mode}) => (mode === 'classic' ? '190px' : '256px')};
  height: ${({mode}) => (mode === 'classic' ? '46px' : '72px')};
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '128px')};
  margin-top: ${({mode}) => (mode === 'classic' ? '-12px' : '-42px')};
  border-width: 2px;
  border-color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : 'rgba(255,255,255,0.34)'};
  background-color: rgba(255, 255, 255, 0.16);
`;

const PedestalShadow = styled.View`
  width: 218px;
  height: 24px;
  border-radius: 109px;
  margin-top: -32px;
  background-color: rgba(0, 0, 0, 0.34);
`;

const SpriteControls = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
`;

const SpriteButton = styled.TouchableOpacity`
  width: 38px;
  height: 30px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '10px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.3);
  background-color: rgba(255, 255, 255, 0.1);
`;

const SpriteButtonText = styled.Text`
  color: white;
  font-size: 12px;
  font-family: PressStart2P-Regular;
`;

const SpriteCounter = styled.Text`
  color: rgba(255, 255, 255, 0.68);
  font-size: 6px;
  line-height: 12px;
  font-family: PressStart2P-Regular;
`;

const TypeRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 4px;
`;

const ActionRow = styled.View`
  width: 100%;
  flex-direction: row;
  gap: 10px;
  padding-horizontal: 16px;
  margin-top: 16px;
`;

const ActionButton = styled(TouchableOpacity)`
  flex: 1;
  min-height: 52px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '16px')};
  border-width: ${({disabled}) => (disabled ? '1px' : '2px')};
  border-color: ${({disabled, mode}) =>
    disabled
      ? 'rgba(255,255,255,0.14)'
      : mode === 'classic'
        ? '#9bbc0f'
        : '#ffb3ff'};
  background-color: ${({disabled}) =>
    disabled ? 'rgba(255,255,255,0.045)' : 'rgba(255,80,180,0.26)'};
  opacity: ${({disabled}) => (disabled ? 0.48 : 1)};
`;

const ActionText = styled.Text`
  color: white;
  font-size: 8px;
  line-height: 15px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const TabScroll = styled.ScrollView`
  margin-top: 18px;
`;

const TabContent = styled.View`
  flex-direction: row;
  gap: 8px;
  padding-horizontal: 14px;
`;

const TabButton = styled(TouchableOpacity)`
  padding: 10px 12px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '999px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.22)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.17)' : 'rgba(255,255,255,0.055)'};
  opacity: ${({disabled}) => (disabled ? 0.38 : 1)};
`;

const TabText = styled.Text`
  color: white;
  font-size: 7px;
  font-family: PressStart2P-Regular;
`;

const Panel = styled(Animated.View)`
  margin: 16px 14px 0;
  padding: 15px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '16px')};
  border-width: ${({mode}) => (mode === 'classic' ? '2px' : '1px')};
  border-color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : 'rgba(255,255,255,0.24)'};
  background-color: ${({mode}) =>
    MODE_STYLES[mode]?.panel || 'rgba(0,0,0,0.26)'};
`;

const SectionTitle = styled.Text`
  color: white;
  font-size: 9px;
  line-height: 17px;
  margin-bottom: 12px;
  font-family: PressStart2P-Regular;
`;

const Paragraph = styled.Text`
  color: rgba(255, 255, 255, 0.82);
  font-size: 9px;
  line-height: 21px;
  font-family: PressStart2P-Regular;
`;

const InfoGrid = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
`;

const InfoBox = styled(Animated.View)`
  width: 48.5%;
  min-height: 76px;
  margin-bottom: 9px;
  padding: 10px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '12px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.18);
  background-color: rgba(255, 255, 255, 0.07);
`;

const InfoIcon = styled.Text`
  font-size: 15px;
  margin-bottom: 7px;
`;

const InfoLabel = styled.Text`
  color: rgba(255, 255, 255, 0.5);
  font-size: 6px;
  line-height: 12px;
  font-family: PressStart2P-Regular;
`;

const InfoValue = styled.Text`
  margin-top: 8px;
  color: white;
  font-size: 8px;
  line-height: 16px;
  font-family: PressStart2P-Regular;
`;

const StatRow = styled(Animated.View)`
  margin-bottom: 14px;
`;

const StatTop = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const StatLeft = styled.View`
  flex-direction: row;
  align-items: center;
`;

const StatIcon = styled.Text`
  font-size: 14px;
  margin-right: 8px;
`;

const StatText = styled.Text`
  color: white;
  font-size: 8px;
  line-height: 15px;
  font-family: PressStart2P-Regular;
`;

const BarBg = styled.View`
  height: 10px;
  margin-top: 8px;
  border-radius: ${({mode}) => (mode === 'classic' ? '0px' : '999px')};
  overflow: hidden;
  background-color: rgba(255, 255, 255, 0.16);
`;

const BarFill = styled(Animated.View)`
  height: 10px;
  background-color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : 'rgba(255,255,255,0.86)'};
`;

const VisualCard = styled(Animated.createAnimatedComponent(TouchableOpacity))`
  width: 48.5%;
  min-height: 170px;
  margin-bottom: 10px;
  padding: 10px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: ${({mega}) => (mega ? '2px' : '1px')};
  border-color: ${({mega}) =>
    mega ? 'rgba(255,179,255,0.76)' : 'rgba(255, 255, 255, 0.22)'};
  background-color: ${({mega}) =>
    mega ? 'rgba(255,80,180,0.17)' : 'rgba(255,255,255,0.07)'};
  overflow: hidden;
`;

const VisualSprite = styled.Image`
  width: 100px;
  height: 100px;
  align-self: center;
  margin-top: 8px;
`;

const VisualName = styled.Text`
  margin-top: 8px;
  color: white;
  font-size: 7px;
  line-height: 14px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const TypeMiniRow = styled.View`
  flex-direction: row;
  justify-content: center;
  gap: 5px;
  margin-top: 8px;
`;

const TypeMini = styled.View`
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background-color: ${({type}) => TYPE_SOLID[type] || 'rgba(255,255,255,0.1)'};
`;

const TypeMiniText = styled.Text`
  color: white;
  font-size: 10px;
`;

const MoveCard = styled(Animated.View)`
  width: 48.5%;
  min-height: 116px;
  margin-bottom: 10px;
  padding: 10px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '13px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.18);
  background-color: rgba(255, 255, 255, 0.07);
`;

const MoveName = styled.Text`
  color: white;
  font-size: 7px;
  line-height: 15px;
  font-family: PressStart2P-Regular;
`;

const MoveMeta = styled.Text`
  margin-top: 7px;
  color: rgba(255, 255, 255, 0.62);
  font-size: 6px;
  line-height: 12px;
  font-family: PressStart2P-Regular;
`;

const AbilityCard = styled(Animated.View)`
  width: 100%;
  margin-bottom: 10px;
  padding: 12px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.2);
  background-color: rgba(255, 255, 255, 0.07);
`;

const AbilityTitle = styled.Text`
  color: white;
  font-size: 8px;
  line-height: 16px;
  font-family: PressStart2P-Regular;
`;

const TcgCard = styled(Animated.View)`
  width: 48.5%;
  margin-bottom: 12px;
  padding: 8px;
  border-radius: 14px;
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.2);
  background-color: rgba(255, 255, 255, 0.07);
`;

const TcgImage = styled.Image`
  width: 100%;
  height: 170px;
  border-radius: 10px;
`;

const TcgText = styled.Text`
  margin-top: 8px;
  color: white;
  font-size: 6px;
  line-height: 13px;
  font-family: PressStart2P-Regular;
`;

const RetryButton = styled.TouchableOpacity`
  margin-top: 12px;
  padding: 11px 12px;
  align-items: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '12px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.28);
  background-color: rgba(255, 255, 255, 0.09);
`;

const RetryText = styled.Text`
  color: white;
  font-size: 7px;
  font-family: PressStart2P-Regular;
`;

function ModeSelector({timeMode, setTimeMode, disabledClassic}) {
  const modes = [
    {key: 'classic', icon: '▣'},
    {key: 'color', icon: '◈'},
    {key: 'hd2d', icon: '✦'},
  ];

  return (
    <ModeRow>
      {modes.map(item => {
        const disabled = disabledClassic && item.key === 'classic';

        return (
          <ModeButton
            key={item.key}
            mode={timeMode}
            active={timeMode === item.key}
            disabled={disabled}
            onPress={() => {
              if (!disabled) {
                setTimeMode(item.key);
              }
            }}
            activeOpacity={0.82}>
            <ModeText>{disabled ? '×' : item.icon}</ModeText>
          </ModeButton>
        );
      })}
    </ModeRow>
  );
}

function AnimatedStatBar({value, timeMode}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withTiming(Math.min((value / 180) * 100, 100), {
      duration: 850,
    });
  }, [value, progress]);

  const style = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <BarBg mode={timeMode}>
      <BarFill mode={timeMode} style={style} />
    </BarBg>
  );
}

async function loadAllSettled(items, loader) {
  const results = await Promise.allSettled(items.map(loader));

  return results
    .filter(item => item.status === 'fulfilled')
    .map(item => item.value);
}

function uniq(list) {
  return [...new Set(list.filter(Boolean))];
}

function getHeroSprites(pokemon, timeMode) {
  if (!pokemon?.sprites) {
    return [];
  }

  const sprites = pokemon.sprites;
  const versions = sprites.versions || {};

  if (timeMode === 'classic') {
    return uniq([
      versions?.['generation-v']?.['black-white']?.animated?.front_default,
      versions?.['generation-v']?.['black-white']?.animated?.back_default,
      sprites.front_default,
      sprites.back_default,
      sprites.front_shiny,
      sprites.back_shiny,
      sprites.front_female,
      sprites.back_female,
    ]);
  }

  if (timeMode === 'color') {
    return uniq([
      sprites.other?.home?.front_default,
      sprites.other?.home?.front_shiny,
      sprites.front_default,
      sprites.back_default,
      sprites.front_shiny,
      sprites.back_shiny,
      sprites.front_female,
      sprites.back_female,
    ]);
  }

  return uniq([
    sprites.other?.['official-artwork']?.front_default,
    sprites.other?.['official-artwork']?.front_shiny,
    sprites.other?.home?.front_default,
    sprites.other?.home?.front_shiny,
    sprites.front_default,
    sprites.back_default,
    sprites.front_shiny,
    sprites.back_shiny,
    sprites.front_female,
    sprites.back_female,
  ]);
}

export default function DetailScreen({route, navigation, timeMode, setTimeMode}) {
  const {id} = route.params;

  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeTab, setActiveTab] = useState('Info');

  const [heroSpriteIndex, setHeroSpriteIndex] = useState(0);

  const [evolutionChain, setEvolutionChain] = useState([]);
  const [evolutionLoading, setEvolutionLoading] = useState(false);

  const [moveDetails, setMoveDetails] = useState([]);
  const [abilityDetails, setAbilityDetails] = useState([]);
  const [spriteLab, setSpriteLab] = useState([]);
  const [tcgCards, setTcgCards] = useState([]);

  const [movesLoading, setMovesLoading] = useState(false);
  const [abilitiesLoading, setAbilitiesLoading] = useState(false);
  const [spritesLoading, setSpritesLoading] = useState(false);
  const [tcgLoading, setTcgLoading] = useState(false);

  const [movesError, setMovesError] = useState(false);
  const [abilitiesError, setAbilitiesError] = useState(false);
  const [spritesError, setSpritesError] = useState(false);
  const [tcgError, setTcgError] = useState(false);

  const float = useSharedValue(0);
  const pulse = useSharedValue(1);
  const heroScale = useSharedValue(0.82);
  const heroOpacity = useSharedValue(0);

  const isMegaDetail = pokemon?.name?.includes('-mega');
  const mode = MODE_STYLES[timeMode];

  const loadPokemon = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);
      setPokemon(null);
      setActiveTab('Info');
      setHeroSpriteIndex(0);

      setEvolutionChain([]);
      setMoveDetails([]);
      setAbilityDetails([]);
      setSpriteLab([]);
      setTcgCards([]);

      setMovesError(false);
      setAbilitiesError(false);
      setSpritesError(false);
      setTcgError(false);

      const data = await getFullPokemon(id);
      setPokemon(data);

      setEvolutionLoading(true);
      getEvolutionChainBySpeciesName(data.speciesName)
        .then(setEvolutionChain)
        .catch(() => setEvolutionChain([]))
        .finally(() => setEvolutionLoading(false));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        setLoading(true);
        setLoadError(false);
        setPokemon(null);
        setActiveTab('Info');
        setHeroSpriteIndex(0);

        setEvolutionChain([]);
        setMoveDetails([]);
        setAbilityDetails([]);
        setSpriteLab([]);
        setTcgCards([]);

        setMovesError(false);
        setAbilitiesError(false);
        setSpritesError(false);
        setTcgError(false);

        const data = await getFullPokemon(id);

        if (!mounted) {
          return;
        }

        setPokemon(data);

        setEvolutionLoading(true);
        getEvolutionChainBySpeciesName(data.speciesName)
          .then(chain => {
            if (mounted) {
              setEvolutionChain(chain);
            }
          })
          .catch(() => {
            if (mounted) {
              setEvolutionChain([]);
            }
          })
          .finally(() => {
            if (mounted) {
              setEvolutionLoading(false);
            }
          });
      } catch {
        if (mounted) {
          setLoadError(true);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(() => {
    if (isMegaDetail && timeMode === 'classic') {
      setTimeMode('hd2d');
    }
  }, [isMegaDetail, timeMode, setTimeMode]);

  useEffect(() => {
    setHeroSpriteIndex(0);
  }, [id, timeMode]);

  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-10, {duration: 1200}),
        withTiming(0, {duration: 1200}),
      ),
      -1,
      true,
    );

    pulse.value = withRepeat(
      withSequence(
        withTiming(1.05, {duration: 1100}),
        withTiming(1, {duration: 1100}),
      ),
      -1,
      true,
    );
  }, [float, pulse]);

  useEffect(() => {
    heroOpacity.value = 0;
    heroScale.value = 0.82;

    heroOpacity.value = withTiming(1, {duration: 260});
    heroScale.value = withDelay(70, withSpring(1, {damping: 13, stiffness: 120}));
  }, [id, heroSpriteIndex, heroOpacity, heroScale]);

  const loadMoves = useCallback(async () => {
    if (!pokemon || movesLoading) {
      return;
    }

    try {
      setMovesLoading(true);
      setMovesError(false);

      const details = await loadAllSettled(
        pokemon.moves.slice(0, 16),
        item => getMoveDetail(item.name),
      );

      setMoveDetails(details);

      if (!details.length) {
        setMovesError(true);
      }
    } catch {
      setMovesError(true);
    } finally {
      setMovesLoading(false);
    }
  }, [pokemon, movesLoading]);

  const loadAbilities = useCallback(async () => {
    if (!pokemon || abilitiesLoading) {
      return;
    }

    try {
      setAbilitiesLoading(true);
      setAbilitiesError(false);

      const details = await loadAllSettled(
        pokemon.abilities,
        item => getAbilityDetail(item.name),
      );

      setAbilityDetails(details);

      if (!details.length) {
        setAbilitiesError(true);
      }
    } catch {
      setAbilitiesError(true);
    } finally {
      setAbilitiesLoading(false);
    }
  }, [pokemon, abilitiesLoading]);

  const loadSprites = useCallback(async () => {
    if (!pokemon || spritesLoading) {
      return;
    }

    try {
      setSpritesLoading(true);
      setSpritesError(false);

      const data = await getPokemonSpriteLab(pokemon.name);
      setSpriteLab(data);

      if (!data.length) {
        setSpritesError(true);
      }
    } catch {
      setSpritesError(true);
      setSpriteLab([]);
    } finally {
      setSpritesLoading(false);
    }
  }, [pokemon, spritesLoading]);

  const loadTcg = useCallback(async () => {
    if (!pokemon || tcgLoading) {
      return;
    }

    try {
      setTcgLoading(true);
      setTcgError(false);

      const data = await getPokemonTcgCards(pokemon.speciesName);
      setTcgCards(data);

      if (!data.length) {
        setTcgError(true);
      }
    } catch {
      setTcgError(true);
      setTcgCards([]);
    } finally {
      setTcgLoading(false);
    }
  }, [pokemon, tcgLoading]);

  useEffect(() => {
    if (!pokemon) {
      return;
    }

    if (activeTab === 'Moves' && !moveDetails.length && !movesLoading) {
      loadMoves();
    }

    if (activeTab === 'Abilities' && !abilityDetails.length && !abilitiesLoading) {
      loadAbilities();
    }

    if (activeTab === 'Sprites' && !spriteLab.length && !spritesLoading) {
      loadSprites();
    }

    if (activeTab === 'TCG' && !tcgCards.length && !tcgLoading) {
      loadTcg();
    }
  }, [
    activeTab,
    pokemon,
    moveDetails.length,
    abilityDetails.length,
    spriteLab.length,
    tcgCards.length,
    movesLoading,
    abilitiesLoading,
    spritesLoading,
    tcgLoading,
    loadMoves,
    loadAbilities,
    loadSprites,
    loadTcg,
  ]);

  const artStyle = useAnimatedStyle(() => ({
    opacity: heroOpacity.value,
    transform: [{translateY: float.value}, {scale: heroScale.value}],
  }));

  const auraStyle = useAnimatedStyle(() => ({
    transform: [{scale: pulse.value}],
    opacity: timeMode === 'classic' ? 0.72 : 0.95,
  }));

  const colors = useMemo(() => {
    const primaryType = pokemon?.types?.[0] || 'normal';
    return TYPE_COLORS[primaryType] || TYPE_COLORS.normal;
  }, [pokemon]);

  const primaryType = pokemon?.types?.[0] || 'normal';

  const heroSprites = useMemo(() => {
    if (!pokemon) {
      return [];
    }

    const sprites = getHeroSprites(pokemon, timeMode);
    const fallback = getSpriteByMode(pokemon.id, timeMode);

    return sprites.length ? sprites : [fallback];
  }, [pokemon, timeMode]);

  const artwork = heroSprites[heroSpriteIndex] || heroSprites[0] || null;

  const nextHeroSprite = useCallback(() => {
    setHeroSpriteIndex(current =>
      heroSprites.length ? (current + 1) % heroSprites.length : 0,
    );
  }, [heroSprites.length]);

  const prevHeroSprite = useCallback(() => {
    setHeroSpriteIndex(current =>
      heroSprites.length
        ? (current - 1 + heroSprites.length) % heroSprites.length
        : 0,
    );
  }, [heroSprites.length]);

  const openMega = useCallback(() => {
    if (!pokemon?.hasMegas || !pokemon.megas?.length) {
      return;
    }

    navigation.push('Detail', {
      id: pokemon.megas[0].name,
      name: pokemon.megas[0].name,
    });
  }, [navigation, pokemon]);

  const openPokemon = useCallback(
    pokemonName => {
      navigation.push('Detail', {
        id: pokemonName,
        name: pokemonName,
      });
    },
    [navigation],
  );

  function renderInfoTab() {
    const coreData = [
      {
        icon: DATA_ICONS.height,
        label: 'HEIGHT',
        value: `${decimetersToMeters(pokemon.height)} M`,
      },
      {
        icon: DATA_ICONS.weight,
        label: 'WEIGHT',
        value: `${hectogramsToKg(pokemon.weight)} KG`,
      },
      {icon: DATA_ICONS.exp, label: 'EXP', value: pokemon.baseExperience || 'N/A'},
      {
        icon: DATA_ICONS.generation,
        label: 'GENERATION',
        value: formatName(pokemon.generation),
      },
      {
        icon: DATA_ICONS.habitat,
        label: 'HABITAT',
        value: formatName(pokemon.habitat),
      },
      {icon: DATA_ICONS.capture, label: 'CAPTURE', value: pokemon.captureRate},
      {icon: DATA_ICONS.color, label: 'COLOR', value: formatName(pokemon.color)},
      {
        icon: DATA_ICONS.growth,
        label: 'GROWTH',
        value: formatName(pokemon.growthRate),
      },
    ];

    return (
      <>
        <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
          <SectionTitle>{DATA_ICONS.entry} POKÉDEX ENTRY</SectionTitle>
          <Paragraph>{pokemon.description}</Paragraph>
        </Panel>

        <Panel entering={SlideInDown.duration(550)} mode={timeMode}>
          <SectionTitle>{DATA_ICONS.core} CORE DATA</SectionTitle>

          <InfoGrid>
            {coreData.map((item, index) => (
              <InfoBox
                key={item.label}
                mode={timeMode}
                entering={FadeInDown.delay(index * 45).duration(320)}>
                <InfoIcon>{item.icon}</InfoIcon>
                <InfoLabel>{item.label}</InfoLabel>
                <InfoValue>{item.value}</InfoValue>
              </InfoBox>
            ))}
          </InfoGrid>
        </Panel>
      </>
    );
  }

  function renderStatsTab() {
    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>{DATA_ICONS.core} BASE STATS</SectionTitle>

        {pokemon.stats.map((stat, index) => (
          <StatRow
            key={stat.name}
            entering={FadeInDown.delay(index * 80).duration(380)}>
            <StatTop>
              <StatLeft>
                <StatIcon>{STAT_ICONS[stat.name] || '●'}</StatIcon>
                <StatText>{formatStatName(stat.name)}</StatText>
              </StatLeft>
              <StatText>{stat.value}</StatText>
            </StatTop>

            <AnimatedStatBar value={stat.value} timeMode={timeMode} />
          </StatRow>
        ))}
      </Panel>
    );
  }

  function renderEvolutionTab() {
    return (
      <Panel entering={ZoomIn.duration(450)} mode={timeMode}>
        <SectionTitle>{DATA_ICONS.evolution} EVOLUTION CHAIN</SectionTitle>

        {evolutionLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <EvolutionChain
            chain={evolutionChain}
            currentName={pokemon.speciesName}
            timeMode={timeMode}
            onPressPokemon={openPokemon}
          />
        )}
      </Panel>
    );
  }

  function renderMovesTab() {
    const items = moveDetails.length ? moveDetails : pokemon.moves.slice(0, 16);

    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>{DATA_ICONS.moves} MOVE ANALYZER</SectionTitle>

        {movesLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <InfoGrid>
              {items.map((item, index) => (
                <MoveCard
                  key={`${item.name}-${index}`}
                  mode={timeMode}
                  entering={FadeInDown.delay(index * 35).duration(280)}>
                  <MoveName>⚔️ {formatName(item.name)}</MoveName>

                  {'type' in item ? (
                    <>
                      <MoveMeta>
                        {TYPE_ICONS[item.type] || '●'} {formatName(item.type)} ·{' '}
                        {formatName(item.damageClass)}
                      </MoveMeta>
                      <MoveMeta>
                        POWER: {item.power || '—'} · ACC: {item.accuracy || '—'}
                      </MoveMeta>
                      <MoveMeta>
                        PP: {item.pp || '—'} · PRIORITY: {item.priority}
                      </MoveMeta>
                    </>
                  ) : (
                    <>
                      <MoveMeta>
                        {item.level > 0 ? `LV. ${item.level}` : 'TM / EGG / OTHER'}
                      </MoveMeta>
                      <MoveMeta>{formatName(item.learnedBy)}</MoveMeta>
                    </>
                  )}
                </MoveCard>
              ))}
            </InfoGrid>

            {movesError ? (
              <>
                <Paragraph>Move details could not fully load.</Paragraph>
                <RetryButton mode={timeMode} onPress={loadMoves}>
                  <RetryText>RETRY MOVES</RetryText>
                </RetryButton>
              </>
            ) : null}
          </>
        )}
      </Panel>
    );
  }

  function renderAbilitiesTab() {
    const items = abilityDetails.length ? abilityDetails : pokemon.abilities;

    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>{DATA_ICONS.abilities} ABILITY SCANNER</SectionTitle>

        {abilitiesLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            {items.map((item, index) => (
              <AbilityCard
                key={`${item.name}-${index}`}
                mode={timeMode}
                entering={FadeInDown.delay(index * 70).duration(340)}>
                <AbilityTitle>🧠 {formatName(item.name)}</AbilityTitle>

                {'effect' in item ? (
                  <>
                    <Paragraph>{item.effect}</Paragraph>
                    <Paragraph>GEN: {formatName(item.generation)}</Paragraph>
                  </>
                ) : (
                  <Paragraph>
                    {item.hidden ? 'Hidden ability.' : 'Standard ability.'}
                  </Paragraph>
                )}
              </AbilityCard>
            ))}

            {abilitiesError ? (
              <>
                <Paragraph>Ability details could not fully load.</Paragraph>
                <RetryButton mode={timeMode} onPress={loadAbilities}>
                  <RetryText>RETRY ABILITIES</RetryText>
                </RetryButton>
              </>
            ) : null}
          </>
        )}
      </Panel>
    );
  }

  function renderSpritesTab() {
    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>🖼️ SPRITE LAB</SectionTitle>

        {spritesLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <InfoGrid>
            {spriteLab.map((item, index) => (
              <VisualCard
                key={item.key}
                mode={timeMode}
                entering={FadeInDown.delay(index * 45).duration(300)}
                activeOpacity={0.84}>
                <VisualSprite source={{uri: item.uri}} resizeMode="contain" />
                <VisualName>{item.label}</VisualName>
              </VisualCard>
            ))}
          </InfoGrid>
        )}

        {!spritesLoading && (!spriteLab.length || spritesError) ? (
          <>
            <Paragraph>No sprite variants found.</Paragraph>
            <RetryButton mode={timeMode} onPress={loadSprites}>
              <RetryText>RETRY SPRITES</RetryText>
            </RetryButton>
          </>
        ) : null}
      </Panel>
    );
  }

  function renderTcgTab() {
    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>🃏 TCG CARDS</SectionTitle>

        {tcgLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <InfoGrid>
            {tcgCards.map((card, index) => (
              <TcgCard
                key={card.id}
                entering={FadeInDown.delay(index * 45).duration(300)}>
                <TcgImage source={{uri: card.image}} resizeMode="cover" />
                <TcgText>{card.name}</TcgText>
                <TcgText>{card.rarity}</TcgText>
                <TcgText>{card.set}</TcgText>
              </TcgCard>
            ))}
          </InfoGrid>
        )}

        {!tcgLoading && (!tcgCards.length || tcgError) ? (
          <>
            <Paragraph>No TCG cards found or API unavailable.</Paragraph>
            <RetryButton mode={timeMode} onPress={loadTcg}>
              <RetryText>RETRY TCG</RetryText>
            </RetryButton>
          </>
        ) : null}
      </Panel>
    );
  }

  function renderFormsTab() {
    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>{DATA_ICONS.forms} FORMS / VARIETIES</SectionTitle>

        <InfoGrid>
          {pokemon.varieties.map((item, index) => (
            <VisualCard
              key={item.name}
              mode={timeMode}
              entering={FadeInDown.delay(index * 70).duration(330)}
              onPress={() =>
                navigation.push('Detail', {
                  id: item.name,
                  name: item.name,
                })
              }
              activeOpacity={0.84}>
              <VisualSprite
                source={{uri: item.sprite || getSpriteByMode(item.id, timeMode)}}
                resizeMode="contain"
              />

              <VisualName>
                {formatName(item.name)}
                {item.default ? '\nDEFAULT' : ''}
              </VisualName>

              <TypeMiniRow>
                {(item.types || []).slice(0, 2).map(type => (
                  <TypeMini key={type} type={type}>
                    <TypeMiniText>{TYPE_ICONS[type] || '●'}</TypeMiniText>
                  </TypeMini>
                ))}
              </TypeMiniRow>
            </VisualCard>
          ))}
        </InfoGrid>

        {!pokemon.varieties.length ? (
          <Paragraph>No forms registered for this Pokémon.</Paragraph>
        ) : null}
      </Panel>
    );
  }

  function renderMegasTab() {
    return (
      <Panel entering={SlideInDown.duration(500)} mode={timeMode}>
        <SectionTitle>{DATA_ICONS.megas} MEGA EVOLUTION</SectionTitle>

        {pokemon.hasMegas ? (
          <InfoGrid>
            {pokemon.megas.map((item, index) => (
              <VisualCard
                key={item.name}
                mode={timeMode}
                mega
                entering={FadeInDown.delay(index * 80).duration(340)}
                onPress={() =>
                  navigation.push('Detail', {
                    id: item.name,
                    name: item.name,
                  })
                }
                activeOpacity={0.84}>
                <VisualSprite
                  source={{uri: item.sprite || getSpriteByMode(item.id, timeMode)}}
                  resizeMode="contain"
                />

                <VisualName>💎 {formatName(item.name)}</VisualName>

                <TypeMiniRow>
                  {(item.types || []).slice(0, 2).map(type => (
                    <TypeMini key={type} type={type}>
                      <TypeMiniText>{TYPE_ICONS[type] || '●'}</TypeMiniText>
                    </TypeMini>
                  ))}
                </TypeMiniRow>
              </VisualCard>
            ))}
          </InfoGrid>
        ) : (
          <Paragraph>This Pokémon has no mega evolution registered.</Paragraph>
        )}
      </Panel>
    );
  }

  function renderActiveTab() {
    if (activeTab === 'Stats') return renderStatsTab();
    if (activeTab === 'Evo') return renderEvolutionTab();
    if (activeTab === 'Moves') return renderMovesTab();
    if (activeTab === 'Abilities') return renderAbilitiesTab();
    if (activeTab === 'Sprites') return renderSpritesTab();
    if (activeTab === 'TCG') return renderTcgTab();
    if (activeTab === 'Forms') return renderFormsTab();
    if (activeTab === 'Megas') return renderMegasTab();

    return renderInfoTab();
  }

  if (loading) {
    return (
      <Safe>
        <LinearGradient colors={['#090914', '#12122a']} style={{flex: 1}}>
          <ActivityIndicator size="large" color="#fff" style={{marginTop: 130}} />
        </LinearGradient>
      </Safe>
    );
  }

  if (loadError || !pokemon) {
    return (
      <Safe>
        <LinearGradient colors={['#090914', '#12122a']} style={{flex: 1}}>
          <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
            <BackButton mode={timeMode} onPress={() => navigation.goBack()}>
              <BackText>← BACK</BackText>
            </BackButton>

            <RetryButton mode={timeMode} onPress={loadPokemon}>
              <RetryText>RETRY</RetryText>
            </RetryButton>
          </View>
        </LinearGradient>
      </Safe>
    );
  }

  return (
    <Safe>
      <LinearGradient
        colors={
          timeMode === 'classic'
            ? ['#0f380f', '#306230', '#0f380f']
            : timeMode === 'color'
              ? [colors[0], colors[1], '#25105f']
              : [colors[0], colors[1], mode.background]
        }
        style={{flex: 1}}>
        <AnimatedTypeBackground type={primaryType} timeMode={timeMode} />

        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: mode.overlay,
          }}
        />

        <ScrollView contentContainerStyle={{paddingBottom: 30}}>
          <Header>
            <HeaderRow>
              <BackButton mode={timeMode} onPress={() => navigation.goBack()}>
                <BackText>← BACK</BackText>
              </BackButton>

              <ModeSelector
                timeMode={timeMode}
                setTimeMode={setTimeMode}
                disabledClassic={isMegaDetail}
              />
            </HeaderRow>
          </Header>

          <Center>
            <Number>#{padId(pokemon.id)}</Number>
            <Name>{formatName(pokemon.name)}</Name>
            <Genus>{pokemon.genus}</Genus>

            <Diorama mode={timeMode}>
              <Aura mode={timeMode} style={auraStyle} />

              {artwork ? (
                <PokemonArt
                  mode={timeMode}
                  entering={FadeIn.duration(450)}
                  source={{uri: artwork}}
                  resizeMode="contain"
                  style={artStyle}
                  onError={nextHeroSprite}
                />
              ) : null}

              <Pedestal mode={timeMode} entering={SlideInDown.duration(500)} />
              {timeMode !== 'classic' ? <PedestalShadow /> : null}

              {heroSprites.length > 1 ? (
                <SpriteControls>
                  <SpriteButton mode={timeMode} onPress={prevHeroSprite}>
                    <SpriteButtonText>‹</SpriteButtonText>
                  </SpriteButton>

                  <SpriteCounter>
                    VIEW {heroSpriteIndex + 1}/{heroSprites.length}
                  </SpriteCounter>

                  <SpriteButton mode={timeMode} onPress={nextHeroSprite}>
                    <SpriteButtonText>›</SpriteButtonText>
                  </SpriteButton>
                </SpriteControls>
              ) : null}
            </Diorama>

            <TypeRow>
              {pokemon.types.map(type => (
                <TypeBadge key={type} type={type} compact={false} />
              ))}
            </TypeRow>
          </Center>

          <ActionRow>
            <ActionButton
              mode={timeMode}
              disabled={!pokemon.hasMegas}
              onPress={openMega}
              activeOpacity={0.82}>
              <ActionText>
                {pokemon.hasMegas
                  ? '◇ OPEN MEGA EVOLUTION'
                  : '◇ NO MEGA EVOLUTION'}
              </ActionText>
            </ActionButton>
          </ActionRow>

          <TabScroll
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{paddingRight: 14}}>
            <TabContent>
              {TABS.map(tab => {
                const disabled = tab === 'Megas' && !pokemon.hasMegas;

                return (
                  <TabButton
                    key={tab}
                    mode={timeMode}
                    active={activeTab === tab}
                    disabled={disabled}
                    onPress={() => {
                      if (!disabled) {
                        setActiveTab(tab);
                      }
                    }}
                    activeOpacity={0.82}>
                    <TabText>{tab.toUpperCase()}</TabText>
                  </TabButton>
                );
              })}
            </TabContent>
          </TabScroll>

          {renderActiveTab()}
        </ScrollView>
      </LinearGradient>
    </Safe>
  );
}