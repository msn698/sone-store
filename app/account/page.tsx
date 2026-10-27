import type { Metadata } from "next";
import { AccountPage } from "@/components/account/account-page";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default function Account() {
  return (
    <div className="shell pb-8 pt-10 sm:pt-14">
      <h1 className="display-l mb-10">Your account</h1>
      <AccountPage />
    </div>
  );
}
