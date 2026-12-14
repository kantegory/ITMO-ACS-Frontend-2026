import { computed, ref } from "vue";

function readSavedIds() {
  try {
    const storedIds = JSON.parse(
      localStorage.getItem("careerly-saved-jobs") || "[]",
    );
    return Array.isArray(storedIds) ? storedIds.map(String) : [];
  } catch {
    localStorage.removeItem("careerly-saved-jobs");
    return [];
  }
}

const savedIds = ref(readSavedIds());
export function useSavedJobs() {
  const count = computed(() => savedIds.value.length);
  function isSaved(id) {
    return savedIds.value.includes(String(id));
  }
  function toggleSaved(id) {
    const key = String(id);
    savedIds.value = isSaved(key)
      ? savedIds.value.filter((saved) => saved !== key)
      : [...savedIds.value, key];
    localStorage.setItem("careerly-saved-jobs", JSON.stringify(savedIds.value));
  }
  return { savedIds, count, isSaved, toggleSaved };
}
