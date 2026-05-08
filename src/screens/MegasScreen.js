import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, FlatList, View} from 'react-native';
import styled from 'styled-components/native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import {
  attachTypesToList,
  getMegaPokemon,
  getPokemonByType,
  getPokemonTypeIndex,
} from '../api/pokeApi';
import {MODE_STYLES} from '../constants/theme';
import {sortPokemon} from '../utils/pokemon';
import AppHeader from '../components/AppHeader';
import TimeMachineSwitch from '../components/TimeMachineSwitch';
import PokemonCard from '../components/PokemonCard';
import FilterDrawer from '../components/FilterDrawer';

const Safe = styled.SafeAreaView`
  flex: 1;
  background-color: #090914;
`;

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

const LoadingText = styled.Text`
  margin-top: 12px;
  text-align: center;
  color: white;
  font-size: 8px;
  font-family: PressStart2P-Regular;
`;

const EmptyWrap = styled.View`
  padding: 60px 24px;
  align-items: center;
`;

const EmptyTitle = styled.Text`
  color: white;
  font-size: 11px;
  line-height: 20px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const EmptyText = styled.Text`
  margin-top: 12px;
  color: rgba(255, 255, 255, 0.62);
  font-size: 8px;
  line-height: 17px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const RetryButton = styled.TouchableOpacity`
  margin-top: 18px;
  padding: 12px 16px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.32);
  background-color: rgba(255, 80, 180, 0.18);
`;

const RetryText = styled.Text`
  color: white;
  font-size: 7px;
  font-family: PressStart2P-Regular;
`;

const SectionHeader = styled.View`
  margin: 18px 14px 12px;
  padding: 12px 12px;
  border-left-width: 4px;
  border-left-color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : '#ff8cff'};
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  background-color: rgba(255, 80, 180, 0.18);
`;

const SectionTitle = styled.Text`
  color: white;
  font-size: 6px;
  line-height: 13px;
  font-family: PressStart2P-Regular;
`;

const Row = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding-horizontal: 14px;
`;

const EmptyCell = styled.View`
  width: 31.5%;
