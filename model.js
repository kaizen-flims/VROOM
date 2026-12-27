// No third-party request until a visitor explicitly opens a model.
export function embed(el, vehicle) {
  const id = vehicle.model.slice(-32);
  const frame = document.createElement("iframe");
  frame.src = "https://sketchfab.com/models/" + id + "/embed";
  frame.allow = "autoplay; fullscreen; xr-spatial-tracking";
  frame.title = vehicle.name + " 3D model by " + vehicle.artist;
  frame.allowFullscreen = true;
  const message = el.querySelector("p");
  let ready = false;
  const handle = (e) => {
    if (
      e.source !== frame.contentWindow ||
      e.origin !== "https://sketchfab.com"
    )
      return;
    ready = true;
    message.hidden = true;
    frame.classList.add("loaded");
  };
  window.addEventListener("message", handle);
  const delay = setTimeout(() => {
    if (!ready)
      message.textContent =
        "Taking a while? Use the direct Sketchfab link below.";
  }, 12000);
  frame.onload = () => {
    ready = true;
    message.hidden = true;
    frame.classList.add("loaded");
  };
  el.append(frame);
  return () => {
    clearTimeout(delay);
    window.removeEventListener("message", handle);
    frame.remove();
  };
}
