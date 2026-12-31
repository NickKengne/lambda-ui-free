/** The address the registry and the install commands point to. Set NEXT_PUBLIC_SITE_URL once this project has its own domain. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://lambdaui.shiplog-app.com";

/** The look of the previews, as a shadcn theme. See lib/library/theme.ts. */
export const THEME_URL = `${SITE_URL}/r/theme.json`;
