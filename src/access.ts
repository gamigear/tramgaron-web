import type { Access, FieldAccess } from 'payload'

type U = { role?: string | null; store?: number | string | { id: number | string } | null } | null | undefined

export const isOwner = (user: U) => user?.role === 'owner'

export const storeIdOf = (user: U) => {
  const s = user?.store
  if (s == null) return null
  return typeof s === 'object' ? s.id : s
}

export const anyone: Access = () => true
export const loggedIn: Access = ({ req }) => Boolean(req.user)
export const ownerOnly: Access = ({ req }) => isOwner(req.user as U)
export const ownerOnlyField: FieldAccess = ({ req }) => isOwner(req.user as U)

/** Chủ quán: mọi đơn. Nhân viên: chỉ đơn của cửa hàng mình. */
export const ordersOfOwnStore: Access = ({ req }) => {
  const user = req.user as U
  if (!user) return false
  if (isOwner(user)) return true
  const storeId = storeIdOf(user)
  if (storeId == null) return false
  return { store: { equals: storeId } }
}
