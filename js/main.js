(function () {
  // Mobile navigation toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Order form (prototype: validates and shows a summary, does not send anywhere)
  var form = document.getElementById("order");
  if (!form) return;
  var summary = document.getElementById("summary");

  function setError(id, msg) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + "-err");
    if (err) err.textContent = msg;
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
    var time = form.time.value;
    var ok = true;

    ok = setError("name", name.length < 2 ? "Please enter your name." : "") && ok;
    ok = setError("phone", /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a valid 10-digit mobile number.") && ok;
    var timeMsg = "";
    if (!time) timeMsg = "Please choose a pickup time.";
    else if (time < "08:00" || time > "19:30") timeMsg = "Pickup is between 8:00 am and 7:30 pm.";
    ok = setError("time", timeMsg) && ok;

    var lines = [], total = 0, bad = false;
    form.querySelectorAll(".qty input").forEach(function (inp) {
      var q = parseInt(inp.value, 10);
      if (isNaN(q) || q < 0 || q > 10) { bad = true; return; }
      if (q > 0) {
        var cost = q * Number(inp.dataset.price);
        total += cost;
        lines.push(q + " x " + inp.dataset.name + " (\u20B9" + cost + ")");
      }
    });
    var itemsMsg = bad ? "Quantities must be between 0 and 10." : (lines.length ? "" : "Please choose at least one item.");
    var itemsErr = document.getElementById("items-err");
    itemsErr.textContent = itemsMsg;
    ok = !itemsMsg && ok;

    if (!ok) {
      var first = form.querySelector('[aria-invalid="true"]') || form.querySelector(".qty input");
      if (first) first.focus();
      return;
    }
    var notes = form.notes.value.trim();
    summary.innerHTML =
      "<h2>Order summary</h2><p><strong>" + escapeHtml(name) + "</strong>, pickup at " + escapeHtml(time) + "</p><ul>" +
      lines.map(function (l) { return "<li>" + escapeHtml(l) + "</li>"; }).join("") + "</ul>" +
      "<p><strong>Total: \u20B9" + total + "</strong> (pay at the counter)</p>" +
      (notes ? "<p>Notes: " + escapeHtml(notes) + "</p>" : "") +
      '<p class="small">This is a prototype: your order has not been sent. To place it, call us on the number below.</p>';
    summary.setAttribute("tabindex", "-1");
    summary.focus();
  });
})();
