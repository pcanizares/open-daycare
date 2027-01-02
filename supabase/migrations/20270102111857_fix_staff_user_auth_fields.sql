update auth.users
set
  confirmation_token = '',
  recovery_token = '',
  email_change_token_new = '',
  email_change_token_current = '',
  email_change = '',
  phone = '',
  phone_change = '',
  phone_change_token = '',
  reauthentication_token = '',
  email_change_confirm_status = 0,
  is_sso_user = false,
  is_anonymous = false
where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid;
