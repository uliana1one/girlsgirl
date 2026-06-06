import { useReducer } from "react"
import {
  INITIAL_JOB_REQUEST,
  jobRequestReducer,
  type JobRequest,
  type JobRequestAction,
} from "@/lib/job-request"

export interface UseJobRequestReducerReturn {
  state: JobRequest
  dispatch: React.Dispatch<JobRequestAction>
}

export function useJobRequestReducer(): UseJobRequestReducerReturn {
  const [state, dispatch] = useReducer(jobRequestReducer, INITIAL_JOB_REQUEST)
  return { state, dispatch }
}
