export default function HubDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#fbfbfb] px-4 py-10 lg:px-5">
      <div className="mx-auto max-w-[1180px]">{children}</div>
    </div>
  );
}
