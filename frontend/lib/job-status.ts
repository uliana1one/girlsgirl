/** Job (request) lifecycle labels — keep in sync with backend JobStatus. */

export const JOB_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  MATCHED: "matched",
  SCHEDULED: "scheduled",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  /** Legacy rows before migration 0012 */
  LEGACY_PENDING: "pending",
} as const

export type JobStatusValue = (typeof JOB_STATUS)[keyof typeof JOB_STATUS]

export function isOpenJobStatus(status: string): boolean {
  return status === JOB_STATUS.PUBLISHED || status === JOB_STATUS.DRAFT || status === JOB_STATUS.LEGACY_PENDING
}

export function jobStatusLabel(status: string): string {
  switch (status) {
    case JOB_STATUS.DRAFT:
      return "Draft"
    case JOB_STATUS.PUBLISHED:
    case JOB_STATUS.LEGACY_PENDING:
      return "Open"
    case JOB_STATUS.MATCHED:
      return "Matched"
    case JOB_STATUS.SCHEDULED:
      return "Scheduled"
    case JOB_STATUS.IN_PROGRESS:
      return "In progress"
    case JOB_STATUS.COMPLETED:
      return "Completed"
    case JOB_STATUS.CANCELLED:
      return "Cancelled"
    default:
      return status
  }
}
