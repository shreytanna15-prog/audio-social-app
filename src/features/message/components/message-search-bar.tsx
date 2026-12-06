import { Search } from 'lucide-react-native';
import { View } from 'react-native';

import { embeddedInputClassName } from '@/shared/components/ui/field-styles';
import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/utils';

type MessageSearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
};

export function MessageSearchBar({
  value,
  onChangeText,
  placeholder = 'Search conversations',
}: MessageSearchBarProps) {
  return (
    <View
      className="mx-4 h-12 flex-row items-center gap-2 rounded-2xl bg-surface-container px-3.5"
      style={{ borderCurve: 'continuous' }}>
      <Search size={17} color="#D0BCFF" strokeWidth={2} />
        <Input
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        accessibilityLabel="Search conversations"
        className={cn(embeddedInputClassName, 'text-[15px] leading-5')}
      />
    </View>
  );
}
