import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatPKR } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const ORDER_STEPS = [
  "New",
  "Awaiting payment verification",
  "Paid",
  "In production",
  "Shipped",
  "Delivered",
] as const;

function paymentLabel(status: string) {
  if (status === "paid") return "Paid";
  if (status === "awaiting_verification") return "Awaiting verification";
  return "Unpaid";
}

export default async function AccountOrdersPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/account/sign-in?callbackUrl=%2Faccount%2Forders");
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="min-h-[65vh] bg-[#fdfaf6] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a97f43]">
          Your account
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#1d4b47]">My orders</h1>
        <p className="mt-2 text-sm text-[#736d65]">Order updates and delivery progress.</p>

        {orders.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#c98f86]/20 bg-white p-8 text-center">
            <h2 className="font-serif text-2xl font-bold text-[#1d4b47]">No orders yet</h2>
            <p className="mt-2 text-sm text-[#736d65]">
              Your orders will appear here after checkout.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex rounded-full bg-[#1d4b47] px-6 py-3 text-sm font-semibold text-[#f6efe4] hover:bg-[#123330]"
            >
              Shop Collection
            </Link>
          </div>
        ) : (
          <div className="mt-8 flex flex-col gap-5">
            {orders.map((order) => {
              const stageIndex = ORDER_STEPS.findIndex((step) => step === order.status);
              const cancelled = order.status === "Cancelled";
              return (
                <article
                  key={order.id}
                  className="rounded-3xl border border-[#c98f86]/20 bg-white p-5 shadow-sm sm:p-7"
                >
                  <div className="flex flex-col gap-3 border-b border-[#e8dfd1] pb-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-[#87622c]">Order</p>
                      <h2 className="mt-1 text-lg font-bold text-[#1d4b47]">{order.orderNumber}</h2>
                      <p className="mt-1 text-xs text-[#736d65]">
                        Placed {order.createdAt.toLocaleDateString("en-PK")}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-lg font-bold text-[#1d4b47]">{formatPKR(order.total)}</p>
                      <p className="mt-1 text-xs text-[#736d65]">
                        Payment: {paymentLabel(order.paymentStatus)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-4 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#232220]">{item.productName}</p>
                          <p className="text-xs text-[#736d65]">Quantity: {item.quantity}</p>
                        </div>
                        <p className="shrink-0 font-semibold text-[#1d4b47]">
                          {formatPKR(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 border-t border-[#e8dfd1] pt-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-semibold text-[#1d4b47]">Delivery progress</h3>
                      <span className="rounded-full bg-[#f6efe4] px-3 py-1 text-xs font-semibold text-[#1d4b47]">
                        {order.status}
                      </span>
                    </div>
                    {cancelled ? (
                      <p className="mt-3 text-sm text-[#8c5249]">This order was cancelled.</p>
                    ) : (
                      <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                        {ORDER_STEPS.map((step, index) => {
                          const complete = stageIndex >= 0 && index <= stageIndex;
                          return (
                            <li key={step} className="flex items-start gap-2">
                              <span
                                aria-hidden="true"
                                className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                                  complete ? "bg-[#1d4b47]" : "bg-[#e8dfd1]"
                                }`}
                              />
                              <span
                                className={`text-xs ${
                                  complete ? "font-semibold text-[#1d4b47]" : "text-[#8b8278]"
                                }`}
                              >
                                {step}
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
