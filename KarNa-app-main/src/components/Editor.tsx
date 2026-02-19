import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useAppStore } from '../store/appStore';

export const Editor = () => {
  const { currentDocument, updateDocument } = useAppStore();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ 
        placeholder: 'Start writing your document...' 
      }),
    ],
    // Set initial content to current document's content or empty string
    content: currentDocument?.content || '',
    onUpdate: ({ editor }) => {
      if (currentDocument) {
        // Sync Tiptap changes to your Document state
        updateDocument(currentDocument.id, { 
          content: editor.getHTML() 
        });
      }
    },
  }, [currentDocument?.id]); // Re-initialize if the document changes

  if (!currentDocument) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500">
        Select or create a document to start writing.
      </div>
    );
  }

  return (
    <div className="prose prose-invert max-w-none h-full p-8 bg-black overflow-y-auto">
      <EditorContent editor={editor} />
    </div>
  );
};