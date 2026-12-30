import { Command, type ModelElement } from "ckeditor5";
import { normalizeCtaData, type CtaStripData } from "./CtaStripTypes";

export const CTA_MODEL_NAME = "goldCtaStrip";

export function getSelectedCtaElement(editor: Command["editor"]): ModelElement | null {
  const selected = editor.model.document.selection.getSelectedElement();
  if (selected && selected.is("element", CTA_MODEL_NAME)) {
    return selected;
  }
  return null;
}

export function readCtaDataFromElement(el: ModelElement): CtaStripData {
  return normalizeCtaData({
    ctaTitle: String(el.getAttribute("ctaTitle") || ""),
    ctaDescription: String(el.getAttribute("ctaDescription") || ""),
    ctaButtonText: String(el.getAttribute("ctaButtonText") || ""),
    ctaButtonUrl: String(el.getAttribute("ctaButtonUrl") || ""),
    ctaNewTab: Boolean(el.getAttribute("ctaNewTab")),
  });
}

export class InsertCtaStripCommand extends Command {
  declare public value: CtaStripData | null;

  public override refresh(): void {
    const model = this.editor.model;
    const selection = model.document.selection;
    const selected = getSelectedCtaElement(this.editor);

    if (selected) {
      this.isEnabled = true;
      this.value = readCtaDataFromElement(selected);
      return;
    }

    const allowedIn = model.schema.findAllowedParent(
      selection.getFirstPosition()!,
      CTA_MODEL_NAME,
    );
    this.isEnabled = allowedIn !== null;
    this.value = null;
  }

  public override execute(data?: Partial<CtaStripData>): void {
    const clean = normalizeCtaData(data);
    const model = this.editor.model;

    model.change((writer) => {
      const selected = getSelectedCtaElement(this.editor);
      if (selected) {
        writer.setAttributes(
          {
            ctaTitle: clean.ctaTitle,
            ctaDescription: clean.ctaDescription,
            ctaButtonText: clean.ctaButtonText,
            ctaButtonUrl: clean.ctaButtonUrl,
            ctaNewTab: clean.ctaNewTab,
          },
          selected,
        );
        return;
      }

      const ctaElement = writer.createElement(CTA_MODEL_NAME, {
        ctaTitle: clean.ctaTitle,
        ctaDescription: clean.ctaDescription,
        ctaButtonText: clean.ctaButtonText,
        ctaButtonUrl: clean.ctaButtonUrl,
        ctaNewTab: clean.ctaNewTab,
      });
      model.insertObject(ctaElement, null, null, { setSelection: "on" });
    });
  }
}
