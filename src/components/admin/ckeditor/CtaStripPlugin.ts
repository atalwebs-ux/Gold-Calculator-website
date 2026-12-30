import { Plugin } from "ckeditor5";
import { CtaStripEditing } from "./CtaStripEditing";
import { CtaStripUI } from "./CtaStripUI";

export class CtaStripPlugin extends Plugin {
  public static get requires() {
    return [CtaStripEditing, CtaStripUI] as const;
  }

  public static get pluginName() {
    return "CtaStrip" as const;
  }
}
