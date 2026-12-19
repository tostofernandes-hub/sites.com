/**
 * firestore.rules.test.ts
 * Specification test suite verifying all "Dirty Dozen" adversarial payloads
 * against the Firestore security invariants.
 *
 * Run against Firebase Emulator Suite (`@firebase/rules-unit-testing`) when emulator is active,
 * or validate static payload expectations in CI.
 */

export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Unauthenticated Menu Create',
    path: '/menus/menu_unauth',
    operation: 'create',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified Email Profile Create',
    path: '/users/user_unverified',
    operation: 'create',
    auth: { uid: 'user_unverified', token: { email_verified: false } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Shadow Ghost Field Injection (isAdmin)',
    path: '/menus/menu_shadow',
    operation: 'create',
    auth: { uid: 'u1', token: { email_verified: true } },
    payload: { ownerId: 'u1', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Identity Spoofing on Menu Create',
    path: '/menus/menu_spoof',
    operation: 'create',
    auth: { uid: 'attacker', token: { email_verified: true } },
    payload: { ownerId: 'victim' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Owner Hijack on Menu Update',
    path: '/menus/menu_owned',
    operation: 'update',
    auth: { uid: 'u1', token: { email_verified: true } },
    payload: { ownerId: 'u2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Client-Spoofed Timestamp',
    path: '/menus/menu_time',
    operation: 'create',
    auth: { uid: 'u1', token: { email_verified: true } },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Path ID Poisoning (Oversized/Invalid Chars)',
    path: '/menus/' + 'x'.repeat(200),
    operation: 'create',
    auth: { uid: 'u1', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. PII Scrape on /users/{otherId}',
    path: '/users/victim',
    operation: 'get',
    auth: { uid: 'attacker', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Unscoped Menu Collection List',
    path: '/menus',
    operation: 'list',
    auth: { uid: 'u1', token: { email_verified: true } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Orphaned Item Without Existing Category',
    path: '/menus/menu_owned/items/item_orphan',
    operation: 'create',
    auth: { uid: 'u1', token: { email_verified: true } },
    payload: { menuId: 'menu_owned', categoryId: 'nonexistent_cat', ownerId: 'u1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Cross-Tenant Subcollection Injection',
    path: '/menus/victim_menu/items/item_injected',
    operation: 'create',
    auth: { uid: 'attacker', token: { email_verified: true } },
    payload: { menuId: 'victim_menu', categoryId: 'c1', ownerId: 'attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Invalid Review Rating (>5) or Reviews Disabled',
    path: '/menus/menu_owned/reviews/rev_bad',
    operation: 'create',
    auth: { uid: 'u1', token: { email_verified: true } },
    payload: { stars: 99 },
    expected: 'PERMISSION_DENIED',
  },
] as const;
