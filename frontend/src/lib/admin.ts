/** 管理用 API（/api/push/send, /api/push/daily, /api/metrics/summary）の認証 */
export function isAuthorizedAdminRequest(request: Request) {
  const header = request.headers.get("authorization");
  const secrets = [
    process.env.PUSH_ADMIN_SECRET,
    process.env.CRON_SECRET,
  ].filter((secret): secret is string => Boolean(secret));
  return secrets.some((secret) => header === `Bearer ${secret}`);
}
