//React flow imports
import { NodeProps, Node } from '@xyflow/react';


//Props type
type TableContainerNodeProps = NodeProps<Node<Record<string, unknown>>>;

type Column = {
  name: string;
  type: string;
}

export function TableContainerNode({ data }: TableContainerNodeProps) {
  return (
    <div className="w-65 rounded-sm border bg-surface border-border shadow-xl overflow-hidden text-sm font-sans text-text">

      <div className="bg-surface px-4 py-2.5 font-medium tracking-wide border-b border-border text-center uppercase">
        {String(data.tableName)}
      </div>

      <table className="w-full">
        <tbody>
          {/* Colmuns render */}

          {(data.columns as Column[]).map((col : Column, index: number) => (
            <tr
            key={`${data.tableName}-${index}`}
            className="h-9 border-b border-border last:border-0 hover:bg-surface">
              <td
              className="text-text-secondary lowercase pl-4">
                {col.name || "Unnamed"}
              </td>
              <td
              className="text-right text-xs text-text-secondary font-mono uppercase pr-4">
                {col.type || "Undefined"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}