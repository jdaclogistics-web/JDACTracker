# Company Mail

This integration uses existing @jdac.in cPanel mailboxes. Account provisioning and deletion stay in cPanel.

## Before release

1. Confirm the sole active employee with the boss role is the intended administrator. If there is more than one, admin mail access is denied. HR and developer roles receive no delegated mailbox access. Ensure staff use strong, individual Tracker credentials before linking accounts. Mail access follows the authenticated login, even when the profile preview changes.
2. Provision MAIL_VAULT_KEY as a Worker secret containing a stable, standard Base64 encoding of 32 cryptographically random bytes. Keep a secure backup outside the repository. Do not use the Google Maps key or JWT signing secret. Replacing this key without migration requires reconnecting each mailbox. No secret is included in the patch.
3. Use an isolated Worker and D1 database for staging. From api, run npm ci, npm test, node test/company-mail.test.mjs and node test/gdrive.test.mjs. Deploy the Worker before the updated dashboard and mobile bundle. The first configured request creates company_mail and company_mail_log. No mailbox data is imported during setup.
4. Check outbound TLS access from that Worker to jdac.in on IMAP 993 and SMTP 465. Confirm delivery and receipt with an approved test mailbox and recipient, including Sent and Drafts folder discovery. Do not log passwords, message bodies or authorization headers.
5. Verify the mobile and web menus with separate admin and staff logins. Test with the Android app before general rollout.

## Using Mail

The admin opens Mail under Tasks, then Mail Settings, selects an employee, enters their existing company address and password, and selects Save & Connect. The app checks both protocols before replacing an encrypted record. Repeat this step after a password change. Disable employee access leaves the mailbox connected for the admin. It does not revoke direct webmail access. Disabled staff cannot use that mailbox through Tracker.

Employees reopen the dashboard and choose Mail. Select Inbox, Sent, Drafts or Compose. Refresh checks for new messages. One recipient and one file up to 3 MB per outgoing message are supported. Reading uses a non-marking IMAP fetch with an 8 MB message limit. Forwarded attachments must be attached again. Saving creates a new draft and requires a recipient.

All Employee Mail lists connected mailboxes for active employees. Sending uses the selected mailbox address. The activity log shows the latest 100 events including access requests, actor, owner, timestamp and successful SMTP submissions. Staff should be informed about delegated mailbox access.

## Rollback

Revert the feature commit and redeploy the previous builds. Preserve the Worker secret and D1 tables for recovery. No cPanel accounts are changed.
