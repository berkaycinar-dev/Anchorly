import { PROJECT_COLOR_KEYS } from "../../utils/projectHelpers";

function ProjectColorPicker({ projectId, value, onChange, t }) {
  return (
    <fieldset className="project-color-picker">
      <legend className="visually-hidden">{t.projectColorLegend}</legend>
      {PROJECT_COLOR_KEYS.map((colorKey) => (
        <label
          key={colorKey}
          className="project-color-swatch"
          data-color={colorKey}
          title={t.projectColorNames[colorKey]}
        >
          <input
            type="radio"
            className="visually-hidden"
            name={`project-color-${projectId}`}
            value={colorKey}
            checked={value === colorKey}
            onChange={() => onChange(colorKey)}
          />
          <span className="visually-hidden">
            {t.projectColorNames[colorKey]}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export default ProjectColorPicker;
