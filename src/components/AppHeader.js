import React from 'react';
import {TextInput} from 'react-native';
import styled from 'styled-components/native';
import {MODE_STYLES} from '../constants/theme';

const Wrap = styled.View`
  padding: 12px 14px 0;
`;

const TopRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

const LeftGroup = styled.View`
  width: 58px;
  flex-direction: row;
  align-items: center;
`;

const RightGroup = styled.View`
  width: 138px;
  flex-direction: row;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
`;

const TitleBox = styled.View`
  flex: 1;
  align-items: center;
  justify-content: center;
  padding-horizontal: 4px;
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: center;
`;

const TitleText = styled.Text`
  color: white;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const TitleBall = styled.View`
  width: ${({mode}) => (mode === 'classic' ? '15px' : '17px')};
  height: ${({mode}) => (mode === 'classic' ? '15px' : '17px')};
  margin-horizontal: 2px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '999px')};
  overflow: hidden;
  border-width: 2px;
  border-color: ${({mode}) =>
    mode === 'classic' ? '#9bbc0f' : 'rgba(255,255,255,0.95)'};
  background-color: white;
`;

const TitleBallTop = styled.View`
  flex: 1;
  background-color: ${({mode}) => (mode === 'classic' ? '#9bbc0f' : '#4dabf7')};
`;

const TitleBallMiddle = styled.View`
  height: 2px;
  background-color: ${({mode}) => (mode === 'classic' ? '#0f380f' : '#101426')};
`;

const TitleBallBottom = styled.View`
  flex: 1;
  background-color: ${({mode}) => (mode === 'classic' ? '#306230' : '#dff6ff')};
`;

const SquareButton = styled.TouchableOpacity`
  min-width: 44px;
  height: 44px;
  padding-horizontal: 8px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '13px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.28)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)'};
`;

const MegaButton = styled.TouchableOpacity`
  width: 86px;
  height: 44px;
  padding-horizontal: 7px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active
      ? mode === 'classic'
        ? '#9bbc0f'
        : '#ffb3ff'
      : 'rgba(255,179,255,0.44)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,80,180,0.3)' : 'rgba(255,80,180,0.15)'};
`;

const ButtonIcon = styled.Text`
  color: white;
  font-size: 15px;
  line-height: 18px;
`;

const ButtonText = styled.Text`
  color: white;
  font-size: 6px;
  line-height: 11px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const MegaIconBox = styled.View`
  width: 18px;
  height: 18px;
  align-items: center;
  justify-content: center;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '9px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.72);
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.1)'};
`;

const MegaIcon = styled.Text`
  color: white;
  font-size: 9px;
  line-height: 12px;
  text-align: center;
`;

const MegaText = styled.Text`
  margin-top: 3px;
  color: white;
  font-size: 5px;
  line-height: 9px;
  text-align: center;
  font-family: PressStart2P-Regular;
`;

const SearchBox = styled.View`
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.26);
  background-color: rgba(255, 255, 255, 0.1);
`;

const SearchInput = styled(TextInput)`
  color: white;
  font-size: 8px;
  line-height: 17px;
  padding: 0;
  font-family: PressStart2P-Regular;
`;

function JpokedexTitle({timeMode}) {
  return (
    <TitleRow>
      <TitleText numberOfLines={1}>jp</TitleText>

      <TitleBall mode={timeMode}>
        <TitleBallTop mode={timeMode} />
        <TitleBallMiddle mode={timeMode} />
        <TitleBallBottom mode={timeMode} />
      </TitleBall>

      <TitleText numberOfLines={1}>kedex</TitleText>
    </TitleRow>
  );
}

export default function AppHeader({
  timeMode,
  query,
  onQueryChange,
  searchOpen,
  onToggleSearch,
  onOpenFilters,
  onBackPress,
  onMegasPress,
  megaActive = false,
}) {
  return (
    <Wrap>
      <TopRow>
        <LeftGroup>
          {onBackPress ? (
            <SquareButton mode={timeMode} onPress={onBackPress} activeOpacity={0.82}>
              <ButtonText>BACK</ButtonText>
            </SquareButton>
          ) : (
            <SquareButton
              mode={timeMode}
              onPress={onOpenFilters}
              activeOpacity={0.82}>
              <ButtonIcon>☰</ButtonIcon>
            </SquareButton>
          )}
        </LeftGroup>

        <TitleBox>
          <JpokedexTitle timeMode={timeMode} />
        </TitleBox>

        <RightGroup>
          <SquareButton
            mode={timeMode}
            active={searchOpen}
            onPress={onToggleSearch}
            activeOpacity={0.82}>
            <ButtonIcon>⌕</ButtonIcon>
          </SquareButton>

          <MegaButton
            mode={timeMode}
            active={megaActive}
            onPress={onMegasPress}
            activeOpacity={0.82}>
            <MegaIconBox mode={timeMode} active={megaActive}>
              <MegaIcon>◇</MegaIcon>
            </MegaIconBox>
            <MegaText>{megaActive ? 'MEGA ON' : 'MEGA OFF'}</MegaText>
          </MegaButton>
        </RightGroup>
      </TopRow>

      {searchOpen ? (
        <SearchBox mode={timeMode}>
          <SearchInput
            value={query}
            onChangeText={onQueryChange}
            placeholder="SEARCH POKÉMON..."
            placeholderTextColor="rgba(255,255,255,0.45)"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </SearchBox>
      ) : null}
    </Wrap>
  );
}