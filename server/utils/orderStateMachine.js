
const VALID_TRANSITIONS = {
  pending:    ['confirmed', 'cancelled'],
  confirmed:  ['processing', 'cancelled'],
  processing: ['shipped'],
  shipped:    ['delivered'],
  delivered:  [],
  cancelled:  [],
};

export const canTransition = (from, to) =>
  Array.isArray(VALID_TRANSITIONS[from]) && VALID_TRANSITIONS[from].includes(to);

export { VALID_TRANSITIONS };
