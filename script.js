// ─── Mock data ───────────────────────────────────────────────────────────
// In a real app this would come from /api/orders. The shape stays the same.

const ORDERS = [
  { id: "A-1024", client: "Helios Industries",   status: "Pending",  total:  4280 },
  { id: "A-1023", client: "Vega Health",         status: "Shipped",  total: 12500 },
  { id: "A-1022", client: "Northwind Logistics", status: "Complete", total:  1840 },
  { id: "A-1021", client: "Quill Publishing",    status: "Pending",  total:   720 },
  { id: "A-1020", client: "Borealis Robotics",   status: "Shipped",  total:  9450 },
  { id: "A-1019", client: "Pelican Bay Resort",  status: "Complete", total:  3110 },
];

// Simulated network latency. Without this the bug is timing-dependent and
// might "look fine" on a fast machine — keep it in so the failure is reliable.
function fetchOrders() {
  return new Promise((resolve) => setTimeout(() => resolve(ORDERS), 2200));
}

function statusClass(status) {
  return status.toLowerCase();
}

function formatCurrency(n) {
  return "$" + n.toLocaleString();
}

async function loadOrders() {
  const orders = await fetchOrders();
  const tbody  = document.getElementById("orders-body");

  tbody.innerHTML = orders.map((o) => `
    <tr class="order-row" data-order-id="${o.id}">
      <td>${o.id}</td>
      <td>${o.client}</td>
      <td><span class="status ${statusClass(o.status)}">${o.status}</span></td>
      <td>${formatCurrency(o.total)}</td>
    </tr>
  `).join("");
}

// ─── BROKEN: click handler attached BEFORE rows exist ────────────────────
//
// loadOrders() is async — the rows are added to the DOM ~2200ms after this
// script starts running. document.querySelectorAll(".order-row") here finds
// zero matching elements, so the listener attaches to nothing. By the time
// the rows actually appear, it's too late.
//
// Fix: don't bind to the rows themselves. Bind one listener to the parent
// (#orders-body) and use event delegation — e.target.closest(".order-row")
// resolves the actual row at click time, no matter when it was added.

document.querySelectorAll(".order-row").forEach((row) => {
  row.addEventListener("click", () => {
    alert(`Opening order ${row.dataset.orderId}…`);
  });
});

loadOrders();
