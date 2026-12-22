import { formatAuditDate } from "../utils/formatAuditDate";
import "./AuditMetadata.css";

type AuditMetadataProps = {
  createdBy: string | null;
  createdDate: string | null;
  updatedBy: string | null;
  updatedDate: string | null;
};

export default function AuditMetadata({
  createdBy,
  createdDate,
  updatedBy,
  updatedDate,
}: AuditMetadataProps) {
  return (
    <section aria-label="Audit information" className="audit-metadata">
      <div className="audit-metadata__entry">
        <div>
          <span className="audit-metadata__label">Created date</span>
          <time dateTime={createdDate ?? undefined}>
            {formatAuditDate(createdDate)}
          </time>
        </div>
        <div>
          <span className="audit-metadata__label">Created by</span>
          <span className="audit-metadata__actor">
            {createdBy ?? "Not recorded"}
          </span>
        </div>
      </div>
      <div className="audit-metadata__entry">
        <div>
          <span className="audit-metadata__label">Updated date</span>
          <time dateTime={updatedDate ?? undefined}>
            {formatAuditDate(updatedDate)}
          </time>
        </div>
        <div>
          <span className="audit-metadata__label">Updated by</span>
          <span className="audit-metadata__actor">
            {updatedBy ?? "Not recorded"}
          </span>
        </div>
      </div>
    </section>
  );
}
