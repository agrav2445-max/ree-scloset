type FilterOption = {
    id: string;
    label: string;
    count?: number;
};

interface ListFilterBarProps {
    options: FilterOption[];
    value: string;
    onChange: (id: string) => void;
    className?: string;
}

/** Compact chip filters for Admin / Staff list tables */
export default function ListFilterBar({ options, value, onChange, className = "" }: ListFilterBarProps) {
    return (
        <div className={`flex flex-wrap items-center gap-2 ${className}`}>
            {options.map((opt) => {
                const active = value === opt.id;
                return (
                    <button
                        key={opt.id}
                        type="button"
                        onClick={() => onChange(opt.id)}
                        className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-colors ${
                            active
                                ? "bg-primary text-white border-primary shadow-sm shadow-primary/20"
                                : "bg-white text-gray-500 border-gray-200 hover:border-primary/30 hover:text-primary"
                        }`}
                    >
                        {opt.label}
                        {typeof opt.count === "number" && (
                            <span
                                className={`min-w-[1.15rem] h-4 px-1 rounded-full text-[9px] flex items-center justify-center ${
                                    active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
                                }`}
                            >
                                {opt.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
