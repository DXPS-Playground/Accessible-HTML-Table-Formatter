import LiveRegion from "../LiveRegion";

export default function LiveRegionExample() {
  return (
    <div className="space-y-4">
      <LiveRegion
        message="Applied 'Card List' to 2 tables. Press Tab to navigate cards."
        type="success"
      />
      <LiveRegion
        message="No tables found in HTML. Add a table to use transforms."
        type="warning"
      />
      <LiveRegion
        message="Transform failed: Invalid table structure."
        type="error"
      />
      <LiveRegion message="Ready to transform tables." type="info" />
    </div>
  );
}
