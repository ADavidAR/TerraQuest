import React from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  Image,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, usePathname, useCanGoBack } from "expo-router";
export const color = {
  ink: "#18352e",
  muted: "#556b64",
  sand: "#f7f5ee",
  sky: "#e8f2f6",
  orange: "#ad5408",
  line: "#d6e2dc",
  controlBorder: "#637c72",
  white: "#fff",
};
export function Txt({
  children,
  size = 15,
  bold = false,
  tone = color.ink,
  style,
}) {
  return (
    <Text
      style={[
        {
          fontSize: size,
          lineHeight: Math.round(size * 1.35),
          fontWeight: bold ? "800" : "400",
          color: tone,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Row({ children }) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
      }}
    >
      {children}
    </View>
  );
}
export function Card({ children, dark = false, blue = false }) {
  return (
    <View
      style={[
        s.card,
        { backgroundColor: dark ? color.ink : blue ? color.sky : color.white },
      ]}
    >
      {children}
    </View>
  );
}
export function Button({
  children,
  onPress,
  secondary = false,
  disabled = false,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        {
          backgroundColor: secondary ? color.white : color.orange,
          borderColor: secondary ? color.controlBorder : "#804006",
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Txt bold tone={secondary ? color.ink : "#fff"}>
        {children}
      </Txt>
    </Pressable>
  );
}
export function Chips({ items, value, onChange }) {
  return (
    <Row>
      {items.map((x) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: x === value }}
          key={x}
          onPress={() => onChange(x)}
          style={({ pressed }) => [
            s.chip,
            pressed && s.pressed,
            { backgroundColor: x === value ? color.ink : color.white },
          ]}
        >
          <Txt size={13} bold tone={x === value ? "#fff" : color.ink}>
            {x}
          </Txt>
        </Pressable>
      ))}
    </Row>
  );
}
export function Field({ label, ...props }) {
  return (
    <View style={{ gap: 5 }}>
      <Txt bold size={13}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#667b73"
        style={s.field}
        {...props}
      />
    </View>
  );
}
export function Hero({ source, tag, title, detail }) {
  return (
    <View style={s.hero}>
      <Image
        source={source}
        style={[
          StyleSheet.absoluteFillObject,
          { width: "100%", height: "100%" },
        ]}
        resizeMode="cover"
      />
      <View style={s.overlay}>
        <Txt size={12} bold tone="#ffdbac">
          {tag}
        </Txt>
        <Txt size={25} bold tone="white">
          {title}
        </Txt>
        {detail && <Txt tone="white">{detail}</Txt>}
      </View>
    </View>
  );
}
export function Sheet({ title, onClose, children }) {
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={s.veil}
      >
        <View style={s.sheet}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 14, padding: 22 }}
          >
            <Txt bold size={22}>
              {title}
            </Txt>
            {children}
            <Button secondary onPress={onClose}>
              Cerrar
            </Button>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const tabs = [
  ["/mapa", "⌖", "Mapa"],
  ["/explorar", "⌕", "Explorar"],
  ["/misiones", "⚑", "Misiones"],
  ["/insignias", "✦", "Insignias"],
  ["/perfil", "◎", "Perfil"],
];
export function Page({
  title,
  kicker,
  children,
  tabsVisible = true,
  scrollEnabled = true,
  onBack,
}) {
  const path = usePathname();
  const canGoBack = useCanGoBack();
  return (
    <SafeAreaView style={s.page}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <View style={s.header}>
          {(onBack || canGoBack) && (
            <Pressable
              accessibilityLabel="Volver"
              accessibilityRole="button"
              style={({ pressed }) => [s.back, pressed && s.pressed]}
              onPress={onBack || (() => router.back())}
            >
              <Txt bold size={22}>
                ‹
              </Txt>
            </Pressable>
          )}
          <Txt bold size={18}>
            ▲ TerraQuest
          </Txt>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          scrollEnabled={scrollEnabled}
          contentContainerStyle={s.body}
        >
          {kicker && (
            <Txt size={12} bold tone={color.orange}>
              {kicker.toUpperCase()}
            </Txt>
          )}
          <Txt size={29} bold>
            {title}
          </Txt>
          {children}
        </ScrollView>
        {tabsVisible && (
          <View style={s.tabs}>
            {tabs.map(([url, icon, label]) => (
              <Pressable
                style={({ pressed }) => [s.tab, path === url && s.activeTab, pressed && s.pressed]}
                accessibilityRole="button"
                accessibilityState={{ selected: path === url }}
                key={url}
                onPress={() => router.navigate(url)}
              >
                <Txt
                  bold
                  size={20}
                  tone={path === url ? color.orange : color.ink}
                >
                  {icon}
                </Txt>
                <Txt size={11} bold>
                  {label}
                </Txt>
              </Pressable>
            ))}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.sand },
  header: {
    paddingHorizontal: 20,
    minHeight: 52,
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
    borderBottomWidth: 1,
    borderColor: color.line,
  },
  body: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    padding: 20,
    gap: 14,
    paddingBottom: 32,
  },
  card: {
    borderRadius: 14,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: color.line,
  },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center", backgroundColor: color.white, borderRadius: 9, borderWidth: 1, borderColor: color.controlBorder },
  pressed: { opacity: 0.72 },
  button: {
    borderWidth: 1.5,
    padding: 13,
    minHeight: 46,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  chip: { borderWidth: 1, borderColor: color.controlBorder, minHeight: 44, justifyContent: "center", borderRadius: 18, paddingHorizontal: 13, paddingVertical: 9 },
  field: {
    padding: 13,
    backgroundColor: "white",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.line,
    color: color.ink,
    fontSize: 16,
  },
  hero: {
    height: 190,
    backgroundColor: color.ink,
    overflow: "hidden",
    borderRadius: 14,
    justifyContent: "flex-end",
  },
  overlay: { backgroundColor: "#142c25bb", padding: 15, gap: 4 },
  tabs: {
    gap: 3,
    padding: 4,
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: color.line,
    backgroundColor: "#fff",
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: color.controlBorder, backgroundColor: color.white },
  activeTab: { backgroundColor: "#fff0de", borderColor: color.orange },
  veil: { flex: 1, backgroundColor: "#15261ea8", justifyContent: "flex-end" },
  sheet: {
    maxHeight: "86%",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    backgroundColor: color.sand,
    paddingBottom: 18,
  },
});
