export { IS_PAGES_DEMO, IS_STANDALONE } from "./api/client";
import { part01Api } from "./api/part01";
import { part02Api } from "./api/part02";
import { part03Api } from "./api/part03";
import { part04Api } from "./api/part04";
import { part05Api } from "./api/part05";
import { part06Api } from "./api/part06";

export const cogworksApi = {
  ...part01Api,
  ...part02Api,
  ...part03Api,
  ...part04Api,
  ...part05Api,
  ...part06Api,
};
