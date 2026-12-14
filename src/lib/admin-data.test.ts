import { describe, expect, it } from "vitest";
import { buildWhere, filtersToQuery, parseAdminFilters } from "./admin-data";

describe("filter admin", () => {
  it("membuang nilai tidak valid", () => {
    const f = parseAdminFilters({ status: "ngawur", kategori: "-1", dari: "kemarin", mode: "x", halaman: "0" });
    expect(f).toMatchObject({ status: undefined, categoryId: undefined, from: undefined, mode: undefined, page: 1 });
  });

  it("menyusun WHERE berparameter, tanpa menyisipkan nilai ke SQL", () => {
    const { clause, params } = buildWhere({ status: "diproses", q: "x'; drop table submissions;--" });
    expect(clause).toContain("s.status = $1");
    expect(clause).not.toContain("drop table");
    expect(params[0]).toBe("diproses");
    expect(String(params[1])).toContain("drop table"); // hanya sebagai nilai parameter
  });

  it("meng-escape karakter khusus LIKE", () => {
    const { params } = buildWhere({ q: "100%_x" });
    expect(params[0]).toBe("%100\\%\\_x%");
  });

  it("pencarian nomor 08... juga mencocokkan format 628...", () => {
    const { params } = buildWhere({ q: "0812 345" });
    expect(params[1]).toBe("%62812345%");
  });

  it("filtersToQuery bolak-balik dengan parseAdminFilters", () => {
    const f = parseAdminFilters({ status: "selesai", publik: "ya", q: "budi", halaman: "3" });
    const { page, ...rest } = f;
    expect(filtersToQuery({ ...rest, page })).toBe("status=selesai&publik=ya&q=budi&halaman=3");
  });
});
