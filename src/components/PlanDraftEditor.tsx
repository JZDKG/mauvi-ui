import { StepCard, type DraftStepsProps } from "./plan-steps.js";
export type { DraftStep, DraftStepsProps } from "./plan-steps.js";
import { DraftFields, type DraftHostProps } from "./plan-draft-fields.js";
export type { DraftHostProps, PlanDraft, PlanDraftItem, PlanSuggestion } from "./plan-draft-fields.js";

export type PlanDraftEditorProps = DraftStepsProps | DraftHostProps;
export function PlanDraftEditor(props: PlanDraftEditorProps) {
  if ("draft" in props)
    return (
      <DraftFields key={props.draft.planId} {...props}>
        {(card) => <StepCard {...card} />}
      </DraftFields>
    );
  return <StepCard {...props} />;
}
