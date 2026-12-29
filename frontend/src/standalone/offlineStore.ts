export { ensureStandaloneSeedReady } from "./offlineStore/core";

import { makeOfflineStorePart01 } from "./offlineStore/part01";
import { makeOfflineStorePart02 } from "./offlineStore/part02";
import { makeOfflineStorePart03 } from "./offlineStore/part03";
import { makeOfflineStorePart04 } from "./offlineStore/part04";
import { makeOfflineStorePart05 } from "./offlineStore/part05";
import { makeOfflineStorePart06 } from "./offlineStore/part06";
import { makeOfflineStorePart07 } from "./offlineStore/part07";
import { makeOfflineStorePart08 } from "./offlineStore/part08";

const _getSelf = () => offlineStore;

export const offlineStore = {
  ...makeOfflineStorePart01(_getSelf),
  ...makeOfflineStorePart02(_getSelf),
  ...makeOfflineStorePart03(_getSelf),
  ...makeOfflineStorePart04(_getSelf),
  ...makeOfflineStorePart05(_getSelf),
  ...makeOfflineStorePart06(_getSelf),
  ...makeOfflineStorePart07(_getSelf),
  ...makeOfflineStorePart08(_getSelf),
};
