"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function RecipeInteractiveSteps({
  ingredients,
  steps,
  note,
}: {
  ingredients: string[];
  steps: string[];
  note?: string;
}) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [multiplier, setMultiplier] = useState<1 | 2 | 4>(1);

  const toggleStep = (idx: number) =>
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  const toggleIngredient = (idx: number) =>
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const completedCount = steps.filter((_, idx) => checkedSteps[idx]).length;
  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div className="mf-recipe-detail-grid">
      <aside className="mf-recipe-ingredients-card">
        <div className="mf-recipe-ing-head">
          <div>
            <span className="mf-recipe-eyebrow">What you&apos;ll need</span>
            <h2>Ingredients</h2>
          </div>
          <div className="mf-recipe-scale" role="group" aria-label="Scale servings">
            {([1, 2, 4] as const).map((m) => (
              <button
                key={m}
                type="button"
                className={multiplier === m ? "is-active" : ""}
                onClick={() => setMultiplier(m)}
              >
                {m}×
              </button>
            ))}
          </div>
        </div>

        <ul className="mf-recipe-check-list">
          {ingredients.map((item, idx) => {
            const done = Boolean(checkedIngredients[idx]);
            return (
              <li key={item}>
                <button
                  type="button"
                  className={`mf-recipe-check-item${done ? " is-done" : ""}`}
                  onClick={() => toggleIngredient(idx)}
                >
                  <span className="mf-recipe-checkbox">
                    {done && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span>
                    {item}
                    {multiplier > 1 && <em className="mf-recipe-mult-tag"> ×{multiplier}</em>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mf-recipe-tip">
          {note || "Adjust syrup and citrus levels to match your glass size and sweetness preference."}
        </p>
      </aside>

      <div className="mf-recipe-method-card">
        <div className="mf-recipe-method-head">
          <div>
            <span className="mf-recipe-eyebrow">Step-by-step</span>
            <h2>Preparation Method</h2>
          </div>
          <span className="mf-recipe-progress-pill">
            {completedCount}/{steps.length} done
          </span>
        </div>

        <div className="mf-recipe-progress-track" aria-hidden="true">
          <div className="mf-recipe-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <ol className="mf-recipe-steps">
          {steps.map((step, idx) => {
            const done = Boolean(checkedSteps[idx]);
            return (
              <li key={step}>
                <button
                  type="button"
                  className={`mf-recipe-step-btn${done ? " is-done" : ""}`}
                  onClick={() => toggleStep(idx)}
                >
                  <span className="mf-recipe-step-num">
                    {done ? <Check size={15} strokeWidth={2.8} /> : String(idx + 1).padStart(2, "0")}
                  </span>
                  <p>{step}</p>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
