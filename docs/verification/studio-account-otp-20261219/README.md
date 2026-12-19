SPs account follow-up release

Production source is `f4241845a67620371ad5c9fa3230afc0ea9b19e7`. This docs-only branch records its final deployment and public UI checks; it does not change or republish application code.

The anonymous public check uses actual canonical bytes with normal-CA HTTPS, checks four widths and the OTP form/account shortcut, and excludes movie playback. The client contract uses explicitly synthetic provider/OTP responses and verifies two separate code challenges, wrong-code refusal and green member styling. It is not evidence of live email delivery, a real user login or two-user privacy isolation. The existing production workflow separately passed its native and offline checks.

The first OTP rollout broke six offline cached-member tests. PR479 separated interactive OTP form selection from the previous cached/offline session policy; the final production suite passed. Saved project data was not deleted.
