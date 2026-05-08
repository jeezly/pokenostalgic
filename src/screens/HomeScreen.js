import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, SectionList, View} from 'react-native';
import styled from 'styled-components/native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import {
  attachTypesToList,
  getGenerationSections,
  getMegaPokemon,
  getPokemonByType,
  getPokemonTypeIndex,
} from '../api/pokeApi';
import PokemonCard from '../components/PokemonCard';
import TimeMachineSwitch from '../components/TimeMachineSwitch';
import AppHeader from '../components/AppHeader';
import FilterDrawer from '../components/FilterDrawer';
import {MODE_STYLES} from '../constants/theme';
import {chunkRows, sortPokemon} from '../utils/pokemon';

const AnimatedSectionList = Animated.createAnimatedComponent(SectionList);

const Safe = styled.SafeAreaView`
  flex: 1;
  background-color: #090914;
`;

const SectionHeader = styled.View`
  margin: 18px 14px 12px;
  padding: 10px 12px;
  border-left-width: 4px;
  border-left-color: ${({mode}) => MODE_STYLES[mode]?.border || '#fff'};
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '12px')};
  background-color: rgba(255, 255, 255, 0.09);
`;

const SectionTitle = styled.Text`
  color: white;
  font-size: 8px;
  line-height: 16px;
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

const LoadingText = styled.Text`
  margin-top: 12px;
  text-align: center;
  color: white;
  font-size: 8px;
  font-family: PressStart2P-Regular;
`;

const SmallStatus = styled.Text`
  margin-top: 8px;
  text-align: center;
  color: rgba(255, 255, 255, 0.58);
  font-size: 6px;
  line-height: 13px;
  font-family: PressStart2P-Regular;
`;

const EmptyWrap = styled.View`
  padding: 50px 24px;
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

const ErrorButton = styled.TouchableOpacity`
  margin-top: 18px;
  padding: 12px 16px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.32);
  background-color: rgba(255, 255, 255, 0.1);
`;

const ErrorButtonText = styled.Text`
  color: white;
  font-size: 7px;
  font-family: PressStart2P-Regular;
`;

