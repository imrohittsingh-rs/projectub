import Sidebar from "../components/Sidebar";
import CalendarWorkspace from "../components/calendar/CalendarWorkspace";

const Calendar = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-6 text-[#171717] sm:p-8">
        <div className="mx-auto max-w-[1180px]">
          <header className="mb-6">
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.06em]">
              Calendar
            </h1>
            <p className="mt-2 text-sm text-[#4d4d4d]">
              Schedule tasks, track deadlines, and coordinate events across your projects.
            </p>
          </header>

          <CalendarWorkspace />
        </div>
      </main>
    </div>
  );
};

export default Calendar;
