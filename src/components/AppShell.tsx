import BottomNav from "./BottomNav";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-full">
      <main className="flex-1 overflow-y-auto pb-20">
        <div className="w-full lg:max-w-[70%] mx-auto">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}
