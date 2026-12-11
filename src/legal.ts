/**
 * The provider details for the Impressum and the Datenschutzerklärung.
 *
 * The postal address never lives in this public repo: the build reads it from
 * IMPRINT_ADDRESS, with lines separated by " | ", for example
 * `IMPRINT_ADDRESS="c/o Adressservice GmbH | Musterweg 1 | 20095 Hamburg"`.
 * Set it in a git-ignored .env file locally and as a GitHub Actions secret
 * for deploys (docs/deploy.md).
 * Without it, the pages show bracketed placeholders and say so.
 */
const configured = (import.meta.env["IMPRINT_ADDRESS"] as string | undefined)?.trim();

export const PROVIDER = {
  name: "Alex Kuchar",
  addressLines: configured
    ? configured.split("|").map((line) => line.trim()).filter(Boolean)
    : ["[Straße und Hausnummer]", "[Postleitzahl und Ort]"],
  country: "Deutschland",
  /** True while the address is a placeholder. */
  addressIsPlaceholder: !configured,
} as const;
