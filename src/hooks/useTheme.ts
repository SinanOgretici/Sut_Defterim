import { useColorScheme } from "react-native";
import { colors as lightColors } from "../theme/colors";
import { darkColors } from "../theme/darkColors";

export function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
  };
}
