/* ===== ARRANQUE: une datos + componentes + movimiento ===== */
(function () {
  const modal = $("#modal");
  Header(CONGRESO);

  const open = ev => { modal.replaceChildren(Modal(ev)); modal.showModal(); modal.scrollTop = 0; };
  const close = () => { modal.classList.add("is-closing"); setTimeout(() => { modal.classList.remove("is-closing"); modal.close(); }, 280); };
  modal.addEventListener("click", e => { if (e.target === modal || e.target.closest(".m__close")) close(); });
  modal.addEventListener("cancel", e => { e.preventDefault(); close(); });

  const track = $("#track"), nav = $("#dayNav");
  CONGRESO.dias.forEach((dia, d) => {
    track.append(DayPanel(dia, d, open));
    const b = DayNavItem(dia);
    b.addEventListener("click", () => goToDay(dia.id));
    nav.append(b);
  });

  Motion($("#stage"));
})();
