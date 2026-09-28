---
name: Member code recovery boundary
description: Why email-plus-reusable-code access does not imply email verification or signed-out recovery
---

Member email is an account identifier, not proof that the member controls the mailbox. The app issues a reusable code and shows it only at registration or while rotating it from an existing signed-in session. Do not describe the email as verified or suggest that a signed-out member can recover a lost code without a separate verified recovery flow.

**Why:** The user chose email plus a reusable code, and no email delivery channel is configured. A code reset based only on entering an address would let someone else take over the account.

**How to apply:** Keep member-facing copy explicit about saving the code. If adding signed-out recovery later, first establish a verified delivery or identity check before issuing a replacement.