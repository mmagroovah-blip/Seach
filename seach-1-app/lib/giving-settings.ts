export type GivingSettings = {
  id: boolean;
  bank_name: string;
  account_name: string;
  account_number: string;
  account_type: string;
  branch_code: string;
  reference: string;
  snapscan_qr_url: string;
  zapper_qr_url: string;
  payfast_url: string;
  updated_at: string;
};

export type EditableGivingSettings = Omit<GivingSettings, "id" | "updated_at">;

export const EMPTY_GIVING_SETTINGS: GivingSettings = {
  id: true,
  bank_name: "",
  account_name: "",
  account_number: "",
  account_type: "",
  branch_code: "",
  reference: "",
  snapscan_qr_url: "",
  zapper_qr_url: "",
  payfast_url: "",
  updated_at: "",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasEditableFields(
  value: Record<string, unknown>,
): value is Record<string, unknown> &
  Record<keyof EditableGivingSettings, string> {
  const fields: Array<keyof EditableGivingSettings> = [
    "bank_name",
    "account_name",
    "account_number",
    "account_type",
    "branch_code",
    "reference",
    "snapscan_qr_url",
    "zapper_qr_url",
    "payfast_url",
  ];

  return fields.every((field) => typeof value[field] === "string");
}

export function parseGivingSettings(value: unknown): GivingSettings | null {
  if (!isRecord(value) || value.id !== true) {
    return null;
  }

  if (!hasEditableFields(value) || typeof value.updated_at !== "string") {
    return null;
  }

  return {
    id: true,
    bank_name: value.bank_name,
    account_name: value.account_name,
    account_number: value.account_number,
    account_type: value.account_type,
    branch_code: value.branch_code,
    reference: value.reference,
    snapscan_qr_url: value.snapscan_qr_url,
    zapper_qr_url: value.zapper_qr_url,
    payfast_url: value.payfast_url,
    updated_at: value.updated_at,
  };
}
