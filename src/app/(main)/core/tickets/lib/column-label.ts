// Helper to extract display name for a table column
export function getColumnDisplayName(col: any): string {
  if (typeof col.columnDef?.header === "string") return col.columnDef.header;
  if (typeof col.columnDef?.header === "function") {
    try {
      const header = col.columnDef.header({ column: col });
      if (typeof header === "string") return header;
      if (header?.props?.title) return header.props.title;
    } catch {}
  }
  if (col.id) return col.id.charAt(0).toUpperCase() + col.id.slice(1).replace(/_/g, " ");
  return col.id;
}
