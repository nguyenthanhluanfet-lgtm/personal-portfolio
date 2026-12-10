# Security Specification: Portfolio & Admin CMS

## 1. Data Invariants
- `siteContent/main`: Readable by the public so visitors can load website content. Only authenticated administrators with authorized UID or verified admin status can write or update website configuration.
- `projects/{projectId}`: Public visitors can only query and read projects whose `status == 'published'`. Draft projects must never be accessible to unauthenticated or non-admin visitors.
- Only administrators can create, update, or delete project documents.
- Admin authentication cannot be bypassed by client-side queries or manipulating requests.
- No client-side registration of new administrators is permitted.

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Site Content Overwrite**: Anonymous request attempting `setDoc` on `/siteContent/main`.
2. **Draft Scrape Attack**: Unauthenticated client querying `projects` collection without `where('status', '==', 'published')` to expose unpublished works.
3. **Malicious Project Insertion**: Non-admin authenticated user sending a `create` request to `/projects/hacked-project`.
4. **Shadow Field Injection**: Admin or non-admin adding unauthorized payload keys to `projects`.
5. **Junk ID Poisoning**: Path ID with invalid characters or oversized length exceeding limits.
6. **Denial of Wallet String Injection**: An attacker injecting a 10MB string into the `content` or `summary` field.
7. **Privilege Escalation in Admins**: A non-admin writing their own UID into `/admins/{uid}`.
8. **Unauthenticated Delete**: Any client sending a `deleteDoc` request to `/projects/{id}` without being an admin.
9. **Status Bypass**: Unauthenticated user trying to toggle `status` from `'draft'` to `'published'`.
10. **Site Settings Poisoning**: Non-admin attempting an `update` on `siteContent/main`.
11. **Spoofed Email Admin Request**: Attacker setting auth token email without verified admin UID.
12. **PII Harvesting / Cross-Tenant Read**: Unauthorized user attempting list read on `/admins`.

## 3. Threat Model & RBAC Architecture
- Role: Visitor (Unauthenticated) -> Can `get` `/siteContent/main`, can `list` and `get` `/projects` where `resource.data.status == 'published'`.
- Role: Administrator -> Identified via document existence in `/admins/$(request.auth.uid)` in Cloud Firestore. Has full CRUD on projects, categories, tags, customFields, pageSections, mediaReferences, and siteContent.
