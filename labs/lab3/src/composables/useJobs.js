import { computed, ref } from "vue";
import { getJobs } from "../services/api";

export function useJobs() {
  const jobs = ref([]);
  const loading = ref(false);
  const error = ref("");
  const filters = ref({
    query: "",
    industry: "all",
    experience: "all",
    salary: "",
    formats: [],
    sort: "recommended",
  });
  const filteredJobs = computed(() => {
    const f = filters.value;
    const terms = f.query
      .trim()
      .toLocaleLowerCase("ru")
      .split(/\s+/)
      .filter(Boolean);
    let result = jobs.value.filter((job) => {
      const text =
        `${job.title} ${job.company} ${job.location}`.toLocaleLowerCase("ru");
      return (
        terms.every((term) => text.includes(term)) &&
        (f.industry === "all" || job.industry === f.industry) &&
        (f.experience === "all" || job.experience === f.experience) &&
        Number(job.salary) >= (Number(f.salary) || 0) &&
        (!f.formats.length || f.formats.includes(job.format))
      );
    });
    if (f.sort === "salary") {
      result = [...result].sort((a, b) => b.salary - a.salary);
    }
    if (f.sort === "title") {
      result = [...result].sort((a, b) => a.title.localeCompare(b.title, "ru"));
    }
    return result;
  });
  async function loadJobs() {
    loading.value = true;
    error.value = "";
    try {
      jobs.value = await getJobs();
    } catch (e) {
      error.value = e.response?.data?.message || e.message;
    } finally {
      loading.value = false;
    }
  }
  function resetFilters() {
    filters.value = {
      query: "",
      industry: "all",
      experience: "all",
      salary: "",
      formats: [],
      sort: "recommended",
    };
  }
  return {
    jobs,
    loading,
    error,
    filters,
    filteredJobs,
    loadJobs,
    resetFilters,
  };
}
