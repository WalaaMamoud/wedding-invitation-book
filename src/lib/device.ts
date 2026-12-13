// معرّف ثابت للجهاز (مش بيانات شخصية) لمنع التكرار
export function getDeviceId(): string {
  const KEY = "invite-device-id";
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}
