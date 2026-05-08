import React from 'react';
import styled from 'styled-components/native';
import {TYPE_ICONS, TYPE_SOLID} from '../constants/theme';
import {capitalize} from '../utils/pokemon';

const Badge = styled.View`
  flex-direction: row;
  align-items: center;
  padding: 7px 10px;
  border-radius: ${({compact}) => (compact ? '999px' : '8px')};
  border-width: 1px;
  border-color: rgba(255, 255, 255, 0.7);
  background-color: ${({type}) => TYPE_SOLID[type] || 'rgba(255,255,255,0.14)'};
  margin-right: 7px;
  margin-bottom: 7px;
`;

const Icon = styled.Text`
  color: white;
  font-size: ${({compact}) => (compact ? '10px' : '12px')};
  margin-right: ${({showLabel}) => (showLabel ? '6px' : '0px')};
`;

const Label = styled.Text`
  color: white;
  font-size: ${({compact}) => (compact ? '7px' : '8px')};
  font-family: PressStart2P-Regular;
`;

export default function TypeBadge({type, compact = false, showLabel = true}) {
  return (
    <Badge type={type} compact={compact}>
      <Icon compact={compact} showLabel={showLabel}>
        {TYPE_ICONS[type] || '●'}
      </Icon>

      {showLabel ? (
        <Label compact={compact}>{capitalize(type)}</Label>
      ) : null}
    </Badge>
  );
}