type CommunityEvidence = {
  details: string | null;
  body: string | null;
  target_kind: string;
};

export function CommunityReportEvidence({ report }: { report: CommunityEvidence }) {
  return (
    <dl>
      {report.details?.trim() && (
        <>
          <dt>
            <strong>Reporter’s explanation</strong>
          </dt>
          <dd className="whitespace-pre-wrap break-words">{report.details}</dd>
        </>
      )}
      {report.body?.trim() && (
        <>
          <dt>
            <strong>{report.target_kind === "reply" ? "Reported comment" : "Reported post"}</strong>
          </dt>
          <dd className="whitespace-pre-wrap break-words">{report.body}</dd>
        </>
      )}
    </dl>
  );
}
