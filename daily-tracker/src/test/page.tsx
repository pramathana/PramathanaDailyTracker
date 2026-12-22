import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StoreProvider, DATA_KEY } from "@/lib/data/store";
import { Notices } from "@/components/glass/Notices";
import * as M from "@/lib/data/model";
import { localDateKey } from "@/domain/dates";

export const TZ = "Asia/Jakarta";
export const TODAY = localDateKey(new Date(), TZ);

/** Pembangun data uji: tugas dan kebiasaan ditambahkan lewat model asli. */
export class Data {
  private n = 0;
  d = M.emptyData(TZ, this.c());
  c(): M.Ctx { return { now: 1000 + this.n, uid: () => `x${++this.n}` }; }
  task(title: string, o: Partial<Parameters<typeof M.addTask>[1]> & { done?: boolean } = {}) {
    const { done, ...i } = o;
    this.d = M.addTask(this.d, { title, slot: "morning", date: TODAY, ...i }, this.c());
    if (done) this.d = M.toggleTask(this.d, this.d.tasks.at(-1)!.id, true, this.c());
    return this;
  }
  habit(name: string, o: Partial<Parameters<typeof M.createHabit>[1]> = {}) {
    this.d = M.createHabit(this.d, { name, kind: "check", target: 1, cadence: "daily", perWeek: 7, areaId: null, startDate: TODAY, ...o }, this.c());
    return this;
  }
  log(date: string, value = 1) { this.d = M.logHabit(this.d, this.d.habits.at(-1)!.id, date, value, this.c()); return this; }
  checkin(date: string, p: Parameters<typeof M.setCheckin>[2]) { this.d = M.setCheckin(this.d, date, p, this.c()); return this; }
}

export function show(page: ReactNode, data = new Data()) {
  localStorage.clear();
  localStorage.setItem(DATA_KEY, JSON.stringify(data.d));
  return render(<StoreProvider>{page}<Notices /></StoreProvider>);
}
export const saved = () => JSON.parse(localStorage.getItem(DATA_KEY)!) as M.AppData;
export const button = (name: string | RegExp) => screen.getByRole("button", { name });
export async function menu(name: string, item: string) {
  await userEvent.click(button(`Menu ${name}`));
  await userEvent.click(button(item));
}
