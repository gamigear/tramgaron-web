import { revalidatePath } from 'next/cache'

/** Sửa giá / bật "Tạm hết" xong thì web cập nhật ngay, không đợi 60 giây. */
export const revalidateSite = () => {
  try {
    revalidatePath('/', 'layout')
  } catch {
    // chạy ngoài Next (vd. npm run seed) thì bỏ qua
  }
}

type Ctx = { context?: Record<string, unknown> }
const run = ({ context }: Ctx) => {
  if (!context?.skipRevalidate) revalidateSite()
}
export const revalidateHooks = {
  afterChange: [run],
  afterDelete: [run],
}
