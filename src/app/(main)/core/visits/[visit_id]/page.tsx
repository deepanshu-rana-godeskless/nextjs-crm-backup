export default async function VisitDetails({ params }: { params: Promise<{ visit_id: string }> }) {

  const resolved = await params;

  console.log("RAW PARAMS:", resolved);

  const id = resolved.visit_id;

  if (!id) {
    return <div>Error: Visit ID missing.</div>;
  }

  return (
    <div>
      <h1>Visit Details for ID: {id}</h1>
    </div>
  );
}
