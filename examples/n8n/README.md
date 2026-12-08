# n8n workflow examples

Ready-to-import n8n workflows built with the RenderDock node
(`n8n-nodes-renderdock`, verified and live on n8n Cloud).

## invoice-from-row.json — "row to invoice PDF"

A Set node holds a spreadsheet-style row (customer, description, amount, due
date); the RenderDock node merges it into a Handlebars invoice template and
outputs an A4 PDF as binary data — ready to drop into Email or Drive nodes.

**Setup**

1. Install the node — on n8n Cloud it's already available: search
   "RenderDock" on the canvas. Self-hosted: `npm install n8n-nodes-renderdock`
2. Add a **RenderDock API** credential (free tier: 200 renders/month)
3. Import `invoice-from-row.json` (Workflows → Import from File)
4. Execute — the PDF appears in the RenderDock node's binary output

Replace the Set node with your real data source (Google Sheets, database,
form) and the loop is production-ready.
