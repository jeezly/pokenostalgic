import React from 'react';
import {ActivityIndicator, Modal, Pressable, ScrollView} from 'react-native';
import styled from 'styled-components/native';
import {
  GENERATION_OPTIONS,
  MODE_STYLES,
  ORDER_OPTIONS,
  TYPE_ICONS,
  TYPE_OPTIONS,
  TYPE_SOLID,
} from '../constants/theme';
import {capitalize} from '../utils/pokemon';

const Shade = styled.Pressable`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.58);
  align-items: flex-start;
`;

const Panel = styled.View`
  width: 84%;
  height: 100%;
  padding: 18px 14px 24px;
  border-right-width: 2px;
  border-right-color: ${({mode}) => MODE_STYLES[mode]?.border || '#fff'};
  background-color: ${({mode}) =>
    mode === 'classic' ? '#0f380f' : '#111125'};
`;

const HeaderRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
`;

const Title = styled.Text`
  color: white;
  font-size: 12px;
  line-height: 20px;
  font-family: PressStart2P-Regular;
`;

const CloseButton = styled.TouchableOpacity`
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.3);
  background-color: rgba(255, 255, 255, 0.08);
`;

const CloseText = styled.Text`
  color: white;
  font-size: 13px;
  font-family: PressStart2P-Regular;
`;

const Section = styled.View`
  margin-bottom: 22px;
`;

const SectionTitle = styled.Text`
  color: rgba(255, 255, 255, 0.64);
  font-size: 7px;
  line-height: 14px;
  margin-bottom: 10px;
  font-family: PressStart2P-Regular;
`;

const HelpText = styled.Text`
  color: rgba(255, 255, 255, 0.48);
  font-size: 6px;
  line-height: 13px;
  margin-bottom: 10px;
  font-family: PressStart2P-Regular;
`;

const ChipWrap = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
`;

const Chip = styled.TouchableOpacity`
  margin-right: 8px;
  margin-bottom: 8px;
  padding: 9px 10px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '999px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.24)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.065)'};
`;

const TypeChip = styled.TouchableOpacity`
  width: 48%;
  margin-right: 2%;
  margin-bottom: 8px;
  padding: 9px 10px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '12px')};
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.2)'};
  background-color: ${({active, type}) =>
    active
      ? TYPE_SOLID[type] || 'rgba(255,255,255,0.18)'
      : 'rgba(255,255,255,0.065)'};
`;

const ChipText = styled.Text`
  color: white;
  font-size: 7px;
  line-height: 14px;
  font-family: PressStart2P-Regular;
`;

const TypeRow = styled.View`
  flex-direction: row;
  align-items: center;
`;

const TypeIcon = styled.Text`
  color: white;
  width: 22px;
  font-size: 11px;
`;

const ToggleButton = styled.TouchableOpacity`
  padding: 13px 12px;
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  border-width: 2px;
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.25)'};
  background-color: ${({active}) =>
    active ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.065)'};
`;

const FooterButton = styled.TouchableOpacity`
  margin-top: 10px;
  padding: 13px 12px;
  align-items: center;
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.26);
  background-color: rgba(255, 255, 255, 0.08);
`;

const LoadingWrap = styled.View`
  padding-vertical: 14px;
`;

export default function FilterDrawer({
  visible,
  timeMode,
  selectedGenerations = [],
  selectedTypes = [],
  selectedOrder,
  megasOnly,
  loading,
  hideGenerations = false,
  hideMegasToggle = false,
  onClose,
  onToggleGeneration,
  onToggleType,
  onOrderChange,
  onToggleMegasOnly,
  onClear,
}) {
  const allGenerationsActive = selectedGenerations.length === 0;
  const allTypesActive = selectedTypes.length === 0;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}>
      <Shade onPress={onClose}>
        <Pressable>
          <Panel mode={timeMode}>
            <HeaderRow>
              <Title>FILTER{'\n'}DRAWER</Title>

              <CloseButton onPress={onClose}>
                <CloseText>×</CloseText>
              </CloseButton>
            </HeaderRow>

            <ScrollView showsVerticalScrollIndicator={false}>
              {!hideGenerations ? (
                <Section>
                  <SectionTitle>GENERATION</SectionTitle>
                  <HelpText>Select one or multiple regions.</HelpText>

                  <ChipWrap>
                    {GENERATION_OPTIONS.map(item => {
                      const active =
                        item.id === 'all'
                          ? allGenerationsActive
                          : selectedGenerations.includes(item.id);

                      return (
                        <Chip
                          key={item.id}
                          mode={timeMode}
                          active={active}
                          onPress={() => onToggleGeneration(item.id)}
                          activeOpacity={0.82}>
                          <ChipText>{item.short}</ChipText>
                        </Chip>
                      );
                    })}
                  </ChipWrap>
                </Section>
              ) : null}

              <Section>
                <SectionTitle>TYPE SCANNER</SectionTitle>
                <HelpText>Select one or multiple elemental types.</HelpText>

                {loading ? (
                  <LoadingWrap>
                    <ActivityIndicator color="#fff" />
                  </LoadingWrap>
                ) : (
                  <ChipWrap>
                    {TYPE_OPTIONS.map(item => {
                      const active =
                        item === 'all'
                          ? allTypesActive
                          : selectedTypes.includes(item);

                      return (
                        <TypeChip
                          key={item}
                          type={item}
                          mode={timeMode}
                          active={active}
                          onPress={() => onToggleType(item)}
                          activeOpacity={0.82}>
                          <TypeRow>
                            <TypeIcon>{TYPE_ICONS[item] || '●'}</TypeIcon>
                            <ChipText>
                              {item === 'all' ? 'ALL' : capitalize(item)}
                            </ChipText>
                          </TypeRow>
                        </TypeChip>
                      );
                    })}
                  </ChipWrap>
                )}
              </Section>

              <Section>
                <SectionTitle>ORDER</SectionTitle>

                <ChipWrap>
                  {ORDER_OPTIONS.map(item => (
                    <Chip
                      key={item.key}
                      mode={timeMode}
                      active={selectedOrder === item.key}
                      onPress={() => onOrderChange(item.key)}
                      activeOpacity={0.82}>
                      <ChipText>{item.label}</ChipText>
                    </Chip>
                  ))}
                </ChipWrap>
              </Section>

              {!hideMegasToggle ? (
                <Section>
                  <SectionTitle>SPECIAL FORMS</SectionTitle>

                  <ToggleButton
                    mode={timeMode}
                    active={megasOnly}
                    onPress={onToggleMegasOnly}
                    activeOpacity={0.82}>
                    <ChipText>
                      {megasOnly ? '◇ MEGAS ENABLED' : '◇ SHOW MEGAS ONLY'}
                    </ChipText>
                  </ToggleButton>
                </Section>
              ) : null}

              <FooterButton onPress={onClear} activeOpacity={0.82}>
                <ChipText>RESET FILTERS</ChipText>
              </FooterButton>
            </ScrollView>
          </Panel>
        </Pressable>
      </Shade>
    </Modal>
  );
}