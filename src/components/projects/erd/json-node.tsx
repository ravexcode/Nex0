//React flow imports
import { NodeProps, Node, Handle, Position } from '@xyflow/react';

//Props type
type JNProps = NodeProps<Node<Record<string, unknown>>>;

export function JsonNode({ data }: JNProps) {
  return (
    <div
    className="text-text p-2 w-50 h-15 rounded-lg border border-border bg-surface flex justify-center items-center">
      <Handle
        type="target"
        position={Position.Left}
        className="bg-surface-active! w-2! h-2! border-border! pointer-events-auto"
      />

      {String(data.content)}

      <Handle
        type="source"
        position={Position.Right}
        className="bg-surface-active! w-2! h-2! border-border! pointer-events-auto"
      />
    </div>
  )
}