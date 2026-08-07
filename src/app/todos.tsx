import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
} from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TodoRow, type Todo } from '@/components/todo-row';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Presets } from 'react-native-pulsar';

/**
 * YATL (yet another todo list)
 *
 * Haptic calls will have no effect if the global haptics switch is
 * turned off
 */
export default function TodosScreen() {
  const theme = useTheme();
  const [draft, setDraft] = useState('');
  const [todos, setTodos] = useState<Todo[]>([]);
  const nextId = useRef(1);

  const canAdd = draft.trim().length > 0;

  const handleAdd = () => {
    const text = draft.trim();
    if (!text) return;

    const id = String(nextId.current++);
    setTodos((current) => [...current, { id, text, done: false }]);
    setDraft('');

    // HAPTICS: a light touch here
    Presets.peck();
  };

  const setDone = (id: string, done: boolean) => {
    setTodos((current) => current.map((todo) => (todo.id === id ? { ...todo, done } : todo)));
  };

  // HAPTICS: use the system success pattern
  const handleComplete = (todo: Todo) => {
    setDone(todo.id, true);
    Presets.System.notificationSuccess();
  };

  // HAPTICS: something a little heavier for toggle off
  const handleIncomplete = (todo: Todo) => {
    setDone(todo.id, false);
    Presets.throb();
  };

  const handleToggle = (todo: Todo) => {
    if (todo.done) {
      handleIncomplete(todo);
    } else {
      handleComplete(todo);
    }
  };

  // HAPTICS: something to whisk the task away
  const handleDelete = (todo: Todo) => {
    setTodos((current) => current.filter((item) => item.id !== todo.id));
    Presets.wobble();
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.select({ ios: 'padding' as const })}
      >
        <ThemedView style={styles.inputRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={handleAdd}
            placeholder="What needs doing?"
            placeholderTextColor={theme.textSecondary}
            returnKeyType="done"
            submitBehavior="submit"
            accessibilityLabel="New todo"
            style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement }]}
          />

          <Pressable
            onPress={handleAdd}
            disabled={!canAdd}
            accessibilityRole="button"
            accessibilityLabel="Add todo"
            accessibilityState={{ disabled: !canAdd }}
            style={({ pressed }) => [
              styles.addButton,
              { backgroundColor: theme.backgroundSelected },
              !canAdd && styles.addButtonDisabled,
              pressed && styles.pressed,
            ]}
          >
            <ThemedText type="smallBold">Add</ThemedText>
          </Pressable>
        </ThemedView>

        <FlatList
          data={todos}
          keyExtractor={(todo) => todo.id}
          renderItem={({ item }) => (
            <TodoRow todo={item} onToggle={handleToggle} onDelete={handleDelete} />
          )}
          contentContainerStyle={[
            styles.listContent,
            todos.length === 0 && styles.listContentEmpty,
          ]}
          ItemSeparatorComponent={Separator}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              Nothing here yet. Add your first todo above.
            </ThemedText>
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          style={styles.fill}
        />
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Separator() {
  return <ThemedView style={styles.separator} />;
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingBottom: Spacing.three,
  },
  input: {
    flex: 1,
    minHeight: 44,
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  addButton: {
    minHeight: 44,
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  addButtonDisabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.6,
  },
  listContent: {
    paddingBottom: Spacing.three,
  },
  listContentEmpty: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: Spacing.two,
  },
  empty: {
    textAlign: 'center',
    paddingHorizontal: Spacing.four,
  },
});
