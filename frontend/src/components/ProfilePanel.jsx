import Icon from './Icon';

function Field({ label, icon, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-[11px] font-medium text-ink-500 uppercase tracking-wide flex items-center gap-1.5 mb-1.5">
        {icon && <Icon name={icon} className="w-3.5 h-3.5" />}
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field"
      />
    </div>
  );
}

export default function ProfilePanel({ profile, onChange }) {
  const update = (field, value) => onChange({ ...profile, [field]: value });
  const parseList = (str) => str.split(',').map((s) => s.trim()).filter(Boolean);

  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
          <Icon name="user" className="w-4 h-4 text-brand-600" />
        </div>
        <h3 className="font-semibold text-ink-800">Your Profile</h3>
      </div>
      <div className="space-y-3.5">
        <Field
          label="Degree Program"
          icon="book"
          value={profile.degree || ''}
          onChange={(v) => update('degree', v)}
          placeholder="B.S. Computer Science"
        />
        <Field
          label="Interests"
          icon="sparkles"
          value={(profile.interests || []).join(', ')}
          onChange={(v) => update('interests', parseList(v))}
          placeholder="machine learning, cloud"
        />
        <Field
          label="Skills"
          icon="trending"
          value={(profile.skills || []).join(', ')}
          onChange={(v) => update('skills', parseList(v))}
          placeholder="python, programming"
        />
        <Field
          label="Completed Courses"
          icon="shield"
          value={(profile.pastCourses || []).join(', ')}
          onChange={(v) => update('pastCourses', parseList(v))}
          placeholder="CS101, MATH101"
        />
      </div>
      <p className="text-[11px] text-ink-400 mt-4">
        Used for personalized course recommendations.
      </p>
    </div>
  );
}
