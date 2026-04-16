interface SegmentedControlProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

export default function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <div className="inline-flex rounded-lg bg-gray-200 dark:bg-slate-700 p-1 gap-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-150 cursor-pointer ${
            value === option
              ? 'bg-amber-400 text-slate-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-800 hover:bg-gray-300 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-600'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
