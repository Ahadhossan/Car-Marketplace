export type ReportTargetType = "listing" | "seller";

export type ReportReason =
  | "misleading_information"
  | "fake_listing"
  | "fraud_or_scam"
  | "wrong_price"
  | "duplicate_listing"
  | "stolen_vehicle"
  | "suspicious_seller"
  | "inappropriate_content"
  | "other";

export type ReportStatus = "pending" | "reviewed" | "resolved" | "dismissed";

export interface ReportRecord {
  id: string;
  reference: string;

  targetType: ReportTargetType;
  targetId: string;
  targetName: string;
  targetSlug?: string;

  reporterId: string;
  reporterName: string;

  reason: ReportReason;
  description: string;

  status: ReportStatus;

  reviewedBy?: string;
  reviewedAt?: string;
  resolutionNote?: string;

  createdAt: string;
  updatedAt: string;
}
