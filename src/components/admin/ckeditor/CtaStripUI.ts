import { ButtonView, Plugin, WidgetToolbarRepository } from "ckeditor5";
import { getSelectedCtaElement, readCtaDataFromElement } from "./InsertCtaStripCommand";
import type { CtaStripData } from "./CtaStripTypes";

const MEGAPHONE_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`;
const PENCIL_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
const TRASH_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`;

export type OpenCtaModalFn = (initialData: CtaStripData | null) => void;

export class CtaStripUI extends Plugin {
  public static get requires() {
    return [WidgetToolbarRepository] as const;
  }

  public init(): void {
    const editor = this.editor;

    const triggerModal = () => {
      const openModal = editor.config.get("ctaStrip.onOpenModal") as OpenCtaModalFn | undefined;
      if (!openModal) return;
      const selected = getSelectedCtaElement(editor);
      openModal(selected ? readCtaDataFromElement(selected) : null);
    };

    editor.ui.componentFactory.add("insertCtaStrip", (locale) => {
      const view = new ButtonView(locale);
      const command = editor.commands.get("insertCtaStrip")!;

      view.set({
        label: "Insert CTA",
        icon: MEGAPHONE_ICON,
        tooltip: true,
        withText: true,
      });

      view.bind("isEnabled").to(command, "isEnabled");

      this.listenTo(view, "execute", () => {
        triggerModal();
      });

      return view;
    });

    editor.ui.componentFactory.add("editCtaStrip", (locale) => {
      const view = new ButtonView(locale);
      view.set({
        label: "Edit CTA",
        icon: PENCIL_ICON,
        tooltip: true,
        withText: true,
      });
      this.listenTo(view, "execute", () => {
        triggerModal();
      });
      return view;
    });

    editor.ui.componentFactory.add("removeCtaStrip", (locale) => {
      const view = new ButtonView(locale);
      view.set({
        label: "Remove CTA",
        icon: TRASH_ICON,
        tooltip: true,
      });
      this.listenTo(view, "execute", () => {
        const selected = getSelectedCtaElement(editor);
        if (!selected) return;
        editor.model.change((writer) => {
          writer.remove(selected);
        });
        editor.editing.view.focus();
      });
      return view;
    });

    // Double-click widget opens edit modal
    this.listenTo(editor.editing.view.document, "dblclick", () => {
      const selected = getSelectedCtaElement(editor);
      if (selected) triggerModal();
    });
  }

  public afterInit(): void {
    const editor = this.editor;
    const widgetToolbarRepository = editor.plugins.get(WidgetToolbarRepository);

    widgetToolbarRepository.register("goldCtaStrip", {
      ariaLabel: "CTA Strip toolbar",
      items: ["editCtaStrip", "removeCtaStrip"],
      getRelatedElement: (selection) => {
        const viewElement = selection.getSelectedElement();
        if (viewElement && viewElement.hasClass("gold-cta-strip")) {
          return viewElement;
        }
        return null;
      },
    });
  }
}
