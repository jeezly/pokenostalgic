import React from 'react';
import styled from 'styled-components/native';
import {MODE_STYLES} from '../constants/theme';

const Wrapper = styled.View`
  flex-direction: row;
  gap: 8px;
  padding-horizontal: 14px;
  margin-top: 10px;
`;

const Button = styled.TouchableOpacity`
  flex: 1;
  min-height: 54px;
  padding: 7px 6px;
  align-items: center;
  justify-content: center;
  border-width: ${({active}) => (active ? '2px' : '1px')};
  border-color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.border || '#fff' : 'rgba(255,255,255,0.22)'};
  border-radius: ${({mode}) => (mode === 'classic' ? '2px' : '14px')};
  background-color: ${({active, mode}) =>
    active
      ? MODE_STYLES[mode]?.card2 || 'rgba(255,255,255,0.18)'
      : 'rgba(255,255,255,0.055)'};
  opacity: ${({disabled}) => (disabled ? 0.34 : 1)};
`;

const IconBox = styled.View`
  width: 24px;
  height: 24px;
  margin-bottom: 5px;
  align-items: center;
  justify-content: center;
`;

const Text = styled.Text`
  color: ${({active, mode}) =>
    active ? MODE_STYLES[mode]?.text || '#fff' : 'rgba(255,255,255,0.62)'};
  text-align: center;
  font-size: 6px;
  line-height: 12px;
  font-family: PressStart2P-Regular;
`;

const PixelIcon = styled.View`
  width: 22px;
  height: 22px;
  border-width: 2px;
  border-color: ${({active}) => (active ? '#d8ff8f' : 'rgba(255,255,255,0.7)')};
  background-color: ${({active}) =>
    active ? 'rgba(155,188,15,0.24)' : 'rgba(255,255,255,0.08)'};
`;

const PixelEye = styled.View`
  position: absolute;
  top: 5px;
  left: 5px;
  width: 4px;
  height: 4px;
  background-color: ${({active}) => (active ? '#d8ff8f' : '#fff')};
`;

const PixelMouth = styled.View`
  position: absolute;
  right: 4px;
  bottom: 5px;
  width: 8px;
  height: 3px;
  background-color: ${({active}) => (active ? '#d8ff8f' : '#fff')};
`;

const ColorIcon = styled.View`
  width: 23px;
  height: 23px;
  border-radius: 12px;
  overflow: hidden;
  border-width: 2px;
  border-color: ${({active}) => (active ? '#fff2a8' : 'rgba(255,255,255,0.72)')};
`;

const ColorTop = styled.View`
  flex: 1;
  background-color: #ff3d71;
`;

const ColorMid = styled.View`
  flex: 1;
  background-color: #ffd43b;
`;

const ColorBottom = styled.View`
  flex: 1;
  background-color: #4dabf7;
`;

const HdIcon = styled.View`
  width: 22px;
  height: 22px;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  border-width: 1px;
  border-color: ${({active}) => (active ? '#ffffff' : 'rgba(255,255,255,0.68)')};
  background-color: ${({active}) =>
    active ? 'rgba(120,160,255,0.24)' : 'rgba(255,255,255,0.08)'};
`;

const HdSpark = styled.Text`
  color: white;
  font-size: 13px;
  line-height: 16px;
  text-align: center;
`;

function ModeIcon({mode, active}) {
  if (mode === 'classic') {
    return (
      <PixelIcon active={active}>
        <PixelEye active={active} />
        <PixelMouth active={active} />
      </PixelIcon>
    );
  }

  if (mode === 'color') {
    return (
      <ColorIcon active={active}>
        <ColorTop />
        <ColorMid />
        <ColorBottom />
      </ColorIcon>
    );
  }

  return (
    <HdIcon active={active}>
      <HdSpark>✦</HdSpark>
    </HdIcon>
  );
}

export default function TimeMachineSwitch({
  value,
  onChange,
  disabledModes = [],
}) {
  return (
    <Wrapper>
      {Object.entries(MODE_STYLES).map(([key, mode]) => {
        const disabled = disabledModes.includes(key);
        const active = value === key;

        return (
          <Button
            key={key}
            mode={key}
            active={active}
            disabled={disabled}
            onPress={() => {
              if (!disabled) {
                onChange(key);
              }
            }}
            activeOpacity={0.82}>
            <IconBox>
              <ModeIcon mode={key} active={active} />
            </IconBox>

            <Text active={active} mode={key}>
              {disabled ? 'N/A' : mode.label}
            </Text>
          </Button>
        );
      })}
    </Wrapper>
  );
}