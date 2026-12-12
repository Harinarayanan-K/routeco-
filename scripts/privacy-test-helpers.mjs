// Other browser suites exercise a returning visitor who has allowed preferences.
export async function acceptPrivacy(page) {
  await page.locator("#initial-loader").waitFor({ state: "detached" });
  const banner = page.locator(".privacy-banner");
  if (await banner.isVisible()) {
    await banner.getByRole("button", { name: "Accept", exact: true }).click();
  }
}
