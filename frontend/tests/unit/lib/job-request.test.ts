import { describe, expect, it } from "vitest"
import {
  INITIAL_JOB_REQUEST,
  jobRequestReducer,
  type JobRequest,
} from "@/lib/job-request"

describe("jobRequestReducer", () => {
  it("returns a new object on every dispatch (immutability)", () => {
    const next = jobRequestReducer(INITIAL_JOB_REQUEST, {
      type: "SET_LOCATION",
      payload: { city: "Austin" },
    })
    expect(next).not.toBe(INITIAL_JOB_REQUEST)
  })

  it("SET_LOCATION stores city and optional zipCode", () => {
    const s = jobRequestReducer(INITIAL_JOB_REQUEST, {
      type: "SET_LOCATION",
      payload: { city: "94102", zipCode: "94102" },
    })
    expect(s.location).toEqual({ city: "94102", zipCode: "94102" })
    // other fields unchanged
    expect(s.jobType).toBeNull()
    expect(s.description).toBe("")
  })

  it("SET_JOB_TYPE stores the slug", () => {
    const s = jobRequestReducer(INITIAL_JOB_REQUEST, {
      type: "SET_JOB_TYPE",
      payload: "cleaning",
    })
    expect(s.jobType).toBe("cleaning")
  })

  it("SET_DESCRIPTION stores the description text", () => {
    const s = jobRequestReducer(INITIAL_JOB_REQUEST, {
      type: "SET_DESCRIPTION",
      payload: "I need a deep clean of my apartment.",
    })
    expect(s.description).toBe("I need a deep clean of my apartment.")
  })

  it("SET_PHOTOS stores a readonly array of files", () => {
    const files: File[] = [new File([""], "a.jpg", { type: "image/jpeg" })]
    const s = jobRequestReducer(INITIAL_JOB_REQUEST, {
      type: "SET_PHOTOS",
      payload: files,
    })
    expect(s.photos).toHaveLength(1)
    expect(s.photos[0].name).toBe("a.jpg")
  })

  it("does not modify other fields when updating one", () => {
    const seed: JobRequest = {
      location: { city: "Denver" },
      jobType: "moving",
      description: "Help me move a sofa.",
      photos: [],
    }
    const next = jobRequestReducer(seed, {
      type: "SET_DESCRIPTION",
      payload: "Updated description here.",
    })
    expect(next.location).toEqual({ city: "Denver" })
    expect(next.jobType).toBe("moving")
  })

  it("chaining multiple dispatches produces correct final state", () => {
    let s = INITIAL_JOB_REQUEST
    s = jobRequestReducer(s, { type: "SET_LOCATION", payload: { city: "NYC" } })
    s = jobRequestReducer(s, { type: "SET_JOB_TYPE", payload: "errands" })
    s = jobRequestReducer(s, { type: "SET_DESCRIPTION", payload: "Pick up dry cleaning." })
    expect(s).toMatchObject({
      location: { city: "NYC" },
      jobType: "errands",
      description: "Pick up dry cleaning.",
      photos: [],
    })
  })
})
