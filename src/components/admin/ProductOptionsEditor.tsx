'use client';

import { inputClassName, selectClassName } from '@/components/admin/FormField';
import type { ProductOptionChoice, ProductOptionGroup } from '@/types';

export interface OptionEditorVariant {
  sku: string;
  label: string;
}

export interface OptionEditorAddOn {
  slug: string;
  label: string;
}

interface ProductOptionsEditorProps {
  groups: ProductOptionGroup[];
  onChange: (groups: ProductOptionGroup[]) => void;
  variants: OptionEditorVariant[];
  addOns: OptionEditorAddOn[];
}

function makeKey(label: string, existing: string[]): string {
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 24) || 'option';
  let key = base;
  let n = 2;
  while (existing.includes(key)) key = `${base}${n++}`;
  return key;
}

function linkValue(choice: ProductOptionChoice): string {
  if (choice.variantSku) return `v:${choice.variantSku}`;
  if (choice.addInSlug) return `a:${choice.addInSlug}`;
  return '';
}

export default function ProductOptionsEditor({
  groups,
  onChange,
  variants,
  addOns,
}: ProductOptionsEditorProps) {
  const update = (index: number, patch: Partial<ProductOptionGroup>) =>
    onChange(groups.map((group, i) => (i === index ? { ...group, ...patch } : group)));

  const updateChoice = (gi: number, ci: number, patch: Partial<ProductOptionChoice>) =>
    update(gi, {
      choices: groups[gi].choices.map((choice, i) => (i === ci ? { ...choice, ...patch } : choice)),
    });

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= groups.length) return;
    const next = [...groups];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const addGroup = () =>
    onChange([
      ...groups,
      {
        key: makeKey('option', groups.map((g) => g.key)),
        label: 'New question',
        required: true,
        choices: [{ label: '' }],
      },
    ]);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Customer options ({groups.length})</h2>
        <button type="button" className="text-sm text-orange-600 hover:underline" onClick={addGroup}>
          + Add question
        </button>
      </div>
      <p className="text-xs text-zinc-500">
        Questions customers answer on the product page (flavor, kit type, syrup, and so on). Use
        &quot;Price link&quot; on a choice to charge the kit price or an extra fee from the sections
        above. Leave it empty for a free choice.
      </p>

      {groups.map((group, gi) => {
        const controllers = groups.filter((other, oi) => oi !== gi && !other.text && other.choices.length > 0);
        const controller = groups.find((other) => other.key === group.showIfKey);
        return (
          <div key={`${group.key}-${gi}`} className="space-y-4 rounded-lg border border-zinc-200 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Question shown to customers</span>
                <input
                  className={inputClassName()}
                  value={group.label}
                  onChange={(e) => update(gi, { label: e.target.value })}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Answer type</span>
                <select
                  className={selectClassName()}
                  value={group.text ? 'text' : 'pick'}
                  onChange={(e) =>
                    update(gi, {
                      text: e.target.value === 'text',
                      choices: e.target.value === 'text' ? [] : group.choices.length ? group.choices : [{ label: '' }],
                      selectsVariant: e.target.value === 'text' ? false : group.selectsVariant,
                    })
                  }
                >
                  <option value="pick">Pick from a list</option>
                  <option value="text">Free text (customer types)</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={group.required}
                  onChange={(e) => update(gi, { required: e.target.checked })}
                />
                Customer must answer
              </label>
              {!group.text && (
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(group.selectsVariant)}
                    onChange={(e) => update(gi, { selectsVariant: e.target.checked })}
                  />
                  This choice decides the main price (kit type)
                </label>
              )}
            </div>

            {group.text && (
              <label className="block text-sm">
                <span className="mb-1 block font-medium">Hint inside the box (optional)</span>
                <input
                  className={inputClassName()}
                  value={group.placeholder ?? ''}
                  onChange={(e) => update(gi, { placeholder: e.target.value })}
                />
              </label>
            )}

            <div className="rounded-lg bg-zinc-50 p-3 text-sm">
              <label className="flex flex-wrap items-center gap-2">
                <span className="font-medium">Only ask this when</span>
                <select
                  className={`${selectClassName()} !w-auto`}
                  value={group.showIfKey ?? ''}
                  onChange={(e) =>
                    update(gi, { showIfKey: e.target.value || undefined, showIfValues: [] })
                  }
                >
                  <option value="">(always ask)</option>
                  {controllers.map((other) => (
                    <option key={other.key} value={other.key}>
                      {other.label}
                    </option>
                  ))}
                </select>
                {controller && <span>is one of:</span>}
              </label>
              {controller && (
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  {controller.choices
                    .filter((choice) => choice.label.trim())
                    .map((choice) => {
                      const on = (group.showIfValues ?? []).includes(choice.label);
                      return (
                        <label key={choice.label} className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={(e) =>
                              update(gi, {
                                showIfValues: e.target.checked
                                  ? [...(group.showIfValues ?? []), choice.label]
                                  : (group.showIfValues ?? []).filter((v) => v !== choice.label),
                              })
                            }
                          />
                          {choice.label}
                        </label>
                      );
                    })}
                </div>
              )}
            </div>

            {!group.text && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Choices ({group.choices.length})</p>
                {group.choices.map((choice, ci) => (
                  <div key={ci} className="grid gap-2 sm:grid-cols-[1.2fr_1.6fr_1.2fr_auto]">
                    <input
                      className={inputClassName()}
                      placeholder="Choice name"
                      value={choice.label}
                      onChange={(e) => updateChoice(gi, ci, { label: e.target.value })}
                    />
                    <input
                      className={inputClassName()}
                      placeholder="Short description (optional)"
                      value={choice.description ?? ''}
                      onChange={(e) => updateChoice(gi, ci, { description: e.target.value })}
                    />
                    <select
                      className={selectClassName()}
                      value={linkValue(choice)}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateChoice(gi, ci, {
                          variantSku: v.startsWith('v:') ? v.slice(2) : undefined,
                          addInSlug: v.startsWith('a:') ? v.slice(2) : undefined,
                        });
                      }}
                    >
                      <option value="">Price link: none (free)</option>
                      {variants.length > 0 && (
                        <optgroup label="Main price (size or kit)">
                          {variants.map((variant) => (
                            <option key={variant.sku} value={`v:${variant.sku}`}>
                              {variant.label}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      {addOns.length > 0 && (
                        <optgroup label="Extra fee (add-on)">
                          {addOns.map((addOn) => (
                            <option key={addOn.slug} value={`a:${addOn.slug}`}>
                              {addOn.label}
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                    <button
                      type="button"
                      className="text-sm text-red-600"
                      onClick={() => update(gi, { choices: group.choices.filter((_, i) => i !== ci) })}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    className="text-sm text-orange-600 hover:underline"
                    onClick={() => update(gi, { choices: [...group.choices, { label: '' }] })}
                  >
                    + Add choice
                  </button>
                  <button
                    type="button"
                    className="text-sm text-orange-600 hover:underline"
                    onClick={() => {
                      const text = window.prompt('Paste choices, one per line:');
                      if (!text) return;
                      const added = text
                        .split('\n')
                        .map((line) => line.trim())
                        .filter(Boolean)
                        .map((label) => ({ label }));
                      update(gi, { choices: [...group.choices.filter((c) => c.label.trim()), ...added] });
                    }}
                  >
                    + Paste many (one per line)
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 text-sm">
              <button type="button" className="text-zinc-600" onClick={() => move(gi, -1)}>
                Move up
              </button>
              <button type="button" className="text-zinc-600" onClick={() => move(gi, 1)}>
                Move down
              </button>
              <button
                type="button"
                className="text-red-600"
                onClick={() => onChange(groups.filter((_, i) => i !== gi))}
              >
                Remove this question
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
