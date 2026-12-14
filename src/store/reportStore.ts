import { create } from "zustand";
import { persist } from "zustand/middleware";

import type {
  ReportRecord,
  ReportReason,
  ReportStatus,
  ReportTargetType,
} from "../types/report";

interface CreateReportInput {
  targetType: ReportTargetType;
  targetId: string;
  targetName: string;
  targetSlug?: string;
  reporterId: string;
  reporterName: string;
  reason: ReportReason;
  description: string;
}

interface ReportState {
  reports: ReportRecord[];

  createReport: (input: CreateReportInput) => {
    success: boolean;
    message: string;
    report?: ReportRecord;
  };

  updateReportStatus: (
    reportId: string,
    status: ReportStatus,
    reviewedBy: string,
    resolutionNote?: string,
  ) => boolean;

  getReportsByReporter: (reporterId: string) => ReportRecord[];
  getReportsByTarget: (
    targetType: ReportTargetType,
    targetId: string,
  ) => ReportRecord[];
}

const VALID_REASONS: ReportReason[] = [
  "misleading_information",
  "fake_listing",
  "fraud_or_scam",
  "wrong_price",
  "duplicate_listing",
  "stolen_vehicle",
  "suspicious_seller",
  "inappropriate_content",
  "other",
];

const VALID_STATUSES: ReportStatus[] = [
  "pending",
  "reviewed",
  "resolved",
  "dismissed",
];

const VALID_TARGET_TYPES: ReportTargetType[] = ["listing", "seller"];

function isValidReport(value: unknown): value is ReportRecord {
  if (!value || typeof value !== "object") return false;

  const report = value as ReportRecord;

  return (
    typeof report.id === "string" &&
    typeof report.reference === "string" &&
    VALID_TARGET_TYPES.includes(report.targetType) &&
    typeof report.targetId === "string" &&
    typeof report.targetName === "string" &&
    typeof report.reporterId === "string" &&
    typeof report.reporterName === "string" &&
    VALID_REASONS.includes(report.reason) &&
    typeof report.description === "string" &&
    VALID_STATUSES.includes(report.status) &&
    typeof report.createdAt === "string" &&
    typeof report.updatedAt === "string"
  );
}

function createReportId() {
  return `report-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createReportReference() {
  return `ANR-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export const useReportStore = create<ReportState>()(
  persist(
    (set, get) => ({
      reports: [],

      createReport: (input) => {
        const targetId = input.targetId.trim();
        const reporterId = input.reporterId.trim();
        const targetName = input.targetName.trim();
        const reporterName = input.reporterName.trim();
        const description = input.description.trim();

        if (!targetId || !reporterId || !targetName || !reporterName) {
          return {
            success: false,
            message: "Required report information is missing.",
          };
        }

        if (!VALID_TARGET_TYPES.includes(input.targetType)) {
          return {
            success: false,
            message: "Invalid report target.",
          };
        }

        if (!VALID_REASONS.includes(input.reason)) {
          return {
            success: false,
            message: "Please select a valid report reason.",
          };
        }

        if (!description) {
          return {
            success: false,
            message: "Please provide a report description.",
          };
        }

        if (description.length > 2000) {
          return {
            success: false,
            message: "Description cannot exceed 2000 characters.",
          };
        }

        const duplicate = get().reports.some(
          (report) =>
            report.reporterId === reporterId &&
            report.targetType === input.targetType &&
            report.targetId === targetId &&
            report.status !== "dismissed",
        );

        if (duplicate) {
          return {
            success: false,
            message: "You have already reported this item.",
          };
        }

        const now = new Date().toISOString();

        const report: ReportRecord = {
          id: createReportId(),
          reference: createReportReference(),

          targetType: input.targetType,
          targetId,
          targetName,
          ...(input.targetSlug ? { targetSlug: input.targetSlug } : {}),

          reporterId,
          reporterName,

          reason: input.reason,
          description,

          status: "pending",

          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          reports: [report, ...state.reports],
        }));

        return {
          success: true,
          message: "Report submitted successfully.",
          report,
        };
      },

      updateReportStatus: (reportId, status, reviewedBy, resolutionNote) => {
        if (!VALID_STATUSES.includes(status) || !reviewedBy.trim()) {
          return false;
        }

        const reportExists = get().reports.some(
          (report) => report.id === reportId,
        );

        if (!reportExists) return false;

        const now = new Date().toISOString();

        set((state) => ({
          reports: state.reports.map((report) =>
            report.id === reportId
              ? {
                  ...report,
                  status,
                  reviewedBy: reviewedBy.trim(),
                  reviewedAt: now,
                  resolutionNote: resolutionNote?.trim() || undefined,
                  updatedAt: now,
                }
              : report,
          ),
        }));

        return true;
      },

      getReportsByReporter: (reporterId) =>
        get().reports.filter((report) => report.reporterId === reporterId),

      getReportsByTarget: (targetType, targetId) =>
        get().reports.filter(
          (report) =>
            report.targetType === targetType && report.targetId === targetId,
        ),
    }),
    {
      name: "autonest-reports-storage",

      partialize: (state) => ({
        reports: state.reports,
      }),

      merge: (persistedState, currentState) => {
        const persisted = persistedState as { reports?: unknown } | undefined;

        const reports = Array.isArray(persisted?.reports)
          ? persisted.reports.filter(isValidReport)
          : [];

        return {
          ...currentState,
          reports,
        };
      },
    },
  ),
);
