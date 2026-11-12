import Link from "next/link";
import Image from "next/image";
import { requireAdminPage } from "@/lib/auth";
import { labelCourts, listCourts, serbianCourtLabel } from "@/lib/courts";
import BookingWizard from "@/app/[locale]/rezervacija/BookingWizard";

export default async function NewAdminReservationPage() {
  await requireAdminPage();
  const courts = labelCourts(await listCourts(), serbianCourtLabel);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 md:py-20 relative overflow-hidden flex flex-col items-center">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-padel-blue/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-primary-orange/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="mb-12 flex flex-col items-center">
          <Link href="/" className="flex items-center gap-3 mb-10 group">
            <Image
              src="/icon.jpg"
              alt="Logo"
              width={32}
              height={32}
              className="w-8 h-8 rounded-xl object-cover border border-white/10 shadow-2xl"
            />
            <span className="font-display font-black text-xl tracking-tighter text-white">
              PADEL{" "}
              <span className="text-padel-blue group-hover:text-primary-orange transition-colors">
                GRAVITY
              </span>
            </span>
          </Link>

          <div className="w-full flex items-center justify-between">
            <Link
              href="/admin?tab=reservations"
              className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-colors"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:-translate-x-1 transition-transform"
              >
                <path d="M19 12H5m7-7-7 7 7 7" />
              </svg>
              Rezervacije
            </Link>
            <h1 className="text-2xl font-display font-black text-white uppercase tracking-tight">
              Nova <span className="text-primary-orange">Rezervacija</span>
            </h1>
            <div className="w-24 hidden md:block" />
          </div>
        </div>

        <BookingWizard
          mode="admin"
          defaultName=""
          defaultPhone=""
          defaultEmail=""
          courts={courts}
          isAuthenticated
        />
      </div>
    </main>
  );
}
