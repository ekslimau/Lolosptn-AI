/** Coretan pensil di bawah judul; digambar saat judul masuk layar (pageMotion). */
export function PencilLine() {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 10" className="mt-1 block h-2.5 w-40 text-fg">
      <path
        data-fx="line"
        d="M3 7C38 3 92 8 157 3"
        pathLength={1}
        strokeDasharray={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}
