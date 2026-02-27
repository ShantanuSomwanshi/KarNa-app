import { useEffect, useState } from 'react'
import { useEditor, EditorContent, ReactNodeViewRenderer } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'
import Color from '@tiptap/extension-color'
import { TextStyle } from '@tiptap/extension-text-style'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import ResizableImage from './ResizableImage'
import TextAlign from '@tiptap/extension-text-align'
import FontFamily from '@tiptap/extension-font-family'
import { Save } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import type { EditorPaper } from '@/store/appStore'
import { Button } from '@/components/ui/button'
import { Undo2, Redo2 } from 'lucide-react'
import {
  Trash2,
  ChevronLeft,
  Palette,
  Moon,
  Sun,
  Monitor,
  Image as ImageIcon,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

const PAPER_THEMES: { id: EditorPaper; label: string }[] = [
  { id: 'white', label: 'White' },
  { id: 'sepia', label: 'Sepia' },
  { id: 'cool-grey', label: 'Cool Grey' },
  { id: 'oled', label: 'OLED' },
]


const FONTS = [
  'Calibri',
  'Times New Roman',
  'Arial',
  'Georgia',
  'Helvetica',
  'Verdana',
  'Garamond',
  'Roboto',
  'Lato',
  'Consolas',
]

const toolBtn =
  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105"
export function EditorView() {
  const {
    currentDocument,
    updateDocument,
    deleteDocument,
    setCurrentView,
    setCurrentDocument,
    editorPaper,
    setEditorPaper,
  } = useAppStore()

  const [contextMenu, setContextMenu] = useState<{
    x: number
    y: number
  } | null>(null)

  const [showLinkModal, setShowLinkModal] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [isEditorReady, setIsEditorReady] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)


  const editor = useEditor(
    {
      extensions: [
        StarterKit,
        TextStyle,
        FontFamily,
        Color,
        Underline,

        // TEXT STYLE (extended for font size & line height)
        TextStyle.extend({
          addAttributes() {
            return {
              fontSize: {
                default: null,
                parseHTML: element => element.style.fontSize,
                renderHTML: attributes => {
                  if (!attributes.fontSize) return {}
                  return { style: `font-size: ${attributes.fontSize}` }
                },
              },
              lineHeight: {
                default: null,
                parseHTML: element => element.style.lineHeight,
                renderHTML: attributes => {
                  if (!attributes.lineHeight) return {}
                  return { style: `line-height: ${attributes.lineHeight}` }
                },
              },
            }
          },
        }),

        Color,
        Underline,

        // FONT FAMILY
        FontFamily.configure({
          types: ['textStyle'],
        }),

        // TEXT ALIGN
        TextAlign.configure({
          types: ['heading', 'paragraph'],
        }),

        Placeholder.configure({
          placeholder: 'Start writing...',
        }),

        Image.extend({
          inline: false,
          group: 'block',
          draggable: false,
          selectable: true,

          addAttributes() {
            return {
              ...this.parent?.(),

              width: {
                default: 400,
                parseHTML: el => el.style.width?.replace('px', ''),
                renderHTML: attrs =>
                  attrs.width ? { style: `width:${attrs.width}px;` } : {},
              },

              height: {
                default: null,
                parseHTML: el => el.style.height?.replace('px', ''),
                renderHTML: attrs =>
                  attrs.height ? { style: `height:${attrs.height}px;` } : {},
              },

              left: {
                default: 50,
                parseHTML: el => el.style.left?.replace('px', ''),
                renderHTML: attrs =>
                  attrs.left != null
                    ? { style: `left:${attrs.left}px; position:absolute;` }
                    : {},
              },

              top: {
                default: 50,
                parseHTML: el => el.style.top?.replace('px', ''),
                renderHTML: attrs =>
                  attrs.top != null
                    ? { style: `top:${attrs.top}px; position:absolute;` }
                    : {},
              },
            }
          },
        }).extend({
          addNodeView() {
            return ReactNodeViewRenderer(ResizableImage)
          },
        }),

        // LINK (UNCHANGED)
        Link.configure({
          openOnClick: true,
          autolink: true,
          linkOnPaste: true,
        }),
      ],

      content: currentDocument?.content || '',

      onCreate: () => {
        setIsEditorReady(true)
      },

      onUpdate: ({ editor }) => {
        if (!currentDocument || !isEditorReady) return

        updateDocument(currentDocument.id, {
          content: editor.getHTML(),
          title:
            editor.getText().split('\n')[0].slice(0, 50) || 'Untitled',
        })
      },
    },
    [currentDocument?.id]
  )
  // INSERT IMAGE
  const handleInsertImage = () => {
    if (!editor) return

    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'

    input.onchange = (e: any) => {
      const file = e.target.files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = () => {
        editor.chain().focus().setImage({ src: reader.result as string }).run()
      }
      reader.readAsDataURL(file)
    }

    input.click()
  }

  // RIGHT CLICK MENU
  useEffect(() => {
    if (!editor) return

    const handleContextMenu = (event: MouseEvent) => {
      const { from, to } = editor.state.selection
      if (from === to) return

      event.preventDefault()
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
      })
    }

    const dom = editor.view.dom
    dom.addEventListener('contextmenu', handleContextMenu)

    return () => {
      dom.removeEventListener('contextmenu', handleContextMenu)
    }
  }, [editor])

  const isLinkActive = editor?.isActive('link')

  const applyLink = () => {
    if (!editor || !linkUrl) return

    editor.chain().focus().setLink({ href: linkUrl }).run()

    setLinkUrl('')
    setShowLinkModal(false)
  }

  const removeLink = () => {
    if (!editor) return
    editor.chain().focus().unsetLink().run()
    setContextMenu(null)
  }

  useEffect(() => {
    const handleClick = () => setContextMenu(null)
    window.addEventListener('click', handleClick)
    return () => window.removeEventListener('click', handleClick)
  }, [])

  const handleManualSave = async () => {
    if (!currentDocument) return

    setIsSaving(true)
    try {
      updateDocument(currentDocument.id, {
        content: editor?.getHTML() || '',
        title: editor?.getText().split('\n')[0].slice(0, 50) || 'Untitled',
      })
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 2000)
    } finally {
      setIsSaving(false)
    }
  }

  const getPaperClass = () => {
    switch (editorPaper) {
      case 'sepia':
        return 'bg-[#f4ecd8] text-[#433422]'
      case 'cool-grey':
        return 'bg-[#1e1f23] text-[#d6d6d6]'
      case 'oled':
        return 'bg-black text-gray-200'
      default:
        return 'bg-white text-black'
    }
  }

  if (!currentDocument) return null

  return (
    <div className="h-full flex flex-col">

      {/* HEADER */}
      <div className="flex items-center justify-between px-6 py-4 border-b bg-card">
        <div className="flex items-center gap-4">
          <button
            onClick={handleManualSave}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm flex items-center gap-2 transition-all"
          >
            <Save size={16} />

            {isSaving
              ? "Saving..."
              : saveSuccess
                ? "Saved ✓"
                : "Save"}
          </button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCurrentDocument(null)
              setCurrentView('library')
            }}
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Library
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleInsertImage}>
            <ImageIcon className="w-4 h-4 mr-2" />
            Insert Image
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                Paper: {editorPaper}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {PAPER_THEMES.map((theme) => (
                <DropdownMenuItem
                  key={theme.id}
                  onClick={() => setEditorPaper(theme.id)}
                >
                  {theme.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              deleteDocument(currentDocument.id)
              setCurrentDocument(null)
              setCurrentView('library')
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* PREMIUM TOOLBAR */}
      <div
        className={cn(
          "sticky top-0 z-40 border-b shadow-sm",
          editorPaper === "white" && "bg-white border-gray-200 text-gray-800",
          editorPaper === "sepia" && "bg-[#f4ecd8] border-[#e5dcc7] text-[#433422]",
          editorPaper === "cool-grey" && "bg-[#2a2b30] border-[#3a3b40] text-gray-200",
          editorPaper === "oled" && "bg-black border-gray-800 text-gray-200"
        )}
      >
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between text-sm">

          {/* FONT FAMILY */}
          <select
            onChange={(e) =>
              editor?.chain().focus().setFontFamily(e.target.value).run()
            }
            className="px-3 py-1.5 rounded-lg border bg-transparent"
          >
            {FONTS.map((font) => (
              <option key={font} value={font}>
                {font}
              </option>
            ))}
          </select>

          {/* FONT SIZE */}
          <select
            onChange={(e) =>
              editor
                ?.chain()
                .focus()
                .setMark("textStyle", { fontSize: `${e.target.value}px` })
                .run()
            }
            className="px-3 py-1.5 rounded-lg border bg-transparent"
          >
            {[12, 14, 16, 18, 20, 24, 28, 32, 36, 40].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>

          {/* BOLD */}
          <button
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={cn(
              toolBtn,
              editor?.isActive('bold') && 'bg-blue-600 text-white'
            )}
          >
            B
          </button>

          {/* ITALIC */}
          <button
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={cn(
              toolBtn,
              editor?.isActive('italic') && 'bg-blue-600 text-white'
            )}
          >
            I
          </button>

          {/* UNDERLINE */}
          <button
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            className={cn(
              toolBtn,
              editor?.isActive('underline') && 'bg-blue-600 text-white'
            )}
          >
            U
          </button>

          {/* ALIGN LEFT */}
          <button
            onClick={() => editor?.chain().focus().setTextAlign("left").run()}
            className={cn(
              toolBtn,
              editor?.isActive("bold") && "bg-blue-600 text-white"
            )}
          >
            Left
          </button>


          {/* ALIGN CENTER */}
          <button
            onClick={() => editor?.chain().focus().setTextAlign("center").run()}
            className="px-3 py-1.5 rounded-lg transition"
          >
            Center
          </button>

          {/* ALIGN RIGHT */}
          <button
            onClick={() => editor?.chain().focus().setTextAlign("right").run()}
            className="px-3 py-1.5 rounded-lg transition"
          >
            Right
          </button>

        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* UNDO */}
        <button
          onClick={() => editor?.chain().focus().undo().run()}
          disabled={!editor?.can().undo()}
          className={cn(
            toolBtn,
            "flex items-center gap-1",
            !editor?.can().undo() && "opacity-40 cursor-not-allowed"
          )}
        >
          <Undo2 size={16} />
        </button>

        {/* REDO */}
        <button
          onClick={() => editor?.chain().focus().redo().run()}
          disabled={!editor?.can().redo()}
          className={cn(
            toolBtn,
            "flex items-center gap-1",
            !editor?.can().redo() && "opacity-40 cursor-not-allowed"
          )}
        >
          <Redo2 size={16} />
        </button>
      </div>
      {/* FORMAT TOOLBAR */}


      {/* EDITOR */}
      <div className={cn('flex-1 overflow-auto', getPaperClass())}>
        <div className="max-w-3xl mx-auto py-16 px-6">
          <div
            onClick={() => editor?.chain().focus().run()}
            className={cn(
              "relative rounded-xl shadow-xl p-8 min-h-[600px] cursor-text focus-within:ring-2 focus-within:ring-blue-500",
              editorPaper === "white" && "bg-white border border-gray-200",
              editorPaper === "sepia" && "bg-[#f4ecd8] border border-[#e5dcc7]",
              editorPaper === "cool-grey" && "bg-[#2a2b30] border border-[#3a3b40]",
              editorPaper === "oled" && "bg-black border border-gray-800"
            )}
          >
            <EditorContent
              editor={editor}
              className="min-h-[500px] focus:outline-none max-w-none"
            />
          </div>
        </div>
      </div>

      {/* RIGHT CLICK MENU */}
      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 9999,
          }}
          className="bg-white text-gray-800 border border-gray-200 rounded-lg shadow-xl py-2 w-44"
        >
          {!isLinkActive && (
            <button
              onClick={() => {
                setShowLinkModal(true)
                setContextMenu(null)
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
            >
              🔗 Create Link
            </button>
          )}

          {isLinkActive && (
            <button
              onClick={removeLink}
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 text-red-600"
            >
              ❌ Remove Link
            </button>
          )}
        </div>
      )}

      {/* LINK MODAL */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[10000]">
          <div className="bg-white rounded-xl shadow-2xl w-[400px] p-6">
            <h2 className="text-lg font-semibold mb-4">Add Link</h2>

            <input
              type="text"
              placeholder="https://example.com"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setShowLinkModal(false)}
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={applyLink}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}