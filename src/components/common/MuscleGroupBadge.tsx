import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MuscleGroup, MUSCLE_GROUP_COLORS } from '../../types';

interface Props {
  group: string;
  small?: boolean;
}

export function MuscleGroupBadge({ group, small }: Props) {
  const color = MUSCLE_GROUP_COLORS[group as MuscleGroup] ?? '#95a5a6';
  return (
    <View style={[styles.badge, { backgroundColor: color + '33', borderColor: color }, small && styles.small]}>
      <Text style={[styles.text, { color }, small && styles.smallText]}>{group}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  small: { paddingHorizontal: 6, paddingVertical: 2 },
  text: { fontSize: 12, fontWeight: '600' },
  smallText: { fontSize: 10 },
});
