import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPKR } from "@/lib/pricing";

export const dynamic = "force-dynamic";

function parseList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch (error) {
    console.error("Could not parse customer custom-request details:", error);
    return [];
  }
}

export default async function AccountCustomRequestsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/account/sign-in?callbackUrl=%2Faccount%2Fcustom-requests");
  }

  const requests = await prisma.customRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="min-h-[65vh] bg-[#fdfaf6] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a97f43]">
          Your account
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#1d4b47]">
          My custom requests
        </h1>
        <p className="mt-2 text-sm text-[#736d65]">
          Track the status and details of your custom designs.
        </p>

        {requests.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#c98f86]/20 bg-white p-8 text-center">
            <h2 className="font-serif text-2xl font-bold text-[#1d4b47]">
              No custom requests yet
            </h2>
            <p className="mt-2 text-sm text-[#736d65]">
              Your submitted designs will appear here.
            </p>
            <Link
              href="/customize"
              className="mt-5 inline-flex rounded-full bg-[#1d4b47] px-6 py-3 text-sm font-semibold text-[#f6efe4] hover:bg-[#123330]"
            >
              Visit Custom Studio
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {requests.map((request) => {
              const colours = parseList(request.coloursJson);
              const extras = parseList(request.extrasJson);
              return (
                <article
                  key={request.id}
                  className="rounded-3xl border border-[#c98f86]/20 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-[#87622c]">
                        Reference {request.referenceCode}
                      </p>
                      <h2 className="mt-1 font-serif text-xl font-bold text-[#1d4b47]">
                        {request.productType}
                      </h2>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#f6efe4] px-3 py-1 text-xs font-semibold text-[#1d4b47]">
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[#1d4b47]">
                    Estimate: {formatPKR(request.estimatedPrice)}
                  </p>
                  <dl className="mt-4 flex flex-col gap-3 text-sm">
                    {(colours.length > 0 || request.customColourNote) && (
                      <div>
                        <dt className="text-xs font-semibold text-[#736d65]">Colours</dt>
                        <dd className="mt-0.5 text-[#232220]">
                          {[...colours, request.customColourNote].filter(Boolean).join(", ")}
                        </dd>
                      </div>
                    )}
                    {extras.length > 0 && (
                      <div>
                        <dt className="text-xs font-semibold text-[#736d65]">Details</dt>
                        <dd className="mt-0.5 text-[#232220]">{extras.join(", ")}</dd>
                      </div>
                    )}
                    {request.personalisationText && (
                      <div>
                        <dt className="text-xs font-semibold text-[#736d65]">Personalisation</dt>
                        <dd className="mt-0.5 text-[#232220]">{request.personalisationText}</dd>
                      </div>
                    )}
                    {request.notes && (
                      <div>
                        <dt className="text-xs font-semibold text-[#736d65]">Notes</dt>
                        <dd className="mt-0.5 whitespace-pre-wrap text-[#232220]">
                          {request.notes}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <p className="mt-5 border-t border-[#e8dfd1] pt-4 text-xs text-[#736d65]">
                    Submitted {request.createdAt.toLocaleDateString("en-PK")}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
