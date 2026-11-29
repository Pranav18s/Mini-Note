import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const API = "/api/notes";

async function parseResponse(response) {
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json.message || "Request failed");
  return json.data;
}

export const fetchNotes = createAsyncThunk("notes/fetchAll", async () => {
  const response = await fetch(API, { cache: "no-store" });
  return parseResponse(response);
});

export const addNote = createAsyncThunk("notes/create", async (note) => {
  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
  return parseResponse(response);
});

export const editNote = createAsyncThunk("notes/update", async ({ id, ...note }) => {
  const response = await fetch(API + "/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(note),
  });
  return parseResponse(response);
});

export const removeNote = createAsyncThunk("notes/delete", async (id) => {
  const response = await fetch(API + "/" + id, { method: "DELETE" });
  await parseResponse(response);
  return id;
});

const notesSlice = createSlice({
  name: "notes",
  initialState: { items: [], status: "idle", error: null },
  reducers: {
    clearNotesError(state) { state.error = null; },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchNotes.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchNotes.fulfilled, (state, action) => { state.items = action.payload; state.status = "succeeded"; })
      .addCase(fetchNotes.rejected, (state, action) => { state.status = "failed"; state.error = action.error.message; })
      .addCase(addNote.fulfilled, (state, action) => { state.items.unshift(action.payload); })
      .addCase(editNote.fulfilled, (state, action) => {
        const index = state.items.findIndex((note) => note._id === action.payload._id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(removeNote.fulfilled, (state, action) => {
        state.items = state.items.filter((note) => note._id !== action.payload);
      });
  },
});

export const { clearNotesError } = notesSlice.actions;
export default notesSlice.reducer;
