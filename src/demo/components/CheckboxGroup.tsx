// A fieldset of checkboxes with a visible legend; each box is a 44px target.
export function CheckboxGroup<V extends string>({
  legend,
  options,
  selected,
  onToggle,
}: {
  legend: string;
  options: { value: V; label: string }[];
  selected: V[];
  onToggle: (value: V) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-x-4">
        {options.map((o) => (
          <label key={o.value} className="inline-flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={selected.includes(o.value)}
              onChange={() => onToggle(o.value)}
              className="h-5 w-5 accent-crimson"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
