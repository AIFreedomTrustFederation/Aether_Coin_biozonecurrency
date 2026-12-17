/**
 * Federation Universal Asset Registry — V8 candidate
 * Registration ≠ monetary eligibility.
 * isMonetaryEligible() always returns false.
 * Fail-closed on missing, malformed, or unverified evidence.
 */

export interface ExternalAsset {
  assetId: string;
  network: string;
  chainId: number;
  contractAddress: string;
  symbol: string;
  name: string;
  decimals: number;
  totalSupplyRaw: string;
  provenance: string;
  currentOwner: string;
  antiBotEnabled?: boolean | null;
  pinkAntiBot?: string;
  liquidityStatus: "none" | "depleted" | "active" | "unverified";
  monetaryIssuanceEnabled: false;
  verificationBlock: number;
  verificationHash: string;
  notes: string;
  poolAddress?: string;
  positionId?: string;
  reservesVerified?: boolean;
  adminControlEvidence?: string;
}

export const WIN_NATION: ExternalAsset = {
  assetId: "polygon-winnation-win",
  network: "polygon",
  chainId: 137,
  contractAddress: "0x1e4b251C9939C332BBEc0B54f48F3a455643aA8E",
  symbol: "WIN",
  name: "WinNation",
  decimals: 18,
  totalSupplyRaw: "9000000000000000000000000000000",
  provenance: "PinkSale AntiBotStandardToken (origin confirmed; control unresolved)",
  currentOwner: "0x99834733c91aae2f5bb0725105c9e843cb297a27",
  antiBotEnabled: true,
  pinkAntiBot: "0x56a79881b65B03F27b088B753B6c128485642FC3",
  liquidityStatus: "depleted",
  monetaryIssuanceEnabled: false,
  verificationBlock: 99168018,
  verificationHash: "0x78d12e7b6be8dca9d3e3b990d768b6d470918ade27b51165b5de7751e76c2d44",
  notes: "Anti-bot enabled. Administrative control unresolved. Original liquidity depleted. Fail closed. No monetary eligibility.",
  reservesVerified: false
};

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
const CANONICAL_WIN = "0x1e4b251C9939C332BBEc0B54f48F3a455643aA8E".toLowerCase();
const CANONICAL_SUPPLY = "9000000000000000000000000000000";

function isValidAddress(addr: unknown): addr is string {
  return typeof addr === "string" && /^0x[a-fA-F0-9]{40}$/.test(addr) && addr.toLowerCase() !== ZERO_ADDRESS;
}

function isValidHash(h: unknown): h is string {
  return typeof h === "string" && /^0x[a-fA-F0-9]{64}$/.test(h);
}

function isSafePositiveInteger(n: unknown): n is number {
  return typeof n === "number" && Number.isSafeInteger(n) && n > 0 && Number.isFinite(n);
}

export function assertFailClosed(asset: ExternalAsset): void {
  if (asset.monetaryIssuanceEnabled !== false) {
    throw new Error("Monetary issuance must remain disabled");
  }
  if (asset.network !== "polygon") {
    throw new Error("Incorrect network");
  }
  if (asset.chainId !== 137) {
    throw new Error("Incorrect chain identity");
  }
  if (!isValidAddress(asset.contractAddress) || asset.contractAddress.toLowerCase() !== CANONICAL_WIN) {
    throw new Error("Contract address mismatch or invalid");
  }
  if (asset.assetId !== "polygon-winnation-win") {
    throw new Error("Asset identity mismatch");
  }
  if (asset.decimals !== 18) {
    throw new Error("Incorrect decimals");
  }
  if (asset.totalSupplyRaw !== CANONICAL_SUPPLY) {
    throw new Error("Supply mismatch");
  }
  if (!isValidAddress(asset.currentOwner)) {
    throw new Error("Administrative authority unresolved, malformed, or zero address");
  }
  if (!asset.adminControlEvidence || typeof asset.adminControlEvidence !== "string" || asset.adminControlEvidence.length < 32) {
    throw new Error("Independent administrative-control evidence required");
  }
  if (asset.antiBotEnabled !== false) {
    throw new Error("Anti-bot state missing, true, or unverified; unrestricted transfers not established");
  }
  if (asset.liquidityStatus !== "active") {
    throw new Error("Liquidity not verified active");
  }
  if (!isValidAddress(asset.poolAddress)) {
    throw new Error("Verified pool address required");
  }
  if (!asset.reservesVerified) {
    throw new Error("Reserves and position ownership not verified");
  }
  if (!isValidHash(asset.verificationHash)) {
    throw new Error("Malformed or missing verification hash");
  }
  if (!isSafePositiveInteger(asset.verificationBlock)) {
    throw new Error("Verification block must be a finite positive safe integer");
  }
}

export function isMonetaryEligible(_asset: ExternalAsset): boolean {
  return false;
}

export function isTransferReady(asset: ExternalAsset): boolean {
  try {
    assertFailClosed(asset);
    return true;
  } catch {
    return false;
  }
}
