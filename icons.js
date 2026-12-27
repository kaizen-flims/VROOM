const paths = {
  search: "M20.8 20.8l-5.2-5.2M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
  bookmark:
    "M5 4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17.5L12 17l-7 4.5z",
  garage: "M2 21V8L12 2l10 6v13M6 21V10h12v11M6 14h12M6 18h12",
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  up: "M5 19 19 5M6 5h13v13",
  cube: "M12 2 21 7v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10",
  menu: "M2 7h20M2 17h20",
  close: "M5 5l14 14M5 19 19 5",
  plus: "M4 12h16M12 4v16",
  link: "M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.5 1.5M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21l1.5-1.5",
  compare: "M8 4v16M4 8l4-4 4 4M16 20V4m-4 12 4 4 4-4",
  check: "M4 13l5 5L20 6",
  expand: "M3 9V3h6M15 3h6v6m0 6v6h-6M9 21H3v-6",
  send: "M2 10 22 2l-8 20-3-9zM11 13 22 2",
};
export const icon = (name) =>
  `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[name]}"/></svg>`;
