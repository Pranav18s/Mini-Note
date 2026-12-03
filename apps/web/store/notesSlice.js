import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getApiErrorMessage } from "../lib/api";

const API = "/notes";

export const fetchNotes = createAsyncThunk("notes/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get(API);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, "Unable to load notes"));
  }
});

export const addNote = createAsyncThunk("notes/create", async (note, { rejectWithValue }) => {
  try {
    const response = await api.post(API, note);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, "Unable to create note"));
  }
});

export const editNote = createAsyncThunk("notes/update", async ({ id, ...note }, { rejectWithValue }) => {
  try {
    const response = await api.put(API + "/" + id, note);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, "Unable to update note"));
  }
});

export const removeNote = createAsyncThunk("notes/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete(API + "/" + id);
    return id;
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, "Unable to delete note"));
  }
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
      .addCase(fetchNotes.rejected, (state, action) => { state.status = "failed"; state.error = action.payload || action.error.message; })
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
