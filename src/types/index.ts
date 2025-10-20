export type UserRole = "admin" | "issuer";

export type IssuerStatus = "pending" | "approved" | "suspended";

export type UserDoc = {
  _id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: IssuerStatus;
  organization?: string;
  contactName?: string;
  contactNumber?: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CertificateField = {
  key: string;
  label: string;
  value: string;
};

export type CertificateDoc = {
  _id: string;
  issuerId: string;
  studentName: string;
  certificateId: string;
  programName: string;
  metadata: Record<string, unknown>;
  hashHex: string;
  templateId: string;
  storage: {
    key: string;
    storageType: "local" | "s3";
    mimeType: string;
    size: number;
    url?: string | null;
  };
  blockchain?: {
    transactionHash: string;
    blockNumber?: number | null;
  };
  createdAt: Date;
};

export type TemplateDoc = {
  _id: string;
  name: string;
  description?: string;
  placeholderFields: string[];
  storage: {
    key: string;
    storageType: "local" | "s3";
    mimeType: string;
    size: number;
    url?: string | null;
  };
  createdBy: string;
  createdAt: Date;
};
