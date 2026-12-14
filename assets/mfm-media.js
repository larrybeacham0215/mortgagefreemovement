(function () {
  var cfg = window.MFM || {};
  var videos = cfg.videos || {};
  document.querySelectorAll("[data-mfm-video]").forEach(function (el) {
    var key = el.getAttribute("data-mfm-video");
    if (key && videos[key]) el.setAttribute("src", videos[key]);
  });
  var downloads = cfg.downloads || {};
  document.querySelectorAll("[data-mfm-download]").forEach(function (el) {
    var key = el.getAttribute("data-mfm-download");
    if (key && downloads[key]) el.setAttribute("href", downloads[key]);
  });
})();
