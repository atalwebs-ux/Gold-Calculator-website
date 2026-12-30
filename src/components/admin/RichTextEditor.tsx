"use client";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment,
  AutoLink,
  BlockQuote,
  Bold,
  ClassicEditor,
  Code,
  CodeBlock,
  Essentials,
  GeneralHtmlSupport,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Indent,
  Italic,
  Link,
  List,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  Strikethrough,
  Table,
  TableToolbar,
  Underline,
  Undo,
  Widget,
  WidgetToolbarRepository,
  type Editor,
  type EditorConfig,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";
import { useCallback, useMemo, useRef, useState } from "react";
import CtaStripModal from "./ckeditor/CtaStripModal";
import { CtaStripPlugin } from "./ckeditor/CtaStripPlugin";
import type { CtaStripData } from "./ckeditor/CtaStripTypes";

class AdminUploadAdapter {
  private loader: { file: Promise<File | null> };

  constructor(loader: { file: Promise<File | null> }) {
    this.loader = loader;
  }

  async upload() {
    const file = await this.loader.file;
    if (!file) throw new Error("No file selected.");

    const formData = new FormData();
    formData.append("upload", file);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    if (!res.ok || !data?.url) {
      throw new Error(data?.error?.message || "Image upload failed.");
    }
    return { default: data.url };
  }

  abort() {}
}

function AdminUploadPlugin(editor: Editor) {
  const fileRepository = editor.plugins.get("FileRepository");
  fileRepository.createUploadAdapter = (loader) => new AdminUploadAdapter(loader);
}

export default function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editorRef = useRef<Editor | null>(null);
  const [ctaModalOpen, setCtaModalOpen] = useState(false);
  const [ctaInitialData, setCtaInitialData] = useState<CtaStripData | null>(null);

  const openCtaModal = useCallback((initialData: CtaStripData | null) => {
    setCtaInitialData(initialData);
    setCtaModalOpen(true);
  }, []);

  const editorConfig = useMemo(
    () =>
      ({
        licenseKey: "GPL",
        extraPlugins: [AdminUploadPlugin],
        plugins: [
          Essentials,
          Paragraph,
          Heading,
          Bold,
          Italic,
          Underline,
          Strikethrough,
          Code,
          RemoveFormat,
          Alignment,
          List,
          Indent,
          BlockQuote,
          CodeBlock,
          HorizontalLine,
          Link,
          AutoLink,
          Table,
          TableToolbar,
          Image,
          ImageToolbar,
          ImageCaption,
          ImageStyle,
          ImageResize,
          ImageUpload,
          PasteFromOffice,
          GeneralHtmlSupport,
          Undo,
          Widget,
          WidgetToolbarRepository,
          CtaStripPlugin,
        ],
        toolbar: [
          "heading",
          "|",
          "bold",
          "italic",
          "underline",
          "strikethrough",
          "code",
          "removeFormat",
          "|",
          "alignment",
          "bulletedList",
          "numberedList",
          "outdent",
          "indent",
          "|",
          "link",
          "insertTable",
          "uploadImage",
          "insertCtaStrip",
          "blockQuote",
          "codeBlock",
          "horizontalLine",
          "|",
          "undo",
          "redo",
        ],
        heading: {
          options: [
            { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
            { model: "heading2", view: "h2", title: "Heading 2", class: "ck-heading_heading2" },
            { model: "heading3", view: "h3", title: "Heading 3", class: "ck-heading_heading3" },
            { model: "heading4", view: "h4", title: "Heading 4", class: "ck-heading_heading4" },
          ],
        },
        table: {
          contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
        },
        image: {
          toolbar: [
            "imageStyle:inline",
            "imageStyle:block",
            "imageStyle:side",
            "|",
            "toggleImageCaption",
            "imageTextAlternative",
          ],
        },
        htmlSupport: {
          allow: [
            {
              name: /.*/,
              attributes: true,
              classes: true,
              styles: true,
            },
          ],
        },
        ctaStrip: {
          onOpenModal: openCtaModal,
        },
      }) as EditorConfig & { ctaStrip: { onOpenModal: typeof openCtaModal } },
    [openCtaModal],
  );

  const handleModalSubmit = (data: CtaStripData) => {
    const editor = editorRef.current;
    if (editor) {
      editor.execute("insertCtaStrip", data);
      editor.editing.view.focus();
    }
    setCtaModalOpen(false);
  };

  return (
    <div className="sa-ckeditor-wrap">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        config={editorConfig}
        onReady={(editor) => {
          editorRef.current = editor;
        }}
        onChange={(_event, editor) => {
          onChange(editor.getData());
        }}
      />

      <CtaStripModal
        open={ctaModalOpen}
        initialData={ctaInitialData}
        onClose={() => setCtaModalOpen(false)}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
}