`;

function chunkRows(list, size = 3) {
  const rows = [];

  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size));
  }

  return rows;
}

export default function MegasScreen({navigation, timeMode, setTimeMode}) {
  const [megas, setMegas] = useState([]);
  const [typeIndex, setTypeIndex] = useState(null);

  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('name-asc');
  const [typeIds, setTypeIds] = useState(null);

  const [loading, setLoading] = useState(true);
  const [typesLoading, setTypesLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const scrollY = useSharedValue(0);
  const mode = MODE_STYLES[timeMode];

  useEffect(() => {
    if (timeMode === 'classic') {
      setTimeMode('hd2d');
    }
  }, [timeMode, setTimeMode]);

  const scrollHandler = useAnimatedScrollHandler(event => {
    scrollY.value = event.contentOffset.y;
  });

  const loadTypes = useCallback(async (mountedRef = null) => {
    const isAlive = () => !mountedRef || mountedRef.current;

    try {
      if (isAlive()) {
        setTypesLoading(true);
      }

      const index = await getPokemonTypeIndex();

      if (isAlive()) {
        setTypeIndex(index);
      }
    } finally {
      if (isAlive()) {
        setTypesLoading(false);
      }
    }
  }, []);

  const loadMegas = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const data = await getMegaPokemon();
      setMegas(data);
      setLoading(false);

      loadTypes();
    } catch {
      setLoadError(true);
      setLoading(false);
    }
  }, [loadTypes]);

  useEffect(() => {
    const mountedRef = {current: true};

    async function init() {
      try {
        setLoading(true);
        setLoadError(false);

        const data = await getMegaPokemon();

        if (!mountedRef.current) {
          return;
        }

        setMegas(data);
        setLoading(false);

        loadTypes(mountedRef);
      } catch {
        if (mountedRef.current) {
          setLoadError(true);
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      mountedRef.current = false;
    };
  }, [loadTypes]);

  useEffect(() => {
    let alive = true;

    async function syncTypeIds() {
      if (!selectedTypes.length) {
        setTypeIds(null);
        return;
      }

      try {
        setFilterLoading(true);

        const combined = new Set();
        const missingTypes = [];

        selectedTypes.forEach(type => {
          const ids = typeIndex?.idsByType?.[type];

          if (ids?.length) {
            ids.forEach(id => combined.add(id));
          } else {
            missingTypes.push(type);
          }
        });

        if (missingTypes.length) {
          const results = await Promise.allSettled(
            missingTypes.map(type => getPokemonByType(type)),
          );

          results.forEach(result => {
            if (result.status === 'fulfilled') {
              result.value.forEach(item => combined.add(item.id));
            }
          });
        }

        if (alive) {
          setTypeIds(combined);
        }
      } finally {
        if (alive) {
          setFilterLoading(false);
        }
      }
    }

    syncTypeIds();

    return () => {
      alive = false;
    };
  }, [selectedTypes, typeIndex]);

  const handleToggleType = useCallback(type => {
    if (type === 'all') {
      setSelectedTypes([]);
      setTypeIds(null);
      return;
    }

    setSelectedTypes(current => {
      if (current.includes(type)) {
        return current.filter(item => item !== type);
      }

      return [...current, type];
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedTypes([]);
    setSelectedOrder('name-asc');
    setTypeIds(null);
    setQuery('');
    setSearchOpen(false);
  }, []);

  const megasWithTypes = useMemo(() => {
    if (!typeIndex) {
      return megas;
    }

    return attachTypesToList(megas, typeIndex);
  }, [megas, typeIndex]);

  const rows = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();

    const filtered = sortPokemon(
      megasWithTypes.filter(item => {
        const matchesQuery =
          !cleanQuery ||
          item.name.toLowerCase().includes(cleanQuery) ||
          String(item.id).includes(cleanQuery);

        const matchesType = !typeIds || typeIds.has(item.id);

        return matchesQuery && matchesType;
      }),
      selectedOrder,
    );

    return chunkRows(filtered, 3);
  }, [megasWithTypes, query, selectedOrder, typeIds]);

  return (
    <Safe>
      <LinearGradient
        colors={
          timeMode === 'classic'
            ? ['#2d0b4e', '#150b2d', '#090914']
            : timeMode === 'color'
              ? ['#4b105f', '#25105f', '#090914']
              : ['#2d0b4e', '#150b2d', mode.background]
        }
        style={{flex: 1}}>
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

        <AppHeader
          timeMode={timeMode}
          query={query}
          onQueryChange={setQuery}
          searchOpen={searchOpen}
          onToggleSearch={() => setSearchOpen(value => !value)}
          onOpenFilters={() => setFilterOpen(true)}
          onMegasPress={() => navigation.navigate('Home')}
          megaActive
        />

        <TimeMachineSwitch
          value={timeMode}
          onChange={setTimeMode}
          disabledModes={['classic']}
        />

        <SectionHeader mode={timeMode}>
          <SectionTitle numberOfLines={1}>
            MEGA MODE · SPECIAL EVOLUTIONS
          </SectionTitle>
        </SectionHeader>

        {loading ? (
          <>
            <ActivityIndicator color="#fff" size="large" style={{marginTop: 70}} />
            <LoadingText>LOADING MEGA DATA...</LoadingText>
          </>
        ) : loadError ? (
          <EmptyWrap>
            <EmptyTitle>MEGA DATA ERROR</EmptyTitle>
            <EmptyText>Could not load mega forms. Try again.</EmptyText>

            <RetryButton mode={timeMode} onPress={loadMegas} activeOpacity={0.82}>
              <RetryText>RETRY</RetryText>
            </RetryButton>
          </EmptyWrap>
        ) : (
          <AnimatedFlatList
            data={rows}
            keyExtractor={(item, index) =>
              item.map(p => `${p.id}-${p.name}`).join('-') + `-${index}`
            }
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            initialNumToRender={9}
            maxToRenderPerBatch={6}
            updateCellsBatchingPeriod={70}
            windowSize={5}
            removeClippedSubviews
            contentContainerStyle={{paddingBottom: 28}}
            ListEmptyComponent={
              <EmptyWrap>
                <EmptyTitle>NO MEGAS FOUND</EmptyTitle>
                <EmptyText>Try another search term or type filter.</EmptyText>
              </EmptyWrap>
            }
            renderItem={({item, index}) => (
              <Row>
                {item.map(pokemon => (
                  <PokemonCard
                    key={`${pokemon.id}-${pokemon.name}`}
                    pokemon={pokemon}
                    index={index}
                    scrollY={scrollY}
                    timeMode={timeMode}
                    mega
                    onPress={() =>
                      navigation.navigate('Detail', {
                        id: pokemon.name,
                        name: pokemon.name,
                      })
                    }
                  />
                ))}

                {item.length < 3
                  ? Array.from({length: 3 - item.length}).map((_, emptyIndex) => (
                      <EmptyCell key={`empty-${emptyIndex}`} />
                    ))
                  : null}
              </Row>
            )}
          />
        )}

        <FilterDrawer
          visible={filterOpen}
          timeMode={timeMode}
          selectedGenerations={[]}
          selectedTypes={selectedTypes}
          selectedOrder={selectedOrder}
          megasOnly
          loading={filterLoading || typesLoading}
          hideGenerations
          hideMegasToggle
          onClose={() => setFilterOpen(false)}
          onToggleGeneration={() => {}}
          onToggleType={handleToggleType}
          onOrderChange={setSelectedOrder}
          onToggleMegasOnly={() => {}}
          onClear={handleClearFilters}
        />
      </LinearGradient>
    </Safe>
  );
}