/** Tách "Module 01 — Tên phần" thành nhãn và tên; giữ nguyên nếu không đúng dạng. */
export function splitSectionTitle(title: string) {
  const match = title.match(/^((?:Module|Phase|Phần|Chương)\s*\d+)\s*[—–:-]\s*(.+)$/i);

  return match
    ? { label: match[1], name: match[2] }
    : { label: "", name: title };
}
