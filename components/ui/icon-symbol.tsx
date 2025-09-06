// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps, SymbolView } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle, Platform } from 'react-native';


/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  // See MaterialIcons here: https://icons.expo.fyi
  // See SF Symbols in the SF Symbols app on Mac.
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'square.and.pencil': 'edit',
  'magnifyingglass': 'search',
  'plus.message.fill': 'add-comment',
  'person.fill': 'person',
  'group.fill': 'group',
  'call.fill': 'call',
  'settings.fill': 'settings',
  'chat.bubble.fill': 'chat-bubble',
  'checkmark': 'check',
  'chevron.left': 'chevron-left',
  'ellipsis': 'more-horiz',
  'plus': 'add',
  'face.smiling': 'sentiment-satisfied',
} as const;

export type IconSymbolName = keyof typeof MAPPING;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight = 'regular',
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  if (Platform.OS === 'ios') {
    return <SymbolView weight={weight} tintColor={color} resizeMode="scaleAspectFit" name={name as any} style={[{ width: size, height: size }, style as any]} />;
  }
  return <MaterialIcons color={color} size={size} name={MAPPING[name] as any} style={style} />;
}
