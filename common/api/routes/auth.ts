const prefix = '/auth';
const ApiRoutes = {
  Login: prefix + '/login',
  Refresh: prefix + '/refresh',
  Register: prefix + '/register',
  Logout: prefix + '/logout',
  RequestPasswordReset: prefix + '/request-password-reset',
  ResetPassword: prefix + '/reset-password',///auth/change_password
  ChangePassword: prefix + '/change_password',///auth/change_password
  Enable2FA: prefix + '/enable_2fa',///auth/enable_2fa
  Setup2FA: prefix + '/setup_2fa',///auth/setup_2fa
  Verify2FA: prefix + '/verify_2fa',//auth/verify_2fa
  MFA: {
    Setup: prefix + '/mfa/setup',
    Enable: prefix + '/mfa/enable',
    Disable: prefix + '/mfa/disable',
    Verify: prefix + '/mfa/verify',
  }
};

export default ApiRoutes;