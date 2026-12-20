-- Local-only fixture rows; never sent to any provider.
insert into adigunsps_private.product_accounts(user_id,login_email,password_hash) values
('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','fixture-a@example.test','fixture-not-used-for-authentication'),
('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','fixture-b@example.test','fixture-not-used-for-authentication');
insert into adigunsps_private.verified_sessions(session_id,user_id,expires_at) values
('aaaaaaaa-1111-4111-8111-111111111111','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',now()+interval '1 hour'),
('bbbbbbbb-1111-4111-8111-111111111111','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',now()+interval '1 hour');
