import { NodeViewWrapper } from '@tiptap/react'
import type { NodeViewProps } from '@tiptap/react'
import { useRef } from 'react'

export default function ResizableImage(props: NodeViewProps) {
  const { node, updateAttributes } = props
  const {
    src,
    width = 400,
    height,
    left = 50,
    top = 50,
  } = node.attrs

  const containerRef = useRef<HTMLDivElement>(null)

  /* =========================
     RESIZE (UNCHANGED LOGIC)
  ========================== */
  const startResize = (
    e: React.MouseEvent,
    direction: string
  ) => {
    e.preventDefault()
    e.stopPropagation()

    const startX = e.clientX
    const startY = e.clientY

    const startWidth = containerRef.current?.offsetWidth || width
    const startHeight =
      containerRef.current?.offsetHeight || 300

    const onMouseMove = (moveEvent: MouseEvent) => {
      let newWidth = startWidth
      let newHeight = startHeight

      if (direction.includes('right')) {
        newWidth = startWidth + (moveEvent.clientX - startX)
      }
      if (direction.includes('left')) {
        newWidth = startWidth - (moveEvent.clientX - startX)
      }
      if (direction.includes('bottom')) {
        newHeight = startHeight + (moveEvent.clientY - startY)
      }
      if (direction.includes('top')) {
        newHeight = startHeight - (moveEvent.clientY - startY)
      }

      updateAttributes({
        width: newWidth,
        height: newHeight,
      })
    }

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  /* =========================
     DRAG MOVEMENT (BOUNDARY SAFE)
  ========================== */
  const startDrag = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const startX = e.clientX
    const startY = e.clientY

    const startLeft = left
    const startTop = top

    const nodeElement = containerRef.current
    if (!nodeElement) return

    // Find the positioned parent (white doc container)
    const parent = nodeElement.closest('.relative') as HTMLElement
    if (!parent) return

    const parentRect = parent.getBoundingClientRect()

    const onMouseMove = (moveEvent: MouseEvent) => {
      let newLeft = startLeft + (moveEvent.clientX - startX)
      let newTop = startTop + (moveEvent.clientY - startY)

      const imageWidth = nodeElement.offsetWidth
      const imageHeight = nodeElement.offsetHeight

      const maxLeft = parentRect.width - imageWidth
      const maxTop = parentRect.height - imageHeight

      newLeft = Math.max(0, Math.min(newLeft, maxLeft))
      newTop = Math.max(0, Math.min(newTop, maxTop))

      updateAttributes({
        left: newLeft,
        top: newTop,
      })
    }

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  return (
    <NodeViewWrapper
      as="div"
      contentEditable={false}
      draggable={false}
      style={{
        position: 'absolute',
        left,
        top,
        width,
        height: height || 'auto',
        zIndex: 10,
      }}
    >
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          cursor: 'move',
        }}
        onMouseDown={(e) => {
          // VERY IMPORTANT
          e.stopPropagation()
          startDrag(e)
        }}
      >
        <img
          src={src}
          style={{
            width: '100%',
            height: height ? '100%' : 'auto',
            display: 'block',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
          draggable={false}
        />

        {/* CORNER HANDLES */}
        <div
          className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'top-left')
          }}
        />
        <div
          className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'top-right')
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'bottom-left')
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'bottom-right')
          }}
        />

        {/* EDGE HANDLES */}
        <div
          className="absolute top-0 left-0 w-full h-2 cursor-n-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'top')
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-full h-2 cursor-s-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'bottom')
          }}
        />
        <div
          className="absolute left-0 top-0 h-full w-2 cursor-w-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'left')
          }}
        />
        <div
          className="absolute right-0 top-0 h-full w-2 cursor-e-resize opacity-0"
          onMouseDown={(e) => {
            e.stopPropagation()
            startResize(e, 'right')
          }}
        />
      </div>
    </NodeViewWrapper>
  )
}