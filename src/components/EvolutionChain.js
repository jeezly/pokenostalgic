import React from 'react';
import {ScrollView} from 'react-native';
import styled from 'styled-components/native';
import Animated, {FadeInRight} from 'react-native-reanimated';
import {MODE_STYLES} from '../constants/theme';
import {formatName, getSpriteByMode, padId} from '../utils/pokemon';

const Wrap = styled.View`
  margin-top: 6px;
`;

const ChainContent = styled.View`
  flex-direction: row;
  align-items: center;
  padding-bottom: 4px;
`;

const EvoCard = styled(Animated.createAnimatedComponent(styled.TouchableOpacity``))`
  width: 126px;
  min-height: 156px;
  margin-right: 8px;
  padding: 10px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.22)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.07)'};
  overflow: hidden;
`;

const Glow = styled.View`
  position: absolute;
  top: -42px;
  right: -42px;
  width: 110px;
  height: 110px;
  border-radius: 55px;
  background-color: ${({mode}) =>
    MODE_STYLES[mode]?.glow || 'rgba(255,255,255,0.12)'};
`;

const Number = styled.Text`
  color: rgba(255, 255, 255, 0.56);
  font-size: 6px;
  font-family: PressStart2P-Regular;
`;

const Sprite = styled.Image`
  width: ${({mode}) => (mode === 'classic' ? '72px' : '90px')};
  height: ${({mode}) => (mode === 'classic' ? '72px' : '90px')};
  align-self: center;
  margin-top: 8px;
`;

const Name = styled.Text`
  margin-top: 8px;
  color: white;
  font-size: 7px;
  line-height: 14px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const Current = styled.Text`
  margin-top: 7px;
  color: ${({mode}) => MODE_STYLES[mode]?.text || '#fff'};
  font-size: 5px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const Arrow = styled.Text`
  margin-right: 8px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 18px;
  font-family: PressStart2P-Regular;
`;

const EmptyText = styled.Text`
  color: rgba(255, 255, 255, 0.74);
  font-size: 8px;
  line-height: 18px;
  font-family: PressStart2P-Regular;
`;

export default function EvolutionChain({
  chain = [],
  currentName,
  timeMode,
  onPressPokemon,
}) {
  if (!chain.length) {
    return <EmptyText>No evolution chain data found.</EmptyText>;
  }

  return (
    <Wrap>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <ChainContent>
          {chain.map((item, index) => {
            const active = item.name === currentName;

            return (
              <React.Fragment key={`${item.id}-${item.name}`}>
                <EvoCard
                  mode={timeMode}
                  active={active}
                  entering={FadeInRight.delay(index * 90).duration(380)}
                  onPress={() => onPressPokemon(item.name)}
                  activeOpacity={0.84}>
                  <Glow mode={timeMode} />

                  <Number>#{padId(item.id)}</Number>

                  <Sprite
                    mode={timeMode}
                    source={{uri: getSpriteByMode(item.id, timeMode)}}
                    resizeMode="contain"
                  />

                  <Name numberOfLines={2}>{formatName(item.name)}</Name>

                  {active ? <Current mode={timeMode}>CURRENT</Current> : null}
                </EvoCard>

                {index < chain.length - 1 ? <Arrow>›</Arrow> : null}
              </React.Fragment>
            );
          })}
        </ChainContent>
      </ScrollView>
    </Wrap>
  );
}