"use client";

type FunRatingPickerProps = {
  value: number;
  onChange: (value: number) => void;
};

export function FunRatingPicker({ value, onChange }: FunRatingPickerProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-base-content/70">
        Rate from 1 (Terrible Time) to 10 (Best Time Ever)
      </p>
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={`btn btn-sm min-w-[2.25rem] ${
              value === n ? "btn-primary" : "btn-outline btn-primary"
            }`}
            onClick={() => onChange(n)}
            aria-label={`Fun rating ${n}`}
            aria-pressed={value === n}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-base-content/60">
        <span>Terrible Time</span>
        <span className="badge badge-primary badge-sm">{value} / 10</span>
        <span>Best Time Ever</span>
      </div>
    </div>
  );
}
