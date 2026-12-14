import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { deleteSubmission, setSubmissionStatus } from "@/lib/actions";
import { enquiryTypeLabel } from "@/lib/studio";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function InboxPage() {
  const submissions = await prisma.contactSubmission.findMany({
    orderBy: { createdAt: "desc" },
  });

  const newCount = submissions.filter((item) => item.status === "NEW").length;

  return (
    <>
      <PageHeader
        title="Inbox"
        description={`${newCount} new ${
          newCount === 1 ? "message" : "messages"
        } from the contact form. Mark messages as read or archive them.`}
        action={
          <Link className="cms-btn cms-btn-ghost" href="/contact" target="_blank">
            View contact page {"\u2197"}
          </Link>
        }
      />

      {submissions.length === 0 ? (
        <div className="cms-card">
          <p className="cms-empty">
            No messages yet. Enquiries submitted through the contact form will
            appear here.
          </p>
        </div>
      ) : (
        <div className="cms-inbox">
          {submissions.map((item) => (
            <article
              key={item.id}
              className={`cms-message${item.status === "NEW" ? " is-new" : ""}`}
            >
              <div className="cms-message-head">
                <div>
                  <h2>{item.subject || "No subject"}</h2>
                  <p className="cms-message-meta">
                    {item.name} {"\u00b7"}{" "}
                    <a href={`mailto:${item.email}`}>{item.email}</a> {"\u00b7"}{" "}
                    {dateFormat.format(item.createdAt)}
                  </p>
                  <p className="cms-message-meta">
                    {enquiryTypeLabel(item.enquiryType || "GENERAL")}
                  </p>
                </div>
                <span className={`cms-pill ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
              </div>

              <p className="cms-message-body">{item.message}</p>

              <div className="cms-message-actions">
                {item.status !== "READ" ? (
                  <form action={setSubmissionStatus}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="status" value="READ" />
                    <button className="cms-btn cms-btn-ghost" type="submit">
                      Mark read
                    </button>
                  </form>
                ) : null}

                {item.status !== "ARCHIVED" ? (
                  <form action={setSubmissionStatus}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="status" value="ARCHIVED" />
                    <button className="cms-btn cms-btn-ghost" type="submit">
                      Archive
                    </button>
                  </form>
                ) : null}

                <a
                  className="cms-btn cms-btn-ghost"
                  href={`mailto:${item.email}?subject=${encodeURIComponent(
                    item.subject ? `Re: ${item.subject}` : "Your enquiry",
                  )}`}
                >
                  Reply by email
                </a>

                <form action={deleteSubmission}>
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    className="cms-btn cms-btn-ghost cms-danger"
                    type="submit"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
