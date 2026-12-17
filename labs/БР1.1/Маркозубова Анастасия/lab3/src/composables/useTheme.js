import { ref } from "vue";

const dark = ref(
  localStorage.getItem("finderjobs-theme") === "dark" ||
    (!localStorage.getItem("finderjobs-theme") &&
      matchMedia("(prefers-color-scheme: dark)").matches),
);
function apply() {
  document.documentElement.dataset.theme = dark.value ? "dark" : "light";
  document.documentElement.dataset.bsTheme = dark.value ? "dark" : "light";
}
apply();
export function useTheme() {
  function toggle() {
    dark.value = !dark.value;
    localStorage.setItem("finderjobs-theme", dark.value ? "dark" : "light");
    apply();
  }
  return { dark, toggle };
}
