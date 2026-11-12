import { NextResponse } from "next/server";

import {
  buildReservationStatisticsWorkbook,
  reservationStatisticsExportFilename,
} from "@/app/[locale]/admin/statistika/lib/export-reservation-statistics";
import {
  getPreviousStatisticsPeriodReference,
  getReservationStatistics,
} from "@/app/[locale]/admin/statistika/lib";
import { AuthenticationError } from "@/lib/auth";

export async function GET() {
  try {
    // The export always covers the last completed period, not the current one.
    const statistics = await getReservationStatistics(
      getPreviousStatisticsPeriodReference(),
    );
    const buffer = await buildReservationStatisticsWorkbook(statistics);
    const filename = reservationStatisticsExportFilename(statistics.reportMonth);

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === "Forbidden" ? 403 : 401 },
      );
    }

    console.error("Error exporting reservation statistics:", error);
    return NextResponse.json(
      { error: "Unable to export reservation statistics." },
      { status: 500 },
    );
  }
}
