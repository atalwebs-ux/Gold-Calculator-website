import { Plugin, Widget, toWidget, type ViewElement } from "ckeditor5";
import { normalizeCtaData } from "./CtaStripTypes";
import { CTA_MODEL_NAME, InsertCtaStripCommand } from "./InsertCtaStripCommand";

function extractText(node: ViewElement): string {
  let out = "";
  for (const child of node.getChildren()) {
    if (child.is("$text")) {
      out += child.data;
    } else if (child.is("element")) {
      out += extractText(child);
    }
  }
  return out;
}

function findChildByClass(root: ViewElement, cls: string): ViewElement | null {
  for (const child of root.getChildren()) {
    if (child.is("element")) {
      if (child.hasClass(cls)) return child;
      const nested = findChildByClass(child, cls);
      if (nested) return nested;
    }
  }
  return null;
}

export class CtaStripEditing extends Plugin {
  public static get requires() {
    return [Widget] as const;
  }

  public init(): void {
    this._defineSchema();
    this._defineConverters();

    this.editor.commands.add("insertCtaStrip", new InsertCtaStripCommand(this.editor));
  }

  private _defineSchema(): void {
    const schema = this.editor.model.schema;
    schema.register(CTA_MODEL_NAME, {
      inheritAllFrom: "$blockObject",
      allowAttributes: [
        "ctaTitle",
        "ctaDescription",
        "ctaButtonText",
        "ctaButtonUrl",
        "ctaNewTab",
      ],
    });
  }

  private _defineConverters(): void {
    const conversion = this.editor.conversion;

    // Upcast: <div class="gold-cta-strip"> or <section class="gold-cta-strip">
    conversion.for("upcast").elementToElement({
      view: (viewElement) => {
        if (
          (viewElement.is("element", "div") || viewElement.is("element", "section")) &&
          viewElement.hasClass("gold-cta-strip")
        ) {
          return { name: true };
        }
        return null;
      },
      model: (viewElement, { writer }) => {
        const titleEl = findChildByClass(viewElement, "gold-cta-title");
        const descEl = findChildByClass(viewElement, "gold-cta-description");
        const btnEl = findChildByClass(viewElement, "gold-cta-button");

        const data = normalizeCtaData({
          ctaTitle: titleEl ? extractText(titleEl) : "",
          ctaDescription: descEl ? extractText(descEl) : "",
          ctaButtonText: btnEl ? extractText(btnEl) : "",
          ctaButtonUrl: btnEl ? String(btnEl.getAttribute("href") || "") : "",
          ctaNewTab: btnEl ? btnEl.getAttribute("target") === "_blank" : false,
        });

        return writer.createElement(CTA_MODEL_NAME, {
          ctaTitle: data.ctaTitle,
          ctaDescription: data.ctaDescription,
          ctaButtonText: data.ctaButtonText,
          ctaButtonUrl: data.ctaButtonUrl,
          ctaNewTab: data.ctaNewTab,
        });
      },
      converterPriority: "high",
    });

    // Data Downcast: clean semantic HTML for saved article body
    conversion.for("dataDowncast").elementToElement({
      model: CTA_MODEL_NAME,
      view: (modelElement, { writer }) => {
        const data = normalizeCtaData({
          ctaTitle: String(modelElement.getAttribute("ctaTitle") || ""),
          ctaDescription: String(modelElement.getAttribute("ctaDescription") || ""),
          ctaButtonText: String(modelElement.getAttribute("ctaButtonText") || ""),
          ctaButtonUrl: String(modelElement.getAttribute("ctaButtonUrl") || ""),
          ctaNewTab: Boolean(modelElement.getAttribute("ctaNewTab")),
        });

        const container = writer.createContainerElement("div", {
          class: "gold-cta-strip",
        });
        const content = writer.createContainerElement("div", {
          class: "gold-cta-content",
        });
        const title = writer.createContainerElement("div", {
          class: "gold-cta-title",
        });
        writer.insert(writer.createPositionAt(title, 0), writer.createText(data.ctaTitle));
        writer.insert(writer.createPositionAt(content, "end"), title);

        if (data.ctaDescription) {
          const desc = writer.createContainerElement("p", {
            class: "gold-cta-description",
          });
          writer.insert(writer.createPositionAt(desc, 0), writer.createText(data.ctaDescription));
          writer.insert(writer.createPositionAt(content, "end"), desc);
        }

        const btnAttrs: Record<string, string> = {
          class: "gold-cta-button",
          href: data.ctaButtonUrl,
        };
        if (data.ctaNewTab) {
          btnAttrs.target = "_blank";
          btnAttrs.rel = "noopener noreferrer";
        }
        const btn = writer.createContainerElement("a", btnAttrs);
        writer.insert(writer.createPositionAt(btn, 0), writer.createText(data.ctaButtonText));

        writer.insert(writer.createPositionAt(container, "end"), content);
        writer.insert(writer.createPositionAt(container, "end"), btn);

        return container;
      },
    });

    // Editing Downcast: interactive widget preview inside CKEditor
    conversion.for("editingDowncast").elementToElement({
      model: {
        name: CTA_MODEL_NAME,
        attributes: ["ctaTitle", "ctaDescription", "ctaButtonText", "ctaButtonUrl", "ctaNewTab"],
      },
      view: (modelElement, { writer }) => {
        const data = normalizeCtaData({
          ctaTitle: String(modelElement.getAttribute("ctaTitle") || ""),
          ctaDescription: String(modelElement.getAttribute("ctaDescription") || ""),
          ctaButtonText: String(modelElement.getAttribute("ctaButtonText") || ""),
          ctaButtonUrl: String(modelElement.getAttribute("ctaButtonUrl") || ""),
          ctaNewTab: Boolean(modelElement.getAttribute("ctaNewTab")),
        });

        const wrapper = writer.createContainerElement("div", {
          class: "gold-cta-strip gold-cta-widget-preview",
        });

        const previewHtml = writer.createRawElement(
          "div",
          { class: "gold-cta-widget-inner" },
          (domElement) => {
            domElement.innerHTML = "";

            const content = document.createElement("div");
            content.className = "gold-cta-content";

            const badge = document.createElement("span");
            badge.className = "gold-cta-editor-badge";
            badge.textContent = "CTA Strip · Click to Edit";
            content.appendChild(badge);

            const title = document.createElement("div");
            title.className = "gold-cta-title";
            title.textContent = data.ctaTitle;
            content.appendChild(title);

            if (data.ctaDescription) {
              const desc = document.createElement("p");
              desc.className = "gold-cta-description";
              desc.textContent = data.ctaDescription;
              content.appendChild(desc);
            }

            const btn = document.createElement("span");
            btn.className = "gold-cta-button";
            btn.textContent = data.ctaButtonText;

            domElement.appendChild(content);
            domElement.appendChild(btn);
          },
        );

        writer.insert(writer.createPositionAt(wrapper, 0), previewHtml);

        return toWidget(wrapper, writer, {
          label: "CTA Strip Widget",
        });
      },
    });
  }
}
