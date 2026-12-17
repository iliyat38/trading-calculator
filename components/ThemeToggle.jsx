"use client";

export default function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full cursor-pointer hover:bg-[#e2e6f5] bg-[#eef1f8] dark:hover:bg-[#2b3254] dark:bg-[#0e1224]"
    >
      <span className="dark:hidden">D</span>
      <span className="hidden dark:inline">L</span>
    </button>
  );
}
