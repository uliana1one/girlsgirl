/**
 * Immutable domain model for a job request being constructed across the
 * JobRequestFlow wizard. Each wizard step produces a new object via dispatch
 * rather than mutating in place.
 */

export interface JobLocation {
  city: string
  zipCode?: string
}

export interface JobRequest {
  readonly location: JobLocation | null
  readonly jobType: string | null
  readonly description: string
  readonly photos: readonly File[]
}

export const INITIAL_JOB_REQUEST: JobRequest = {
  location: null,
  jobType: null,
  description: "",
  photos: [],
}

// ─── Actions ──────────────────────────────────────────────────────────────────

export type JobRequestAction =
  | { type: "SET_LOCATION"; payload: JobLocation }
  | { type: "SET_JOB_TYPE"; payload: string }
  | { type: "SET_DESCRIPTION"; payload: string }
  | { type: "SET_PHOTOS"; payload: readonly File[] }

// ─── Reducer ─────────────────────────────────────────────────────────────────

export function jobRequestReducer(
  state: JobRequest,
  action: JobRequestAction,
): JobRequest {
  switch (action.type) {
    case "SET_LOCATION":
      return { ...state, location: action.payload }
    case "SET_JOB_TYPE":
      return { ...state, jobType: action.payload }
    case "SET_DESCRIPTION":
      return { ...state, description: action.payload }
    case "SET_PHOTOS":
      return { ...state, photos: action.payload }
  }
}
