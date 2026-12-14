export function ChoiceField({
  label,
  name,
  options,
  value,
  defaultValue,
  onChange,
  registration,
  required = false,
  disabled = false,
  error,
  className = '',
}) {
  const controlled = value !== undefined;

  return (
    <fieldset className={'choice-field ' + className}>
      <legend>{label}</legend>
      <div className="choice-options">
        {options.map((option) => (
          <label className="choice-option" key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={controlled ? value === option.value : undefined}
              defaultChecked={!controlled && defaultValue === option.value}
              onChange={onChange ?? registration?.onChange}
              onBlur={registration?.onBlur}
              ref={registration?.ref}
              required={required}
              disabled={disabled}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && <span className="form-error" role="alert">{error}</span>}
    </fieldset>
  );
}
