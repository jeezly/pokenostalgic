import React, {useEffect} from 'react';
import styled from 'styled-components/native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {TYPE_COLORS} from '../constants/theme';

const Wrap = styled.View`
  position: absolute;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  overflow: hidden;
`;

const Orb = styled(Animated.View)`
  position: absolute;
  width: ${({size}) => size}px;
  height: ${({size}) => size}px;
  border-radius: ${({size}) => size / 2}px;
  background-color: ${({color}) => color};
  opacity: 0.2;
`;

const Line = styled(Animated.View)`
  position: absolute;
  height: 2px;
  width: 160px;
  border-radius: 999px;
  background-color: ${({color}) => color};
  opacity: 0.28;
`;

const Pixel = styled(Animated.View)`
  position: absolute;
  width: 8px;
  height: 8px;
  background-color: ${({color}) => color};
  opacity: 0.18;
`;

function getTypeEffect(type) {
  if (type === 'fire') {
    return 'pulse';
  }

  if (type === 'water' || type === 'ice') {
    return 'waves';
  }

  if (type === 'electric') {
    return 'electric';
  }

  if (type === 'grass' || type === 'bug') {
    return 'float';
  }

  if (type === 'ghost' || type === 'dark' || type === 'psychic') {
    return 'mist';
  }

  return 'default';
}

export default function AnimatedTypeBackground({type = 'normal', timeMode = 'hd2d'}) {
  const colors = TYPE_COLORS[type] || TYPE_COLORS.normal;
  const effect = getTypeEffect(type);

  const move = useSharedValue(0);
  const pulse = useSharedValue(1);
  const flash = useSharedValue(0.18);

  useEffect(() => {
    move.value = withRepeat(
      withSequence(
        withTiming(1, {duration: 2400}),
        withTiming(0, {duration: 2400}),
      ),
      -1,
      true,
    );

    pulse.value = withRepeat(
      withSequence(
        withTiming(1.16, {duration: 1200}),
        withTiming(1, {duration: 1200}),
      ),
      -1,
      true,
    );

    flash.value = withRepeat(
      withSequence(
        withTiming(0.42, {duration: 180}),
        withTiming(0.12, {duration: 900}),
        withTiming(0.32, {duration: 120}),
        withTiming(0.16, {duration: 700}),
      ),
      -1,
      true,
    );
  }, [move, pulse, flash]);

  const orbOneStyle = useAnimatedStyle(() => ({
    transform: [
      {translateX: effect === 'waves' ? move.value * 22 : move.value * 10},
      {translateY: effect === 'float' ? move.value * -28 : move.value * 14},
      {scale: effect === 'pulse' ? pulse.value : 1},
    ],
    opacity: effect === 'electric' ? flash.value : timeMode === 'classic' ? 0.1 : 0.2,
  }));

  const orbTwoStyle = useAnimatedStyle(() => ({
    transform: [
      {translateX: move.value * -18},
      {translateY: move.value * 24},
      {scale: effect === 'mist' ? pulse.value : 1},
    ],
    opacity: effect === 'mist' ? 0.14 : 0.18,
  }));

  const lineStyle = useAnimatedStyle(() => ({
    transform: [
      {translateX: effect === 'electric' ? move.value * 60 : move.value * 24},
      {rotate: effect === 'electric' ? '-12deg' : '0deg'},
    ],
    opacity: effect === 'electric' ? flash.value : 0.2,
  }));

  const pixelStyle = useAnimatedStyle(() => ({
    transform: [
      {translateY: move.value * -32},
      {scale: effect === 'classic' ? 1 : pulse.value},
    ],
    opacity: timeMode === 'classic' ? 0.18 : 0.1,
  }));

  return (
    <Wrap pointerEvents="none">
      <Orb
        size={260}
        color={colors[0]}
        style={[
          {
            top: 80,
            right: -90,
          },
          orbOneStyle,
        ]}
      />

      <Orb
        size={210}
        color={colors[1]}
        style={[
          {
            bottom: 110,
            left: -70,
          },
          orbTwoStyle,
        ]}
      />

      <Line
        color={colors[0]}
        style={[
          {
            top: 170,
            left: -30,
          },
          lineStyle,
        ]}
      />

      <Line
        color={colors[1]}
        style={[
          {
            bottom: 220,
            right: -40,
          },
          lineStyle,
        ]}
      />

      {timeMode === 'classic' ? (
        <>
          <Pixel color={colors[0]} style={[{top: 120, left: 42}, pixelStyle]} />
          <Pixel color={colors[0]} style={[{top: 220, right: 52}, pixelStyle]} />
          <Pixel color={colors[1]} style={[{bottom: 180, left: 72}, pixelStyle]} />
          <Pixel color={colors[1]} style={[{bottom: 92, right: 82}, pixelStyle]} />
        </>
      ) : null}
    </Wrap>
  );
}