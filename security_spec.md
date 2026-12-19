# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Owner-Scoped User Profiles (`/users/{userId}`)**: A user profile contains PII (`email`). Only the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may `get`, `create`, or `update` their own profile; `list` and `delete` are forbidden.
2. **Menu/Store Ownership (`/menus/{menuId}`)**: Every menu or store document must declare `ownerId == request.auth.uid` (immutable after creation), a valid URL slug, valid `storeType`, valid `modeloTema`, valid `corDestaque` hex string, valid `modoImagem`, bounded numeric stats, and server-verified `createdAt`/`updatedAt` (`request.time`). Only the verified owner can `get`, `list`, `create`, `update`, or `delete`.
3. **Master Gate on Subcollections (`/menus/{menuId}/categories/{categoryId}`, `/menus/{menuId}/items/{itemId}`)**: Categories and items cannot exist without a valid parent `/menus/{menuId}` owned by `request.auth.uid`. Creation checks `existsAfter`/`getAfter` so atomic `writeBatch` creation succeeds while rejecting orphaned or cross-owner writes. Items also verify the referenced `categoryId` exists under the same menu.
4. **Reviews Integrity (`/menus/{menuId}/reviews/{reviewId}`)**: Reviews require a verified user, valid `stars` (`1..5`), bounded `comment` (`<= 500`), an existing parent menu with `reviewsEnabled == true`, and an existing target `itemId` in `/menus/{menuId}/items/{itemId}`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: `create` on `/menus/m1` with `auth = null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `create` on `/users/u1` with `email_verified = false` -> `PERMISSION_DENIED`.
3. **Shadow / Ghost Field Injection**: `create` on `/menus/m1` adding `"isAdmin": true` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Create**: `create` on `/menus/m1` with `ownerId: "victim-uid"` -> `PERMISSION_DENIED`.
5. **Owner Hijack on Update**: `update` on `/menus/m1` modifying `ownerId` -> `PERMISSION_DENIED`.
6. **Client-Spoofed Timestamp**: `create` or `update` on `/menus/m1` passing a hardcoded past `createdAt` or `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: `get` or `create` on `/menus/../../etc/passwd` or 300-char ID -> `PERMISSION_DENIED`.
8. **Blanket User Listing / PII Scrape**: `list` on `/users` or `get` on `/users/other-uid` -> `PERMISSION_DENIED`.
9. **Blanket Menu List Without Owner Filter**: `list` on `/menus` without `where('ownerId', '==', auth.uid)` -> `PERMISSION_DENIED`.
10. **Orphaned Item Creation**: `create` on `/menus/m1/items/i1` referencing nonexistent `categoryId: "missing"` -> `PERMISSION_DENIED`.
11. **Cross-Tenant Subcollection Injection**: `create` on `/menus/victim-menu/items/i1` by another authenticated user -> `PERMISSION_DENIED`.
12. **Review When Reviews Disabled / Invalid Rating**: `create` on `/menus/m1/reviews/r1` with `stars: 99` or on a menu with `reviewsEnabled: false` -> `PERMISSION_DENIED`.
