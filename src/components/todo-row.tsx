import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type Todo = {
  id: string;
  text: string;
  done: boolean;
};

export type TodoRowProps = {
  todo: Todo;
  /** Called with the row's todo when the row body is tapped. */
  onToggle: (todo: Todo) => void;
  /** Called with the row's todo when the delete control is tapped. */
  onDelete: (todo: Todo) => void;
};

/** A single todo: tap the body to toggle done, tap ✕ to delete. */
export function TodoRow({ todo, onToggle, onDelete }: TodoRowProps) {
  const theme = useTheme();

  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <Pressable
        onPress={() => onToggle(todo)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.done }}
        accessibilityLabel={todo.text}
        style={({ pressed }) => [styles.body, pressed && styles.pressed]}
      >
        <ThemedView
          type={todo.done ? 'backgroundSelected' : 'backgroundElement'}
          style={[styles.checkbox, { borderColor: theme.textSecondary }]}
        >
          {todo.done ? (
            <ThemedText type="smallBold" themeColor="textSecondary">
              ✓
            </ThemedText>
          ) : null}
        </ThemedView>

        <ThemedText
          themeColor={todo.done ? 'textSecondary' : 'text'}
          style={[styles.text, todo.done && styles.textDone]}
        >
          {todo.text}
        </ThemedText>
      </Pressable>

      <Pressable
        onPress={() => onDelete(todo)}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${todo.text}`}
        hitSlop={Spacing.two}
        style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
      >
        <ThemedText themeColor="textSecondary" style={styles.deleteGlyph}>
          ✕
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Spacing.three,
    paddingRight: Spacing.two,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 44,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  textDone: {
    textDecorationLine: 'line-through',
  },
  delete: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteGlyph: {
    fontSize: 18,
    lineHeight: 22,
  },
  pressed: {
    opacity: 0.6,
  },
});
