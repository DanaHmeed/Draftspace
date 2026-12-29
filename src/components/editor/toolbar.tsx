import { useEditorState, type Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline,
  Undo2,
  Redo2,
  List,
  ListOrdered,
} from "lucide-react";

export function Toolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      level: e.getAttributes("heading").level ?? 0,
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      undo: e.can().undo(),
      redo: e.can().redo(),
      list: e.isActive("listItem"),
    }),
  });
  const chain = () => editor.chain().focus();
  const tools = [
    {
      label: "Bold",
      Icon: Bold,
      active: state.bold,
      run: () => chain().toggleBold().run(),
    },
    {
      label: "Italic",
      Icon: Italic,
      active: state.italic,
      run: () => chain().toggleItalic().run(),
    },
    {
      label: "Underline",
      Icon: Underline,
      active: state.underline,
      run: () => chain().toggleUnderline().run(),
    },
    {
      label: "Bulleted list",
      Icon: List,
      active: state.bullet,
      run: () => chain().toggleBulletList().run(),
    },
    {
      label: "Numbered list",
      Icon: ListOrdered,
      active: state.ordered,
      run: () => chain().toggleOrderedList().run(),
    },
  ];
  return (
    <div className="tools" role="group" aria-label="Formatting">
      <button
        aria-label="Undo"
        title="Undo"
        disabled={!state.undo}
        onClick={() => chain().undo().run()}
      >
        <Undo2 />
      </button>
      <button
        aria-label="Redo"
        title="Redo"
        disabled={!state.redo}
        onClick={() => chain().redo().run()}
      >
        <Redo2 />
      </button>
      <select
        aria-label="Text style"
        disabled={state.list}
        value={state.level}
        onChange={(e) => {
          const level = Number(e.target.value);
          if (level)
            chain()
              .setHeading({ level: level as 1 | 2 | 3 })
              .run();
          else chain().setParagraph().run();
        }}
      >
        <option value={0}>Normal text</option>
        {[1, 2, 3].map((n) => (
          <option key={n} value={n}>
            Heading {n}
          </option>
        ))}
      </select>
      {tools.map(({ Icon, label, active, run }) => (
        <button
          key={label}
          title={label}
          aria-label={label}
          aria-pressed={active}
          onMouseDown={(e) => e.preventDefault()}
          onClick={run}
        >
          <Icon />
        </button>
      ))}
    </div>
  );
}
