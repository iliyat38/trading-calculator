import RiskCalculator from "@/components/RiskCalculator";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#eef1f8] bg-[radial-gradient(circle_at_top_left,#dbe1ff,transparent_55%)] p-3 font-[family-name:var(--font-geist-sans)] text-[#141a33] dark:bg-[#0a0d1a] dark:bg-[radial-gradient(circle_at_top_left,#1b2250,transparent_55%)] dark:text-[#e8ebf7] sm:p-6 lg:p-10">
      <RiskCalculator />
    </main>
  );
}