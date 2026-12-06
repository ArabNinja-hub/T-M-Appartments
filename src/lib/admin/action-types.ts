export interface AdminActionState {
  ok: boolean;
  message: string | null;
  fieldErrors?: Record<string, string>;
}

export const INITIAL_ACTION_STATE: AdminActionState = {
  ok: false,
  message: null,
};
