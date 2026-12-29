import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Crop,
  ImagePlus,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { ImageEditorModal, type AspectKey } from './ImageEditorModal';
import { ReorderButtons, ReorderItem, useSmoothReorder } from './ReorderList';
import { useToast } from './Toast';
import { api } from '../lib/api';
import type {
  Achievement,
  AchievementPayload,
  Certification,
  CertificationPayload,
  Education,
  EducationPayload,
  Experience,
  ExperiencePayload,
} from '../types';

const inputCls = 'mt-1 w-full rounded-xl dark-input px-3.5 py-2.5 text-sm';
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-400';

// ======================== EXPERIENCE SECTION ========================
const emptyExp: ExperiencePayload = {
  title: '',
  company: '',
  employment_type: 'Internship',
  location: '',
  location_type: 'Hybrid',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
  skills: [],
  logo_url: '',
  image_url: '',
  sort_order: 0,
};

export function ExperienceManager({
  items,
  onRefresh,
  onOrderChange,
}: {
  items: Experience[];
  onRefresh: () => Promise<void>;
  onOrderChange?: (nextItems: Experience[]) => void;
}) {
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ExperiencePayload>(emptyExp);
  const [skillsText, setSkillsText] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editor, setEditor] = useState<{
    file?: File | null;
    sourceUrl?: string | null;
    target: 'logo' | 'photo';
  } | null>(null);

  const persistExpOrder = useCallback(async (ids: number[]) => {
    await api.reorderItems('experiences', ids);
  }, []);
  const handleExpOrderError = useCallback(
    (err: unknown) => showToast(err instanceof Error ? err.message : 'Reorder failed', 'error'),
    [showToast],
  );
  const {
    items: orderedItems,
    containerRef: listRef,
    movedId,
    savingOrder: reordering,
    move: handleReorder,
  } = useSmoothReorder(items, persistExpOrder, handleExpOrderError, onOrderChange);

  const handleSelectFile = (e: ChangeEvent<HTMLInputElement>, target: 'logo' | 'photo') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditor({ file, target });
    e.target.value = '';
  };

  const handleEditorSave = async (editedFile: File) => {
    const target = editor?.target;
    setEditor(null);
    if (!target) return;

    if (target === 'logo') {
      setUploadingLogo(true);
      try {
        const { url } = await api.uploadExperienceLogo(editedFile);
        setForm((prev) => ({ ...prev, logo_url: url }));
        showToast('Logo saved');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Logo upload failed', 'error');
      } finally {
        setUploadingLogo(false);
      }
      return;
    }

    setUploadingPhoto(true);
    try {
      const { url } = await api.uploadExperienceImage(editedFile);
      setForm((prev) => ({ ...prev, image_url: url }));
      showToast('Experience photo saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Photo upload failed', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyExp, sort_order: items.length + 1 });
    setSkillsText('');
    setFormOpen(true);
  };

  const openEdit = (item: Experience) => {
    setEditingId(item.id);
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = item;
    setForm({ ...rest, logo_url: rest.logo_url ?? '', image_url: rest.image_url ?? '' });
    setSkillsText(rest.skills.join(', '));
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload: ExperiencePayload = {
      ...form,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editingId) {
        await api.updateExperience(editingId, payload);
        showToast('Experience updated');
      } else {
        await api.createExperience(payload);
        showToast('Experience added');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save experience', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Experience) => {
    if (!window.confirm(`Delete experience "${item.title}" at ${item.company}?`)) return;
    try {
      await api.deleteExperience(item.id);
      showToast('Experience deleted');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete experience', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">Experience</h2>
          <p className="text-xs text-slate-400">Use ↑ / ↓ arrows to customize display order.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Experience
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-3xl cloud-card p-6 space-y-4 border-sky-400/40">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-100">
              {editingId ? 'Edit Experience' : 'Add Experience'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Title / Role</label>
              <input
                className={inputCls}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Data Analyst Intern"
                required
              />
            </div>
            <div>
              <label className={labelCls}>Company / Organization</label>
              <input
                className={inputCls}
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g. HMTC ITS"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Type</label>
              <select
                className={inputCls}
                value={form.employment_type}
                onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
              >
                <option value="Internship">Internship</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Freelance">Freelance</option>
                <option value="Organization">Organization</option>
                <option value="Committee">Committee</option>
                <option value="Research">Research</option>
                <option value="Teaching Assistant">Teaching Assistant</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input
                className={inputCls}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Surabaya, Indonesia"
              />
            </div>
            <div>
              <label className={labelCls}>Mode</label>
              <select
                className={inputCls}
                value={form.location_type}
                onChange={(e) => setForm({ ...form, location_type: e.target.value })}
              >
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Remote">Remote</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 items-end">
            <div>
              <label className={labelCls}>Start Date</label>
              <input
                className={inputCls}
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                placeholder="e.g. Jun 2025"
              />
            </div>
            <div>
              <label className={labelCls}>End Date</label>
              <input
                className={inputCls}
                value={form.end_date}
                disabled={form.is_current}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                placeholder={form.is_current ? 'Present' : 'e.g. Aug 2025'}
              />
            </div>
            <label className="inline-flex items-center gap-2 pb-2.5 text-sm font-medium text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_current}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_current: e.target.checked,
                    end_date: e.target.checked ? 'Present' : '',
                  })
                }
                className="h-4 w-4 rounded border-slate-600 accent-sky-400"
              />
              Currently active
            </label>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              rows={3}
              className={inputCls}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div>
            <label className={labelCls}>Skills Used (comma separated)</label>
            <input
              className={inputCls}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Python, SQL, Pandas, Excel"
            />
          </div>

          {/* Organization / Company Logo */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className={labelCls}>Organization / Company Logo</label>
              <div className="flex items-center gap-2">
                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => setEditor({ sourceUrl: form.logo_url, target: 'logo' })}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                  >
                    <Crop className="h-3.5 w-3.5" /> Edit / Crop
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleSelectFile(e, 'logo')}
                    disabled={uploadingLogo}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {form.logo_url && (
                <div className="relative w-fit shrink-0">
                  <img
                    src={form.logo_url}
                    alt="Logo preview"
                    className="h-14 w-14 rounded-xl border border-slate-700 bg-white object-contain p-1"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logo_url: '' })}
                    className="absolute -right-2 -top-2 rounded-full border border-slate-700 bg-slate-950 p-0.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                    aria-label="Remove logo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <input
                className={inputCls}
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                placeholder="Upload JPG/PNG/WEBP or paste logo URL"
              />
            </div>
          </div>

          {/* Experience / Organization Documentation Photo */}
          <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className={labelCls}>Organization / Experience Photo (optional)</label>
              <div className="flex items-center gap-2">
                {form.image_url && (
                  <button
                    type="button"
                    onClick={() => setEditor({ sourceUrl: form.image_url, target: 'photo' })}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                  >
                    <Crop className="h-3.5 w-3.5" /> Edit / Crop
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleSelectFile(e, 'photo')}
                    disabled={uploadingPhoto}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            {form.image_url && (
              <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
                <img
                  src={form.image_url}
                  alt="Experience preview"
                  className="h-44 w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, image_url: '' })}
                  className="absolute right-2 top-2 rounded-full bg-slate-950/80 p-1.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                  aria-label="Remove photo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            <input
              className={inputCls}
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="Upload documentation photo or paste an image URL"
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingLogo || uploadingPhoto}
              className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Experience'}
            </button>
          </div>
        </form>
      )}

      <div ref={listRef} className="grid gap-4">
        {orderedItems.map((item, idx) => (
          <ReorderItem key={item.id} id={item.id} highlighted={movedId === item.id}>
            <div className="flex flex-col gap-3 rounded-2xl cloud-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <ReorderButtons
                  index={idx}
                  total={orderedItems.length}
                  busy={reordering}
                  onMove={(d) => handleReorder(idx, d)}
                />
              {item.logo_url && (
                <img
                  src={item.logo_url}
                  alt={item.company}
                  className="h-11 w-11 shrink-0 rounded-xl border border-slate-700 bg-white object-contain p-1"
                />
              )}
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-11 w-16 shrink-0 rounded-lg border border-slate-700 object-cover hidden sm:block"
                />
              )}
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-slate-100 truncate">
                  {item.title}
                </h3>
                <p className="text-xs font-medium text-slate-300">
                  {item.company} &middot; {item.employment_type}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.start_date} &ndash; {item.is_current ? 'Present' : item.end_date}
                  {item.location ? ` · ${item.location}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
            </div>
          </ReorderItem>
        ))}
        {orderedItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            No experience entries yet.
          </div>
        )}
      </div>

      <ImageEditorModal
        file={editor?.file ?? null}
        sourceUrl={editor?.sourceUrl ?? null}
        title={
          editor?.target === 'logo'
            ? 'Edit Organization Logo'
            : 'Edit Experience Photo'
        }
        defaultAspect={(editor?.target === 'logo' ? '1:1' : '16:9') as AspectKey}
        defaultFit={editor?.target === 'logo' ? 'fit' : 'cover'}
        defaultBackdrop={editor?.target === 'logo' ? 'white' : 'dark'}
        onCancel={() => setEditor(null)}
        onSave={handleEditorSave}
      />
    </div>
  );
}

// ======================== EDUCATION SECTION ========================
const emptyEdu: EducationPayload = {
  institution: '',
  degree: '',
  field_of_study: '',
  start_date: '',
  end_date: '',
  is_current: false,
  gpa: '',
  location: '',
  activities_societies: '',
  description: '',
  logo_url: '',
  sort_order: 0,
};

export function EducationManager({
  items,
  onRefresh,
  onOrderChange,
}: {
  items: Education[];
  onRefresh: () => Promise<void>;
  onOrderChange?: (nextItems: Education[]) => void;
}) {
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EducationPayload>(emptyEdu);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [editor, setEditor] = useState<{
    file?: File | null;
    sourceUrl?: string | null;
  } | null>(null);

  const persistEduOrder = useCallback(async (ids: number[]) => {
    await api.reorderItems('educations', ids);
  }, []);
  const handleEduOrderError = useCallback(
    (err: unknown) => showToast(err instanceof Error ? err.message : 'Reorder failed', 'error'),
    [showToast],
  );
  const {
    items: orderedItems,
    containerRef: listRef,
    movedId,
    savingOrder: reordering,
    move: handleReorder,
  } = useSmoothReorder(items, persistEduOrder, handleEduOrderError, onOrderChange);

  const handleLogoSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditor({ file });
    e.target.value = '';
  };

  const handleLogoUpload = async (editedFile: File) => {
    setEditor(null);
    setUploadingLogo(true);
    try {
      const { url } = await api.uploadEducationLogo(editedFile);
      setForm((prev) => ({ ...prev, logo_url: url }));
      showToast('Institution logo saved');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Logo upload failed', 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyEdu, sort_order: items.length + 1 });
    setFormOpen(true);
  };

  const openEdit = (item: Education) => {
    setEditingId(item.id);
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = item;
    setForm({ ...rest, logo_url: rest.logo_url ?? '' });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.updateEducation(editingId, form);
        showToast('Education updated');
      } else {
        await api.createEducation(form);
        showToast('Education added');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save education', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Education) => {
    if (!window.confirm(`Delete education "${item.institution}"?`)) return;
    try {
      await api.deleteEducation(item.id);
      showToast('Education deleted');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete education', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">Education</h2>
          <p className="text-xs text-slate-400">Use ↑ / ↓ arrows to customize display order.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Education
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-3xl cloud-card p-6 space-y-4 border-sky-400/40">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-100">
              {editingId ? 'Edit Education' : 'Add Education'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelCls}>School / University</label>
              <input
                className={inputCls}
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                placeholder="Institut Teknologi Sepuluh Nopember (ITS)"
                required
              />
            </div>
            <div>
              <label className={labelCls}>Degree</label>
              <input
                className={inputCls}
                value={form.degree}
                onChange={(e) => setForm({ ...form, degree: e.target.value })}
                placeholder="Bachelor of Engineering (S1)"
              />
            </div>
            <div>
              <label className={labelCls}>Field of Study</label>
              <input
                className={inputCls}
                value={form.field_of_study}
                onChange={(e) => setForm({ ...form, field_of_study: e.target.value })}
                placeholder="Informatics Engineering (Teknik Informatika)"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4 items-end">
            <div>
              <label className={labelCls}>Start Year / Date</label>
              <input
                className={inputCls}
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                placeholder="2023"
              />
            </div>
            <div>
              <label className={labelCls}>End Year / Date</label>
              <input
                className={inputCls}
                value={form.end_date}
                disabled={form.is_current}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                placeholder={form.is_current ? 'Present' : '2027'}
              />
            </div>
            <div>
              <label className={labelCls}>GPA / Grade (optional)</label>
              <input
                className={inputCls}
                value={form.gpa}
                onChange={(e) => setForm({ ...form, gpa: e.target.value })}
              />
            </div>
            <label className="inline-flex items-center gap-2 pb-2.5 text-sm font-medium text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_current}
                onChange={(e) =>
                  setForm({
                    ...form,
                    is_current: e.target.checked,
                    end_date: e.target.checked ? 'Present' : '',
                  })
                }
                className="h-4 w-4 rounded border-slate-600 accent-sky-400"
              />
              Currently studying
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Location</label>
              <input
                className={inputCls}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Surabaya, Indonesia"
              />
            </div>
            <div>
              <label className={labelCls}>Activities &amp; Societies</label>
              <input
                className={inputCls}
                value={form.activities_societies}
                onChange={(e) => setForm({ ...form, activities_societies: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              rows={3}
              className={inputCls}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0B1120]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className={labelCls}>School / Campus Logo (e.g. SMA, ITS)</label>
              <div className="flex items-center gap-2">
                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => setEditor({ sourceUrl: form.logo_url })}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs font-medium text-slate-200 hover:border-sky-400/50 cursor-pointer"
                  >
                    <Crop className="h-3.5 w-3.5" /> Edit / Crop
                  </button>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 hover:bg-sky-500/20 cursor-pointer">
                  <ImagePlus className="h-3.5 w-3.5" />
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleLogoSelected}
                    disabled={uploadingLogo}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {form.logo_url && (
                <div className="relative w-fit shrink-0">
                  <img
                    src={form.logo_url}
                    alt="Institution logo preview"
                    className="h-14 w-14 rounded-xl border border-slate-700 bg-white object-contain p-1"
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logo_url: '' })}
                    className="absolute -right-2 -top-2 rounded-full border border-slate-700 bg-slate-950 p-0.5 text-slate-300 hover:text-rose-300 cursor-pointer"
                    aria-label="Remove logo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
              <input
                className={inputCls}
                value={form.logo_url}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                placeholder="Upload JPG/PNG/WEBP or paste logo URL"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingLogo}
              className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-300 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Education'}
            </button>
          </div>
        </form>
      )}

      <div ref={listRef} className="grid gap-4">
        {orderedItems.map((item, idx) => (
          <ReorderItem key={item.id} id={item.id} highlighted={movedId === item.id}>
            <div className="flex flex-col gap-3 rounded-2xl cloud-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <ReorderButtons
                  index={idx}
                  total={orderedItems.length}
                  busy={reordering}
                  onMove={(d) => handleReorder(idx, d)}
                />
              {item.logo_url && (
                <img
                  src={item.logo_url}
                  alt={item.institution}
                  className="h-11 w-11 shrink-0 rounded-xl border border-slate-700 bg-white object-contain p-1"
                />
              )}
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-slate-100 truncate">
                  {item.institution}
                </h3>
                <p className="text-xs font-medium text-slate-300">
                  {[item.degree, item.field_of_study].filter(Boolean).join(' — ')}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.start_date} &ndash; {item.is_current ? 'Present' : item.end_date}
                  {item.gpa ? ` · GPA ${item.gpa}` : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
          </ReorderItem>
        ))}
        {orderedItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            No education entries yet.
          </div>
        )}
      </div>

      <ImageEditorModal
        file={editor?.file ?? null}
        sourceUrl={editor?.sourceUrl ?? null}
        title="Edit School / Campus Logo"
        defaultAspect="1:1"
        defaultFit="fit"
        defaultBackdrop="white"
        onCancel={() => setEditor(null)}
        onSave={handleLogoUpload}
      />
    </div>
  );
}

// ======================== CERTIFICATIONS SECTION ========================
const emptyCert: CertificationPayload = {
  name: '',
  issuing_organization: '',
  issue_date: '',
  expiration_date: '',
  credential_id: '',
  credential_url: '',
  sort_order: 0,
};

export function CertificationManager({
  items,
  onRefresh,
  onOrderChange,
}: {
  items: Certification[];
  onRefresh: () => Promise<void>;
  onOrderChange?: (nextItems: Certification[]) => void;
}) {
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CertificationPayload>(emptyCert);
  const [saving, setSaving] = useState(false);

  const persistCertOrder = useCallback(async (ids: number[]) => {
    await api.reorderItems('certifications', ids);
  }, []);
  const handleCertOrderError = useCallback(
    (err: unknown) => showToast(err instanceof Error ? err.message : 'Reorder failed', 'error'),
    [showToast],
  );
  const {
    items: orderedItems,
    containerRef: listRef,
    movedId,
    savingOrder: reordering,
    move: handleReorder,
  } = useSmoothReorder(items, persistCertOrder, handleCertOrderError, onOrderChange);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyCert, sort_order: items.length + 1 });
    setFormOpen(true);
  };

  const openEdit = (item: Certification) => {
    setEditingId(item.id);
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = item;
    setForm(rest);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.updateCertification(editingId, form);
        showToast('Certification updated');
      } else {
        await api.createCertification(form);
        showToast('Certification added');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save certification', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Certification) => {
    if (!window.confirm(`Delete certification "${item.name}"?`)) return;
    try {
      await api.deleteCertification(item.id);
      showToast('Certification deleted');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete certification', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">
            Licenses &amp; Certifications
          </h2>
          <p className="text-xs text-slate-400">Use ↑ / ↓ arrows to customize display order.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Certification
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-3xl cloud-card p-6 space-y-4 border-emerald-400/40">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-100">
              {editingId ? 'Edit Certification' : 'Add Certification'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Certification Name</label>
              <input
                className={inputCls}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Issuing Organization</label>
              <input
                className={inputCls}
                value={form.issuing_organization}
                onChange={(e) => setForm({ ...form, issuing_organization: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Issue Date</label>
              <input
                className={inputCls}
                value={form.issue_date}
                onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Expiration Date (optional)</label>
              <input
                className={inputCls}
                value={form.expiration_date}
                onChange={(e) => setForm({ ...form, expiration_date: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Credential ID (optional)</label>
              <input
                className={inputCls}
                value={form.credential_id}
                onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Credential URL (optional)</label>
              <input
                className={inputCls}
                value={form.credential_url}
                onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Certification'}
            </button>
          </div>
        </form>
      )}

      <div ref={listRef} className="grid gap-4">
        {orderedItems.map((item, idx) => (
          <ReorderItem key={item.id} id={item.id} highlighted={movedId === item.id}>
            <div className="flex flex-col gap-3 rounded-2xl cloud-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <ReorderButtons
                  index={idx}
                  total={orderedItems.length}
                  busy={reordering}
                  onMove={(d) => handleReorder(idx, d)}
                />
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-slate-100 truncate">
                  {item.name}
                </h3>
                <p className="text-xs font-medium text-slate-300">{item.issuing_organization}</p>
                <p className="mt-0.5 text-xs text-slate-500">Issued {item.issue_date}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
          </ReorderItem>
        ))}
        {orderedItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            No certifications yet.
          </div>
        )}
      </div>
    </div>
  );
}

// ======================== ACHIEVEMENTS / AWARDS SECTION ========================
const emptyAward: AchievementPayload = {
  title: '',
  issuer: '',
  date_label: '',
  description: '',
  link_url: '',
  sort_order: 0,
};

export function AchievementManager({
  items,
  onRefresh,
  onOrderChange,
}: {
  items: Achievement[];
  onRefresh: () => Promise<void>;
  onOrderChange?: (nextItems: Achievement[]) => void;
}) {
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AchievementPayload>(emptyAward);
  const [saving, setSaving] = useState(false);

  const persistAchOrder = useCallback(async (ids: number[]) => {
    await api.reorderItems('achievements', ids);
  }, []);
  const handleAchOrderError = useCallback(
    (err: unknown) => showToast(err instanceof Error ? err.message : 'Reorder failed', 'error'),
    [showToast],
  );
  const {
    items: orderedItems,
    containerRef: listRef,
    movedId,
    savingOrder: reordering,
    move: handleReorder,
  } = useSmoothReorder(items, persistAchOrder, handleAchOrderError, onOrderChange);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyAward, sort_order: items.length + 1 });
    setFormOpen(true);
  };

  const openEdit = (item: Achievement) => {
    setEditingId(item.id);
    const { id: _id, created_at: _c, updated_at: _u, ...rest } = item;
    setForm(rest);
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.updateAchievement(editingId, form);
        showToast('Award updated');
      } else {
        await api.createAchievement(form);
        showToast('Award added');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save award', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Achievement) => {
    if (!window.confirm(`Delete award "${item.title}"?`)) return;
    try {
      await api.deleteAchievement(item.id);
      showToast('Award deleted');
      await onRefresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete award', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-100">Honors &amp; Awards</h2>
          <p className="text-xs text-slate-400">Use ↑ / ↓ arrows to customize display order.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Award
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="rounded-3xl cloud-card p-6 space-y-4 border-amber-400/40">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-slate-100">
              {editingId ? 'Edit Award' : 'Add Award'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Title</label>
              <input
                className={inputCls}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Date</label>
              <input
                className={inputCls}
                value={form.date_label}
                onChange={(e) => setForm({ ...form, date_label: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Issuer</label>
              <input
                className={inputCls}
                value={form.issuer}
                onChange={(e) => setForm({ ...form, issuer: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Reference Link (optional)</label>
              <input
                className={inputCls}
                value={form.link_url}
                onChange={(e) => setForm({ ...form, link_url: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>Description</label>
            <textarea
              rows={3}
              className={inputCls}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Award'}
            </button>
          </div>
        </form>
      )}

      <div ref={listRef} className="grid gap-4">
        {orderedItems.map((item, idx) => (
          <ReorderItem key={item.id} id={item.id} highlighted={movedId === item.id}>
            <div className="flex flex-col gap-3 rounded-2xl cloud-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <ReorderButtons
                  index={idx}
                  total={orderedItems.length}
                  busy={reordering}
                  onMove={(d) => handleReorder(idx, d)}
                />
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-slate-100 truncate">
                  {item.title}
                </h3>
                <p className="text-xs font-medium text-slate-300">
                  {[item.issuer, item.date_label].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-sky-300 hover:border-sky-400/50 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
          </ReorderItem>
        ))}
        {orderedItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
            No honors or awards yet.
          </div>
        )}
      </div>
    </div>
  );
}
