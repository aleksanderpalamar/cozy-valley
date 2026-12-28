export const addFolklore = (data) => ({ ...data, folklore: { accounts: [], clues: [], encounters: {} } });

export const addInquiry = (data) => ({
  ...data,
  inquiry: { evidence: {}, started: {}, attempts: {}, hints: {}, solved: {}, endings: {}, reconciled: [] },
  journal: { lastNoteId: 0, notes: [] },
});
