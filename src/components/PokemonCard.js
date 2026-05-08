import React, {useEffect, useMemo, useState} from 'react';
import {Pressable} from 'react-native';
import styled from 'styled-components/native';
import Animated, {
  FadeInDown,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import {
  formatName,
  getAnimatedSprite,
  getHomeSprite,
  getOfficialArtwork,
  getSpriteByMode,
  padId,
} from '../utils/pokemon';
import {MODE_STYLES, TYPE_ICONS, TYPE_SOLID} from '../constants/theme';

const CardPress = styled(Pressable)`
  width: 31.5%;
  margin-bottom: 12px;
`;

const Card = styled(Animated.View)`
  min-height: ${({mode}) => (mode === 'classic' ? '140px' : '158px')};
  padding: ${({mode}) => (mode === 'classic' ? '8px' : '9px')};
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '16px')};
  border-width: ${({mode}) => (mode === 'classic' ? '2px' : '1px')};
  border-color: ${({mode}) =>
    mode === 'classic'
      ? '#9bbc0f'
      : 'rgba(255, 255, 255, 0.28)'};
  background-color: ${({mode}) =>
    MODE_STYLES[mode]?.card || 'rgba(255,255,255,0.12)'};
  overflow: hidden;
`;

const Glow = styled.View`
  position: absolute;
  top: -42px;
  right: -42px;
  width: 124px;
  height: 124px;
  border-radius: 62px;
  background-color: ${({mode, mega}) =>
    mega
      ? 'rgba(255,80,180,0.3)'
      : MODE_STYLES[mode]?.glow || 'rgba(255,255,255,0.12)'};
`;

const TopRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
`;

const Number = styled.Text`
  color: ${({mode}) =>
    mode === 'classic' ? '#d8ff8f' : 'rgba(255,255,255,0.58)'};
  font-size: 6px;
  font-family: PressStart2P-Regular;
`;

const TypeRow = styled.View`
  flex-direction: row;
  gap: 4px;
`;

const TypeDot = styled.View`
  width: 23px;
  height: 23px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '999px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.38);
  background-color: ${({type}) => TYPE_SOLID[type] || 'rgba(255,255,255,0.12)'};
`;

const TypeText = styled.Text`
  color: white;
  font-size: 10px;
  line-height: 18px;
`;

const Name = styled.Text`
  margin-top: 7px;
  color: white;
  font-size: ${({mode}) => (mode === 'classic' ? '6px' : '7px')};
  line-height: 14px;
  font-family: PressStart2P-Regular;
`;

const SpriteWrap = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
`;

const Sprite = styled(Animated.Image)`
  width: ${({mode}) => (mode === 'classic' ? '70px' : '92px')};
  height: ${({mode}) => (mode === 'classic' ? '70px' : '92px')};
  margin-top: 3px;
`;

const BottomLine = styled.View`
  margin-top: 5px;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

const MiniText = styled.Text`
  color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : 'rgba(255,255,255,0.54)'};
  font-size: 5px;
  font-family: PressStart2P-Regular;
`;

const Ball = styled.View`
  width: 18px;
  height: 18px;
  border-radius: 9px;
  overflow: hidden;
  border-width: 2px;
  border-color: ${({mega}) => (mega ? '#ffd6ff' : '#ffffff')};
  background-color: white;
`;

const BallTop = styled.View`
  flex: 1;
  background-color: ${({mega}) => (mega ? '#b83dff' : '#ff3d3d')};
`;

const BallMiddle = styled.View`
  height: 2px;
  background-color: #111;
`;

const BallBottom = styled.View`
  flex: 1;
  background-color: ${({mega}) => (mega ? '#2d0b4e' : '#ffffff')};
`;

function PokemonCard({
  pokemon,
  index,
  scrollY,
  onPress,
  timeMode,
  mega = false,
}) {
  const pressScale = useSharedValue(1);
  const safeId = pokemon?.id || 0;

  const fallbackSprites = useMemo(() => {
    const list = [
      pokemon?.sprite,
      getSpriteByMode(safeId, timeMode),
      getOfficialArtwork(safeId),
      getHomeSprite(safeId),
      getAnimatedSprite(safeId),
    ].filter(Boolean);

    return [...new Set(list)];
  }, [pokemon?.sprite, safeId, timeMode]);

  const [spriteIndex, setSpriteIndex] = useState(0);

  useEffect(() => {
    setSpriteIndex(0);
  }, [pokemon?.name, safeId, timeMode]);

  const cardStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [index * 80 - 240, index * 80, index * 80 + 280],
      [6, 0, -6],
      'clamp',
    );

    return {
      transform: [{translateY}, {scale: pressScale.value}],
    };
  });

  const spriteStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [index * 80 - 240, index * 80, index * 80 + 280],
      [-4, 0, 5],
      'clamp',
    );

    const scale = timeMode === 'hd2d' ? 1.08 : 1;

    return {
      transform: [{translateY}, {scale}],
    };
  });

  const types = pokemon?.types?.length ? pokemon.types.slice(0, 3) : ['loading'];
  const sprite = fallbackSprites[spriteIndex];

  return (
    <CardPress
      onPressIn={() => {
        pressScale.value = withSpring(0.96);
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1);
      }}
      onPress={onPress}>
      <Card
        mode={timeMode}
        entering={FadeInDown.delay(Math.min(index * 20, 220)).duration(360)}
        style={cardStyle}>
        <Glow mode={timeMode} mega={mega} />

        <TopRow>
          <Number mode={timeMode}>#{padId(safeId)}</Number>

          <TypeRow>
            {types.map(type => (
              <TypeDot key={type} type={type} mode={timeMode}>
                <TypeText>{TYPE_ICONS[type] || '◌'}</TypeText>
              </TypeDot>
            ))}
          </TypeRow>
        </TopRow>

        <Name mode={timeMode} numberOfLines={2}>
          {formatName(pokemon?.name || 'unknown')}
        </Name>

        <SpriteWrap>
          {sprite ? (
            <Sprite
              mode={timeMode}
              source={{uri: sprite}}
              resizeMode="contain"
              style={spriteStyle}
              onError={() => {
                setSpriteIndex(value =>
                  value < fallbackSprites.length - 1 ? value + 1 : value,
                );
              }}
            />
          ) : null}
        </SpriteWrap>

        <BottomLine>
          <MiniText mode={timeMode}>{mega ? 'MEGA' : 'JPDEX'}</MiniText>

          <Ball mega={mega}>
            <BallTop mega={mega} />
            <BallMiddle />
            <BallBottom mega={mega} />
          </Ball>
        </BottomLine>
      </Card>
    </CardPress>
  );
}

export default React.memo(PokemonCard);