export default function HomeScreen({navigation, timeMode, setTimeMode}) {
  const [sections, setSections] = useState([]);
  const [megaList, setMegaList] = useState([]);
  const [typeIndex, setTypeIndex] = useState(null);

  const [query, setQuery] = useState('');
  const [selectedGenerations, setSelectedGenerations] = useState([]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState('id-asc');
  const [typeIds, setTypeIds] = useState(null);
  const [megasOnly, setMegasOnly] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [typesLoading, setTypesLoading] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const scrollY = useSharedValue(0);
  const mode = MODE_STYLES[timeMode];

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

  const loadHome = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);

      const [generationData, megaData] = await Promise.all([
        getGenerationSections(),
        getMegaPokemon(),
      ]);

      setSections(generationData);
      setMegaList(megaData);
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

        const [generationData, megaData] = await Promise.all([
          getGenerationSections(),
          getMegaPokemon(),
        ]);

        if (!mountedRef.current) {
          return;
        }

        setSections(generationData);
        setMegaList(megaData);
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

  const handleToggleGeneration = useCallback(id => {
    if (id === 'all') {
      setSelectedGenerations([]);
      return;
    }

    setSelectedGenerations(current => {
      if (current.includes(id)) {
        return current.filter(item => item !== id);
      }

      return [...current, id];
    });
  }, []);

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
    setSelectedGenerations([]);
    setSelectedTypes([]);
    setSelectedOrder('id-asc');
    setTypeIds(null);
    setMegasOnly(false);
    setQuery('');
    setSearchOpen(false);
  }, []);

  const sectionsWithTypes = useMemo(() => {
    if (!typeIndex) {
      return sections;
    }

    return sections.map(section => {
      const rawData = attachTypesToList(section.rawData, typeIndex);

      return {
        ...section,
        rawData,
        data: chunkRows(rawData, 3),
      };
    });
  }, [sections, typeIndex]);

  const megaListWithTypes = useMemo(() => {
    if (!typeIndex) {
      return megaList;
    }

    return attachTypesToList(megaList, typeIndex);
  }, [megaList, typeIndex]);

  const filteredSections = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();

    if (megasOnly) {
      const filteredMegas = sortPokemon(
        megaListWithTypes.filter(item => {
          const matchesQuery =
            !cleanQuery ||
            item.name.toLowerCase().includes(cleanQuery) ||
            String(item.id).includes(cleanQuery);

          const matchesType = !typeIds || typeIds.has(item.id);

          return matchesQuery && matchesType;
        }),
        selectedOrder,
      );

      return filteredMegas.length
        ? [
            {
              id: 'megas',
              title: 'MEGA MODE · SPECIAL FORMS',
              rawData: filteredMegas,
              data: chunkRows(filteredMegas, 3),
            },
          ]
        : [];
    }

    return sectionsWithTypes
      .filter(section => {
        if (!selectedGenerations.length) {
          return true;
        }

        return selectedGenerations.includes(section.id);
      })
      .map(section => {
        const filtered = section.rawData.filter(item => {
          const matchesQuery =
            !cleanQuery ||
            item.name.toLowerCase().includes(cleanQuery) ||
            String(item.id).includes(cleanQuery);

          const matchesType = !typeIds || typeIds.has(item.id);

          return matchesQuery && matchesType;
        });

        const sorted = sortPokemon(filtered, selectedOrder);

        return {
          ...section,
          data: chunkRows(sorted, 3),
        };
      })
      .filter(section => section.data.length > 0);
  }, [
    sectionsWithTypes,
    megaListWithTypes,
    query,
    typeIds,
    selectedGenerations,
    selectedOrder,
    megasOnly,
  ]);

  return (
    <Safe>
      <LinearGradient
        colors={
          timeMode === 'classic'
            ? ['#0f380f', '#306230', '#0f380f']
            : timeMode === 'color'
              ? ['#25105f', '#123c8c', '#090914']
              : [mode.background, mode.background2, '#090914']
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
          onMegasPress={() => navigation.navigate('Megas')}
        />

        <TimeMachineSwitch value={timeMode} onChange={setTimeMode} />

        {loading ? (
          <>
            <ActivityIndicator size="large" color="#fff" style={{marginTop: 70}} />
            <LoadingText>LOADING ARCHIVE...</LoadingText>
          </>
        ) : loadError ? (
          <EmptyWrap>
            <EmptyTitle>NETWORK ERROR</EmptyTitle>
            <EmptyText>
              Could not load the Pokédex archive. Check connection and retry.
            </EmptyText>

            <ErrorButton mode={timeMode} onPress={loadHome} activeOpacity={0.82}>
              <ErrorButtonText>RETRY</ErrorButtonText>
            </ErrorButton>
          </EmptyWrap>
        ) : (
          <>
            {typesLoading && !typeIndex ? (
              <SmallStatus>SYNCING TYPE ICONS...</SmallStatus>
            ) : null}

            <AnimatedSectionList
              sections={filteredSections}
              keyExtractor={(item, index) =>
                item.map(p => `${p.id}-${p.name}`).join('-') + `-${index}`
              }
              onScroll={scrollHandler}
              scrollEventThrottle={16}
              stickySectionHeadersEnabled={false}
              initialNumToRender={9}
              maxToRenderPerBatch={6}
              updateCellsBatchingPeriod={70}
              windowSize={5}
              removeClippedSubviews
              contentContainerStyle={{paddingBottom: 30}}
              ListEmptyComponent={
                <EmptyWrap>
                  <EmptyTitle>NO DATA FOUND</EmptyTitle>
                  <EmptyText>
                    Try another region, type, order or search term.
                  </EmptyText>
                </EmptyWrap>
              }
              renderSectionHeader={({section}) => (
                <SectionHeader mode={timeMode}>
                  <SectionTitle>{section.title}</SectionTitle>
                </SectionHeader>
              )}
              renderItem={({item, index}) => (
                <Row>
                  {item.map(pokemon => (
                    <PokemonCard
                      key={`${pokemon.id}-${pokemon.name}`}
                      pokemon={pokemon}
                      index={index}
                      scrollY={scrollY}
                      timeMode={timeMode}
                      mega={pokemon.name.includes('-mega')}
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
          </>
        )}

        <FilterDrawer
          visible={filterOpen}
          timeMode={timeMode}
          selectedGenerations={selectedGenerations}
          selectedTypes={selectedTypes}
          selectedOrder={selectedOrder}
          megasOnly={megasOnly}
          loading={filterLoading || typesLoading}
          onClose={() => setFilterOpen(false)}
          onToggleGeneration={handleToggleGeneration}
          onToggleType={handleToggleType}
          onOrderChange={setSelectedOrder}
          onToggleMegasOnly={() => setMegasOnly(value => !value)}
          onClear={handleClearFilters}
        />
      </LinearGradient>
    </Safe>
  );
}