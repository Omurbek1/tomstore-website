import ProfilePage from "@sections/profile/ProfilePage";
import { getStorefrontConfig } from "@utils/__api__/storefront";

export const revalidate = 60;

export default async function Page() {
  const config = await getStorefrontConfig().catch(() => null);
  return <ProfilePage bonus={config?.bonus ?? null} />;
}
