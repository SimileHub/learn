export type NoteState = {
  status: 'idle' | 'success' | 'error'
  message: string
}

export const initialNoteState: NoteState = {
  status: 'idle',
  message: '',
}
