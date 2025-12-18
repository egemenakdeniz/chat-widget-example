(function () {
  const script = document.currentScript;

  const widgetUrl =
    script.getAttribute("data-widget-url") || "http://localhost:5173";
  const apiBase =
    script.getAttribute("data-api-base") || "http://localhost:3001";
  const welcome =
    script.getAttribute("data-welcome") ||
    "Merhaba, ben gömülü Ably chat widget'ıyım 🙂";

  const projectId = script.getAttribute("data-project-id") || "demo-project";
  const channelId = script.getAttribute("data-channel-id") || "homepage";

  const CLIENT_KEY = "chat-demo-client-id";
  let clientId = localStorage.getItem(CLIENT_KEY);
  if (!clientId) {
    clientId = "client-" + Math.random().toString(36).slice(2);
    localStorage.setItem(CLIENT_KEY, clientId);
  }

  function createIframe() {
    const iframe = document.createElement("iframe");

    const url = new URL(widgetUrl);
    url.searchParams.set("projectId", projectId);
    url.searchParams.set("channelId", channelId);
    url.searchParams.set("clientId", clientId);
    url.searchParams.set("apiBase", apiBase);
    url.searchParams.set("welcome", welcome);

    iframe.src = url.toString();
    iframe.style.position = "fixed";
    iframe.style.bottom = "16px";
    iframe.style.right = "16px";
    iframe.style.width = "380px";
    iframe.style.height = "540px";
    iframe.style.border = "none";
    iframe.style.borderRadius = "16px";
    iframe.style.boxShadow = "0 10px 30px rgba(0,0,0,0.15)";
    iframe.style.zIndex = "999999";
    iframe.setAttribute("title", "Ably Chat Widget");

    document.body.appendChild(iframe);
  }

  if (
    document.readyState === "complete" ||
    document.readyState === "interactive"
  ) {
    createIframe();
  } else {
    document.addEventListener("DOMContentLoaded", createIframe);
  }
})();
