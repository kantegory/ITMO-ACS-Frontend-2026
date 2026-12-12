import { defineStore } from "pinia";
import api from "../api.js";

export const useNotesStore = defineStore("notes", {
    state: () => ({ notes: [] }),
    actions: {
        async loadNotes() {
            const { data } = await api.get("/notes", {
                params: { _sort: "id", _order: "desc" }
            });
            this.notes = data;
        },
        async addNote(note) {
            const { data } = await api.post("/notes", note);
            this.notes.unshift(data);
        }
    }
});
