import type { Access, FieldAccess } from 'payload'

/** Any authenticated Payload CMS user. */
export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

/** Public read for published frontend content; writes require login. */
export const publicRead: Access = () => true

/** First account bootstrap only, then admins must create additional users. */
export const canRegisterUser: Access = async ({ req }) => {
  if (req.user) return true

  const { totalDocs } = await req.payload.find({
    collection: 'users',
    limit: 0,
    overrideAccess: true,
  })

  return totalDocs === 0
}

export const adminOnlyField: FieldAccess = ({ req: { user } }) => Boolean(user)
