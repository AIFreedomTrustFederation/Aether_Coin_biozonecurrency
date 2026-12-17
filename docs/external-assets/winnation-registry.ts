/**
 * Federation Universal Asset Registry — V7 candidate
 * Registration is separate from monetary eligibility.
 * Monetary issuance remains disabled. Fail-closed on all critical gates.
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
  antiBotEnabled?: boolean;
  pinkAntiBot?: string;
  liquidityStatus: "none" | "depleted" | "active";
  monetaryIssuanceEnabled: false;
  verificationBlock: number;
  verificationHash: string;
  notes: string;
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
  notes: "Anti-bot enabled. Administrative control unresolved. Original liquidity depleted. Fail closed. No monetary eligibility."
};

export function assertFailClosed(asset: ExternalAsset): void {
  if (asset.monetaryIssuanceEnabled !== false) {
    throw new Error("Monetary issuance must remain disabled");
  }
  if (asset.chainId !== 137) {
    throw new Error("Incorrect chain identity");
  }
  if (asset.decimals !== 18) {
    throw new Error("Incorrect decimals");
  }
  if (!asset.currentOwner || asset.currentOwner.trim() === "" || !/^0x[a-fA-F0-9]{40}$/.test(asset.currentOwner)) {
    throw new Error("Administrative authority unresolved or malformed");
  }
  if (asset.antiBotEnabled === true) {
    throw new Error("Transfer restrictions (anti-bot) enabled; unrestricted operation not verified");
  }
  if (asset.liquidityStatus !== "active") {
    throw new Error("Liquidity not verified active");
  }
  if (!asset.verificationHash || !/^0x[a-fA-F0-9]{64}$/.test(asset.verificationHash)) {
    throw new Error("Malformed or missing verification hash");
  }
  if (asset.verificationBlock <= 0) {
    throw new Error("Invalid verification block");
  }
}

export function isMonetaryEligible(_asset: ExternalAsset): boolean {
  // Explicitly never true for external assets until separate commissioning.
  return false;
}
