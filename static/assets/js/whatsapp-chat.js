/* "Let's chat with me?" box: opens WhatsApp with the visitor's details pre-filled. */
(function () {
  var form = document.getElementById("whatsapp-chat-form");
  if (!form) return;

  var number = (form.getAttribute("data-whatsapp-number") || "").replace(/\D/g, "");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Use the browser's built-in validation messages (required, email format).
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var message = form.elements.message.value.trim();
    if (!name || !email || !message) {
      form.reportValidity();
      return;
    }

    var text =
      "Hi Aslam, I'm contacting you from your portfolio website.\n\n" +
      "Name: " + name + "\n" +
      "Email: " + email + "\n\n" +
      "Message:\n" + message;

    var url = "https://wa.me/" + number + "?text=" + encodeURIComponent(text);

    // Opens the WhatsApp app on phones, or WhatsApp Web on desktop.
    var win = window.open(url, "_blank");
    if (win) {
      win.opener = null; // don't give WhatsApp's tab access to this page
    } else {
      window.location.href = url; // popup blocked: open in the same tab
    }

    form.reset();
    var toggle = document.getElementById("click");
    if (toggle) toggle.checked = false; // close the chat box
  });
})();
