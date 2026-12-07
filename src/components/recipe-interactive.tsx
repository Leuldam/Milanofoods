"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";

export function RecipeInteractiveSteps({ steps }: { steps: string[] }) {
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [currentStep, setCurrentStep] = useState(0);

  const completedCount = steps.filter((_, idx) => completedSteps[idx]).length;
  const progressPct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;
  const isFinished = steps.length > 0 && currentStep >= steps.length;

  function completeCurrentStep() {
    setCompletedSteps((previous) => ({ ...previous, [currentStep]: true }));
    setCurrentStep((previous) => Math.min(previous + 1, steps.length));
  }

  function restartRecipe() {
    setCompletedSteps({});
    setCurrentStep(0);
  }

  return (
    <div className="mf-recipe-detail-grid">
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

        <div
          className="mf-recipe-progress-track"
          role="progressbar"
          aria-label="Recipe progress"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={completedCount}
        >
          <div className="mf-recipe-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {isFinished ? (
          <div className="mf-recipe-complete-state" role="status">
            <span className="mf-recipe-complete-icon">
              <Check size={20} strokeWidth={2.8} />
            </span>
            <div>
              <h3>Recipe complete</h3>
              <p>You’ve finished all {steps.length} preparation steps.</p>
            </div>
            <div className="mf-recipe-complete-actions">
              <button
                type="button"
                className="mf-recipe-back-step"
                onClick={() => setCurrentStep(Math.max(steps.length - 1, 0))}
              >
                Review last step
              </button>
              <button type="button" className="mf-recipe-restart" onClick={restartRecipe}>
                <RotateCcw size={15} />
                Start again
              </button>
            </div>
          </div>
        ) : steps[currentStep] ? (
          <div className="mf-recipe-active-step" aria-live="polite">
            <div className="mf-recipe-active-step-head">
              <span className="mf-recipe-active-step-number">
                {completedSteps[currentStep] ? (
                  <Check size={17} strokeWidth={2.8} />
                ) : (
                  String(currentStep + 1).padStart(2, "0")
                )}
              </span>
              <div>
                <span className="mf-recipe-eyebrow">
                  Step {currentStep + 1} of {steps.length}
                </span>
                <span className="mf-recipe-active-step-status">
                  {completedSteps[currentStep] ? "Completed" : "Current step"}
                </span>
              </div>
            </div>
            <p className="mf-recipe-active-step-copy">{steps[currentStep]}</p>
            <div className="mf-recipe-step-navigation">
              <button
                type="button"
                className="mf-recipe-back-step"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((previous) => Math.max(previous - 1, 0))}
              >
                <ArrowLeft size={15} />
                Previous
              </button>
              <button
                type="button"
                className="mf-recipe-next-step"
                onClick={completeCurrentStep}
              >
                {currentStep === steps.length - 1
                  ? "Finish recipe"
                  : completedSteps[currentStep]
                    ? "Next step"
                    : "Complete & continue"}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : (
          <p className="mf-recipe-related-status">No preparation steps are available.</p>
        )}
      </div>
    </div>
  );
}
