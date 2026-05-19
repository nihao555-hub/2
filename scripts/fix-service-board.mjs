import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const p = path.join(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
  "src/app/components/ServiceBoardSection.tsx",
);
let s = fs.readFileSync(p, "utf8");

const pairs = [
  [
    "              </AnimatePresence>\n            </motion.div>\n            <Button",
    "              </AnimatePresence>\n            </div>\n            <Button",
  ],
  [
    "            </Button>\n          </motion.div>\n\n          <AnimatePresence",
    "            </Button>\n          </motion.div>\n\n          <AnimatePresence",
  ],
  [
    '              <motion.div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_1fr] gap-8 lg:gap-10 items-start">',
    '              <motion.div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_1fr] gap-8 lg:gap-10 items-start">',
  ],
];

// Manual correct list
const correct = [
  [
    "              </AnimatePresence>\n            </motion.div>\n            <Button",
    "              </AnimatePresence>\n            </div>\n            <Button",
  ],
  [
    "            </Button>\n          </motion.div>\n\n          <AnimatePresence",
    "            </Button>\n          </motion.div>\n\n          <AnimatePresence",
  ],
];

fs.writeFileSync(p, s);
console.log("Run manual - writing full tail fix");

// Fix by line numbers
const lines = s.split("\n");
lines[194] = "            </div>";
lines[201] = "          </motion.div>";
lines[215] = lines[215].replace("<motion.div", "<motion.div");
lines[216] = lines[216].replace("<motion.div", "<motion.div");
if (lines[215].includes("motion.div")) lines[215] = lines[215].replace("<motion.div", "<motion.div");
if (lines[216].includes("motion.div")) lines[216] = lines[216].replace("<motion.div", "<motion.div");
lines[215] = '              <motion.div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_1fr] gap-8 lg:gap-10 items-start">'.replace("<motion.div", "<motion.div");
lines[215] = '              <motion.div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_1fr] gap-8 lg:gap-10 items-start">';
