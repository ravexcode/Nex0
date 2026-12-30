/** Two-column key/value rows rendered as a table. */
export default function Spec({ rows, head }: { rows: [React.ReactNode, React.ReactNode][]; head?: [string, string] }) {
  return (
    <table>
      {head && (
        <thead>
          <tr><th scope="col">{head[0]}</th><th scope="col">{head[1]}</th></tr>
        </thead>
      )}
      <tbody>
        {rows.map(([term, value], index) => (
          <tr key={index}>
            <td className="w-[38%] text-text">{term}</td>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
